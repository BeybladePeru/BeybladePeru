/**
 * Servicio de Rankings
 * 
 * Calcula rankings dinámicamente desde EventResult y Rankings Personalizados.
 * NO se almacenan en la BD, se calculan en cada consulta.
 */

import { prisma, $Enums } from "../lib/prisma";

type EventCategory = $Enums.EventCategory;

interface RankingEntry {
  userId: number;
  bleyderId: string;
  nickname: string;
  avatarUrl: string | null;
  totalPoints: number;
  eventsPlayed: number;
  customRankingPoints?: number; // Puntos de rankings personalizados
}

/**
 * Obtiene el ranking global (todos los usuarios ordenados por puntos)
 * 
 * Estrategia:
 * 1. Agrupa todos los resultados por userId
 * 2. Suma los puntos de cada usuario de eventos
 * 3. Suma puntos de rankings personalizados publicados
 * 4. Ordena por puntos totales descendente
 * 
 * @param limit - Cantidad de usuarios a retornar (por defecto 100)
 */
export async function getGlobalRanking(limit: number = 100): Promise<RankingEntry[]> {
  // 1. Obtener puntos de eventos
  const eventPoints = await prisma.eventResult.groupBy({
    by: ["userId"],
    _sum: {
      points: true,
    },
    _count: {
      id: true,
    },
  });

  // 2. Obtener puntos de rankings personalizados publicados
  const customPoints = await prisma.rankingParticipant.groupBy({
    by: ["userId"],
    where: {
      customRanking: {
        isPublished: true,
      },
    },
    _sum: {
      points: true,
    },
  });

  // 3. Combinar puntos
  const userPointsMap = new Map<number, { eventPoints: number; customPoints: number; eventsPlayed: number }>();

  eventPoints.forEach((ep: any) => {
    userPointsMap.set(ep.userId, {
      eventPoints: ep._sum.points || 0,
      customPoints: 0,
      eventsPlayed: ep._count.id,
    });
  });

  customPoints.forEach((cp: any) => {
    const existing = userPointsMap.get(cp.userId);
    if (existing) {
      existing.customPoints = cp._sum.points || 0;
    } else {
      userPointsMap.set(cp.userId, {
        eventPoints: 0,
        customPoints: cp._sum.points || 0,
        eventsPlayed: 0,
      });
    }
  });

  // 4. Ordenar por puntos totales y tomar top N
  const sortedUsers = Array.from(userPointsMap.entries())
    .map(([userId, data]) => ({
      userId,
      totalPoints: data.eventPoints + data.customPoints,
      eventPoints: data.eventPoints,
      customPoints: data.customPoints,
      eventsPlayed: data.eventsPlayed,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, limit);

  // 5. Obtener información de usuarios
  const userIds = sortedUsers.map((u) => u.userId);
  const users = await prisma.user.findMany({
    where: {
      id: { in: userIds },
    },
    select: {
      id: true,
      bleyderId: true,
      nickname: true,
      avatarUrl: true,
    },
  });

  // 6. Mapear a estructura de ranking
  const userMap = new Map(users.map((u) => [u.id, u]));

  return sortedUsers.map((up) => {
    const user = userMap.get(up.userId)!;
    return {
      userId: user.id,
      bleyderId: user.bleyderId,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      totalPoints: up.totalPoints,
      eventsPlayed: up.eventsPlayed,
      customRankingPoints: up.customPoints,
    };
  });
}

/**
 * Obtiene el ranking filtrado por categoría de evento
 * 
 * Solo cuenta puntos de eventos de la categoría especificada.
 * 
 * @param category - Categoría del evento (X_STANDARD, KIDS, etc.)
 * @param limit - Cantidad de usuarios a retornar
 */
export async function getRankingByCategory(
  category: EventCategory,
  limit: number = 100
): Promise<RankingEntry[]> {
  // Primero obtener IDs de eventos de esa categoría
  const events = await prisma.event.findMany({
    where: { category },
    select: { id: true },
  });

  const eventIds = events.map((t) => t.id);

  if (eventIds.length === 0) {
    return []; // No hay eventos de esa categoría
  }

  // Agrupar resultados solo de esos eventos
  const userPoints = await prisma.eventResult.groupBy({
    by: ["userId"],
    where: {
      eventId: { in: eventIds },
    },
    _sum: {
      points: true,
    },
    _count: {
      id: true,
    },
    orderBy: {
      _sum: {
        points: "desc",
      },
    },
    take: limit,
  });

  // Obtener información de usuarios
  const userIds = userPoints.map((up) => up.userId);
  const users = await prisma.user.findMany({
    where: {
      id: { in: userIds },
    },
    select: {
      id: true,
      bleyderId: true,
      nickname: true,
      avatarUrl: true,
    },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return userPoints.map((up) => {
    const user = userMap.get(up.userId)!;
    return {
      userId: user.id,
      bleyderId: user.bleyderId,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      totalPoints: up._sum.points || 0,
      eventsPlayed: up._count.id,
    };
  });
}

/**
 * Obtiene la posición de un usuario en el ranking global
 * 
 * @param userId - ID del usuario
 * @returns Posición en el ranking (1-indexed) o null si no tiene puntos
 */
export async function getUserGlobalPosition(userId: number): Promise<number | null> {
  // Obtener puntos del usuario
  const userResult = await prisma.eventResult.aggregate({
    where: { userId },
    _sum: { points: true },
  });

  const userPoints = userResult._sum.points || 0;

  if (userPoints === 0) return null;

  // Contar cuántos usuarios tienen más puntos
  const usersAbove = await prisma.eventResult.groupBy({
    by: ["userId"],
    _sum: {
      points: true,
    },
    having: {
      points: {
        _sum: {
          gt: userPoints,
        },
      },
    },
  });

  return usersAbove.length + 1; // Posición = usuarios con más puntos + 1
}
