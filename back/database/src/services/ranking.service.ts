/**
 * Servicio de Rankings
 * 
 * Calcula rankings dinámicamente desde TournamentResult.
 * NO se almacenan en la BD, se calculan en cada consulta.
 */

import { prisma } from "../lib/prisma";
import { TournamentCategory } from "@prisma/client";

interface RankingEntry {
  userId: number;
  beyderId: string;
  nickname: string;
  avatarUrl: string | null;
  totalPoints: number;
  tournamentsPlayed: number;
}

/**
 * Obtiene el ranking global (todos los usuarios ordenados por puntos)
 * 
 * Estrategia:
 * 1. Agrupa todos los resultados por userId
 * 2. Suma los puntos de cada usuario
 * 3. Ordena por puntos descendente
 * 
 * @param limit - Cantidad de usuarios a retornar (por defecto 100)
 */
export async function getGlobalRanking(limit: number = 100): Promise<RankingEntry[]> {
  // Agrupar resultados por usuario y sumar puntos
  const userPoints = await prisma.tournamentResult.groupBy({
    by: ["userId"],
    _sum: {
      points: true,
    },
    _count: {
      id: true, // Cantidad de torneos donde obtuvo puntos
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
      nickname: true,
      avatarUrl: true,
    },
  });

  // Mapear a estructura de ranking
  const userMap = new Map(users.map((u) => [u.id, u]));

  return userPoints.map((up) => {
    const user = userMap.get(up.userId)!;
    return {
      userId: user.id,
      beyderId: `BPR-${String(user.id).padStart(6, "0")}`, // Virtual
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      totalPoints: up._sum.points || 0,
      tournamentsPlayed: up._count.id,
    };
  });
}

/**
 * Obtiene el ranking filtrado por categoría de torneo
 * 
 * Solo cuenta puntos de torneos de la categoría especificada.
 * 
 * @param category - Categoría del torneo (X_STANDARD, KIDS, etc.)
 * @param limit - Cantidad de usuarios a retornar
 */
export async function getRankingByCategory(
  category: TournamentCategory,
  limit: number = 100
): Promise<RankingEntry[]> {
  // Primero obtener IDs de torneos de esa categoría
  const tournaments = await prisma.tournament.findMany({
    where: { category },
    select: { id: true },
  });

  const tournamentIds = tournaments.map((t) => t.id);

  if (tournamentIds.length === 0) {
    return []; // No hay torneos de esa categoría
  }

  // Agrupar resultados solo de esos torneos
  const userPoints = await prisma.tournamentResult.groupBy({
    by: ["userId"],
    where: {
      tournamentId: { in: tournamentIds },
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
      nickname: true,
      avatarUrl: true,
    },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return userPoints.map((up) => {
    const user = userMap.get(up.userId)!;
    return {
      userId: user.id,
      beyderId: `BPR-${String(user.id).padStart(6, "0")}`, // Virtual
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      totalPoints: up._sum.points || 0,
      tournamentsPlayed: up._count.id,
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
  const userResult = await prisma.tournamentResult.aggregate({
    where: { userId },
    _sum: { points: true },
  });

  const userPoints = userResult._sum.points || 0;

  if (userPoints === 0) return null;

  // Contar cuántos usuarios tienen más puntos
  const usersAbove = await prisma.tournamentResult.groupBy({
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
