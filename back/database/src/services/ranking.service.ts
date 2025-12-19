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
  // 1. Obtener puntos de eventos SIN comunidad asociada (customRankingId = null)
  const eventPoints = await prisma.eventResult.groupBy({
    by: ["userId"],
    where: {
      event: {
        customRankingId: null,
      },
    },
    _sum: {
      points: true,
    },
    _count: {
      id: true,
    },
  });

  // 2. Crear mapa de puntos por usuario (SOLO eventos sin comunidad)
  const userPointsMap = new Map<number, { eventPoints: number; eventsPlayed: number }>();

  eventPoints.forEach((ep: any) => {
    userPointsMap.set(ep.userId, {
      eventPoints: ep._sum.points || 0,
      eventsPlayed: ep._count.id,
    });
  });

  // 3. Obtener TODOS los usuarios con bonusPoints > 0 (pueden no tener eventos)
  const usersWithBonusPoints = await prisma.user.findMany({
    where: {
      bonusPoints: {
        gt: 0,
      },
    },
    select: {
      id: true,
      bleyderId: true,
      nickname: true,
      avatarUrl: true,
      bonusPoints: true,
    },
  });

  // Agregar usuarios con bonusPoints al mapa si no están ya
  usersWithBonusPoints.forEach((user) => {
    if (!userPointsMap.has(user.id)) {
      userPointsMap.set(user.id, {
        eventPoints: 0,
        eventsPlayed: 0,
      });
    }
  });

  // 4. Obtener información de TODOS los usuarios en el ranking
  const userIds = Array.from(userPointsMap.keys());
  const users = await prisma.user.findMany({
    where: {
      id: { in: userIds },
    },
    select: {
      id: true,
      bleyderId: true,
      nickname: true,
      avatarUrl: true,
      bonusPoints: true,
    },
  });

  // 5. Mapear a estructura de ranking y ordenar por puntos totales (solo eventos globales + bonusPoints)
  const userMap = new Map(users.map((u) => [u.id, u]));

  const rankingEntries = Array.from(userPointsMap.entries())
    .map(([userId, data]) => {
      const user = userMap.get(userId)!;
      const bonusPoints = user.bonusPoints || 0;
      return {
        userId: user.id,
        bleyderId: user.bleyderId,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        totalPoints: data.eventPoints + bonusPoints, // Solo eventos globales + bonusPoints
        eventsPlayed: data.eventsPlayed,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, limit);

  return rankingEntries;
}

/**
 * Obtiene el ranking filtrado por categoría de evento
 * 
 * Solo cuenta puntos de eventos de la categoría especificada que NO estén anclados a comunidades.
 * 
 * @param category - Categoría del evento (X_STANDARD, KIDS, etc.)
 * @param limit - Cantidad de usuarios a retornar
 */
export async function getRankingByCategory(
  category: EventCategory,
  limit: number = 100
): Promise<RankingEntry[]> {
  // Obtener IDs de eventos de esa categoría SIN comunidad asociada
  const events = await prisma.event.findMany({
    where: { 
      category,
      customRankingId: null, // Solo eventos del ranking global
    },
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

  // Obtener información de usuarios (incluyendo bonusPoints)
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
      bonusPoints: true,
    },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return userPoints
    .map((up) => {
      const user = userMap.get(up.userId)!;
      const eventPoints = up._sum.points || 0;
      const bonusPoints = user.bonusPoints || 0;
      return {
        userId: user.id,
        bleyderId: user.bleyderId,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        totalPoints: eventPoints + bonusPoints,
        eventsPlayed: up._count.id,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints); // Re-ordenar después de agregar bonusPoints
}

/**
 * Obtiene la posición de un usuario en el ranking global
 * Solo cuenta eventos sin comunidad asociada + bonusPoints
 * 
 * @param userId - ID del usuario
 * @returns Posición en el ranking (1-indexed) o null si no tiene puntos
 */
export async function getUserGlobalPosition(userId: number): Promise<number | null> {
  // Obtener puntos de eventos SIN comunidad del usuario
  const userResult = await prisma.eventResult.aggregate({
    where: { 
      userId,
      event: {
        customRankingId: null,
      },
    },
    _sum: { points: true },
  });

  // Obtener bonusPoints del usuario
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { bonusPoints: true },
  });

  const eventPoints = userResult._sum.points || 0;
  const bonusPoints = user?.bonusPoints || 0;
  const userTotalPoints = eventPoints + bonusPoints;

  if (userTotalPoints === 0) return null;

  // Obtener todos los usuarios con sus puntos totales (eventos SIN comunidad + bonus)
  const allUsersPoints = await prisma.eventResult.groupBy({
    by: ["userId"],
    where: {
      event: {
        customRankingId: null,
      },
    },
    _sum: {
      points: true,
    },
  });

  // Obtener bonusPoints de todos los usuarios
  const allUserIds = allUsersPoints.map(u => u.userId);
  const allUsers = await prisma.user.findMany({
    where: { id: { in: allUserIds } },
    select: { id: true, bonusPoints: true },
  });

  const bonusPointsMap = new Map(allUsers.map(u => [u.id, u.bonusPoints || 0]));

  // Contar cuántos usuarios tienen más puntos totales
  const usersAbove = allUsersPoints.filter((up) => {
    const otherEventPoints = up._sum.points || 0;
    const otherBonusPoints = bonusPointsMap.get(up.userId) || 0;
    const otherTotalPoints = otherEventPoints + otherBonusPoints;
    return otherTotalPoints > userTotalPoints;
  });

  return usersAbove.length + 1; // Posición = usuarios con más puntos + 1
}
