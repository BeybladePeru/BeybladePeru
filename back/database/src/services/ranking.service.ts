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
  // 1. Obtener puntos de eventos SIN comunidad asociada
  const eventPoints = await prisma.eventResult.groupBy({
    by: ["userId"],    where: {
      event: {
        customRankingId: null,
      },
    },    _sum: {
      points: true,
    },
    _count: {
      id: true,
    },
  });

  // 2. Obtener puntos de TODOS los rankings de comunidad publicados
  // Necesitamos sumar points (automáticos) + manualPoints
  const customRankingParticipants = await prisma.rankingParticipant.findMany({
    where: {
      customRanking: {
        isPublished: true,
      },
    },
    select: {
      userId: true,
      points: true,
      manualPoints: true,
    },
  });

  // Agrupar por usuario sumando points + manualPoints
  const customPoints = customRankingParticipants.reduce((acc, rp) => {
    const existing = acc.find(item => item.userId === rp.userId);
    const totalPoints = rp.points + rp.manualPoints;
    if (existing) {
      existing._sum.points += totalPoints;
    } else {
      acc.push({
        userId: rp.userId,
        _sum: { points: totalPoints },
      });
    }
    return acc;
  }, [] as { userId: number; _sum: { points: number } }[]);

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

  // 4. Obtener TODOS los usuarios con bonusPoints > 0 (pueden no tener eventos ni comunidades)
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
        customPoints: 0,
        eventsPlayed: 0,
      });
    }
  });

  // 5. Obtener información de TODOS los usuarios en el ranking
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

  // 6. Mapear a estructura de ranking y ordenar por puntos totales (incluyendo bonusPoints)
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
        totalPoints: data.eventPoints + data.customPoints + bonusPoints,
        eventsPlayed: data.eventsPlayed,
        customRankingPoints: data.customPoints,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, limit);

  return rankingEntries;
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
 * 
 * @param userId - ID del usuario
 * @returns Posición en el ranking (1-indexed) o null si no tiene puntos
 */
export async function getUserGlobalPosition(userId: number): Promise<number | null> {
  // Obtener puntos de eventos del usuario
  const userResult = await prisma.eventResult.aggregate({
    where: { userId },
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

  // Obtener todos los usuarios con sus puntos totales (eventos + bonus)
  const allUsersPoints = await prisma.eventResult.groupBy({
    by: ["userId"],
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
