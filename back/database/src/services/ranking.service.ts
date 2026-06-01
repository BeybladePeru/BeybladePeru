/**
 * Servicio de Rankings
 * 
 * Calcula rankings dinámicamente desde EventResult y Rankings Personalizados.
 * NO se almacenan en la BD, se calculan en cada consulta.
 */

import { prisma, $Enums } from "../lib/prisma";
import { attachEventsPlayedByUserId } from "./ranking.helpers";

type EventCategory = $Enums.EventCategory;

interface RankingEntry {
  userId: number;
  bleyderId: string;
  nickname: string;
  avatarUrl: string | null;
  email?: string | null;
  totalPoints: number;
  eventsPlayed: number;
  customRankingPoints?: number; // Puntos de rankings personalizados
}

/**
 * Obtiene el ranking global (todos los usuarios ordenados por puntos)
 * 
 * Estrategia NUEVA (con puntos acumulados permanentes):
 * 1. Obtiene usuarios con accumulatedGlobalPoints > 0 o bonusPoints > 0
 * 2. Calcula totalPoints = accumulatedGlobalPoints + bonusPoints
 * 3. Ordena por puntos totales descendente
 * 
 * Los puntos acumulados persisten aunque se eliminen eventos
 * 
 * @param limit - Cantidad de usuarios a retornar (por defecto 100)
 */
export async function getGlobalRanking(limit: number = 100): Promise<RankingEntry[]> {
  // Obtener usuarios que tienen puntos (acumulados o bonus)
  const users = await prisma.user.findMany({
    where: {
      OR: [
        { accumulatedGlobalPoints: { gt: 0 } },
        { bonusPoints: { gt: 0 } },
      ],
    },
    select: {
      id: true,
      email: true,
      bleyderId: true,
      nickname: true,
      avatarUrl: true,
      bonusPoints: true,
      accumulatedGlobalPoints: true,
    },
  });

  // Mapear a estructura de ranking y ordenar
  const rankingEntries = users
    .map((user) => ({
      userId: user.id,
      bleyderId: user.bleyderId,
      nickname: user.nickname,
      email: user.email,
      avatarUrl: user.avatarUrl,
      totalPoints: user.accumulatedGlobalPoints + user.bonusPoints,
      eventsPlayed: 0,
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints)
    .slice(0, limit);

  // Attach eventsPlayed using shared helper
  await attachEventsPlayedByUserId(rankingEntries as any[], (r) => r.userId);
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

  // Construir entradas con puntos y luego anexar eventsPlayed global
  const entriesList = userPoints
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
        eventsPlayed: 0,
      };
    })
    .sort((a, b) => b.totalPoints - a.totalPoints);

  await attachEventsPlayedByUserId(entriesList as any[], (e) => e.userId);
  return entriesList;
}

/**
 * Obtiene la posición de un usuario en el ranking global
 * Usa accumulatedGlobalPoints + bonusPoints (puntos permanentes)
 * 
 * @param userId - ID del usuario
 * @returns Posición en el ranking (1-indexed) o null si no tiene puntos
 */
export async function getUserGlobalPosition(userId: number): Promise<number | null> {
  // Obtener puntos acumulados del usuario
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { 
      bonusPoints: true,
      accumulatedGlobalPoints: true,
    },
  });

  if (!user) return null;

  const userTotalPoints = user.accumulatedGlobalPoints + user.bonusPoints;

  if (userTotalPoints === 0) return null;

  // Contar cuántos usuarios tienen más puntos totales
  const usersAbove = await prisma.user.count({
    where: {
      OR: [
        {
          accumulatedGlobalPoints: {
            gt: userTotalPoints,
          },
        },
        {
          AND: [
            {
              OR: [
                { accumulatedGlobalPoints: { gt: 0 } },
                { bonusPoints: { gt: 0 } },
              ],
            },
          ],
        },
      ],
    },
  });

  // Método más simple y preciso: obtener todos con puntos y filtrar
  const allUsers = await prisma.user.findMany({
    where: {
      OR: [
        { accumulatedGlobalPoints: { gt: 0 } },
        { bonusPoints: { gt: 0 } },
      ],
    },
    select: {
      id: true,
      accumulatedGlobalPoints: true,
      bonusPoints: true,
    },
  });

  const usersWithMorePoints = allUsers.filter(
    (u) => u.accumulatedGlobalPoints + u.bonusPoints > userTotalPoints
  );

  return usersWithMorePoints.length + 1;
}

// ---------------------------------------------------------------------------
// Ranking de clanes
// ---------------------------------------------------------------------------

interface ClanRankingEntry {
  clanId: number;
  name: string;
  slug: string;
  logoUrl: string | null;
  memberCount: number;
  totalPoints: number;
}

/**
 * Obtiene el ranking de clanes activos ordenado por puntos acumulados.
 *
 * Solo se incluyen clanes con estado APPROVED y al menos 1 punto.
 *
 * @param limit - Máximo de clanes a retornar (por defecto 50).
 * @returns Lista ordenada de clanes con su puntaje y número de miembros.
 */
export async function getClanRanking(limit: number = 50): Promise<ClanRankingEntry[]> {
  const clans = await prisma.clan.findMany({
    where: {
      status: "APPROVED",
      accumulatedPoints: { gt: 0 },
    },
    select: {
      id: true,
      name: true,
      slug: true,
      logoUrl: true,
      accumulatedPoints: true,
      _count: {
        select: { members: true },
      },
    },
    orderBy: { accumulatedPoints: "desc" },
    take: limit,
  });

  return clans.map((clan) => ({
    clanId: clan.id,
    name: clan.name,
    slug: clan.slug,
    logoUrl: clan.logoUrl,
    memberCount: clan._count.members,
    totalPoints: clan.accumulatedPoints,
  }));
}
