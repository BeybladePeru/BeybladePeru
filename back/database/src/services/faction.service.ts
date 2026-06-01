/**
 * Servicio de Facciones
 * 
 * Gestiona todo lo relacionado con el sistema de facciones (Norte, Centro, Sur)
 */

import { prisma } from "../lib/prisma";
import { FactionType } from "@prisma/client";

/**
 * Inicializa las 3 facciones si no existen
 * Se llama automáticamente al importar el servicio
 */
export async function initializeFactions() {
  const factionsData = [
    { type: FactionType.NORTE, name: "Facción Norte", color: "#3B82F6" },
    { type: FactionType.CENTRO, name: "Facción Centro", color: "#10B981" },
    { type: FactionType.SUR, name: "Facción Sur", color: "#EF4444" },
  ];

  for (const faction of factionsData) {
    await prisma.faction.upsert({
      where: { type: faction.type },
      update: {},
      create: {
        type: faction.type,
        name: faction.name,
        color: faction.color,
        accumulatedPoints: 0,
        seasonStartDate: new Date(),
      },
    });
  }
}

/**
 * Obtiene todas las facciones con conteo de miembros
 */
export async function getAllFactions() {
  const factions = await prisma.faction.findMany({
    include: {
      _count: {
        select: { members: true },
      },
    },
    orderBy: { accumulatedPoints: "desc" },
  });

  return factions.map((faction) => ({
    ...faction,
    memberCount: faction._count.members,
  }));
}

/**
 * Obtiene una facción específica por ID
 */
export async function getFactionById(factionId: number) {
  const faction = await prisma.faction.findUnique({
    where: { id: factionId },
    include: {
      _count: {
        select: { members: true },
      },
    },
  });

  if (!faction) {
    return null;
  }

  return {
    ...faction,
    memberCount: faction._count.members,
  };
}

/**
 * Obtiene la facción de un usuario
 */
export async function getUserFaction(userId: number) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      faction: true,
      factionJoinedAt: true,
    },
  });

  return user;
}

/**
 * Usuario se une a una facción
 * Solo si no tiene facción asignada
 */
export async function joinFaction(userId: number, factionType: FactionType) {
  // Verificar que el usuario no tenga facción
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { factionId: true },
  });

  if (user?.factionId) {
    throw new Error("Ya perteneces a una facción");
  }

  // Obtener la facción
  const faction = await prisma.faction.findUnique({
    where: { type: factionType },
  });

  if (!faction) {
    throw new Error("Facción no encontrada");
  }

  // Asignar facción al usuario
  await prisma.user.update({
    where: { id: userId },
    data: {
      factionId: faction.id,
      factionJoinedAt: new Date(),
    },
  });

  return faction;
}

/**
 * Verifica si un usuario puede cambiar de facción
 * Debe haber pasado al menos 1 año (365 días)
 */
export async function canChangeFaction(userId: number): Promise<boolean> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { factionJoinedAt: true },
  });

  if (!user?.factionJoinedAt) {
    return false;
  }

  const daysSinceJoined = Math.floor(
    (Date.now() - user.factionJoinedAt.getTime()) / (1000 * 60 * 60 * 24)
  );

  return daysSinceJoined >= 365;
}

/**
 * Cambia la facción de un usuario
 * Valida que el usuario tenga facción y haya pasado 1 año
 */
export async function changeFaction(userId: number, newFactionType: FactionType) {
  // Una sola query: verificar que tiene facción y calcular cooldown
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { factionId: true, factionJoinedAt: true },
  });

  if (!user?.factionId) {
    throw new Error("No perteneces a ninguna facción. Únete primero.");
  }

  if (!user.factionJoinedAt) {
    throw new Error("No puedes cambiar de facción. Debes esperar 1 año desde que te uniste.");
  }

  const daysSinceJoined = Math.floor(
    (Date.now() - user.factionJoinedAt.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceJoined < 365) {
    throw new Error("No puedes cambiar de facción. Debes esperar 1 año desde que te uniste.");
  }

  // Obtener la nueva facción
  const faction = await prisma.faction.findUnique({
    where: { type: newFactionType },
  });

  if (!faction) {
    throw new Error("Facción no encontrada");
  }

  // Cambiar facción
  await prisma.user.update({
    where: { id: userId },
    data: {
      factionId: faction.id,
      factionJoinedAt: new Date(),
    },
  });

  return faction;
}

/**
 * Obtiene el ranking de facciones ordenado por puntos
 */
export async function getFactionRanking() {
  return getAllFactions(); // Ya viene ordenado por puntos
}

/**
 * Añade puntos a una facción y crea log de actividad
 * Se llama automáticamente desde event-result.service.ts
 */
export async function addPointsToFaction(
  factionId: number,
  userId: number,
  eventId: number,
  points: number
) {
  // Incrementar puntos de la facción
  await prisma.faction.update({
    where: { id: factionId },
    data: {
      accumulatedPoints: { increment: points },
    },
  });

  // Crear log de actividad
  await prisma.factionActivityLog.create({
    data: {
      factionId,
      userId,
      eventId,
      points,
    },
  });
}

/**
 * Obtiene el historial de actividad de una facción
 */
export async function getFactionActivityLogs(factionId: number, limit: number = 50) {
  return prisma.factionActivityLog.findMany({
    where: { factionId },
    include: {
      user: {
        select: {
          nickname: true,
          avatarUrl: true,
          bleyderId: true,
        },
      },
      event: {
        select: {
          name: true,
          slug: true,
          date: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: limit,
  });
}

/**
 * Resetea los puntos de todas las facciones (nueva temporada anual)
 * Se ejecutará mediante un cron job o manualmente por admin
 */
export async function resetSeasonPoints() {
  await prisma.faction.updateMany({
    data: {
      accumulatedPoints: 0,
      seasonStartDate: new Date(),
    },
  });

  return { success: true, message: "Temporada reiniciada" };
}

/**
 * Obtiene estadísticas de una facción
 */
export async function getFactionStats(factionId: number) {
  const [faction, totalEvents, topContributors] = await Promise.all([
    prisma.faction.findUnique({
      where: { id: factionId },
      include: {
        _count: { select: { members: true, activityLogs: true } },
      },
    }),
    // Eventos únicos en los que participaron miembros
    prisma.factionActivityLog.groupBy({
      by: ["eventId"],
      where: { factionId, eventId: { not: null } },
      _count: { eventId: true },
    }),
    // Top 10 contribuidores
    prisma.factionActivityLog.groupBy({
      by: ["userId"],
      where: { factionId },
      _sum: { points: true },
      orderBy: { _sum: { points: "desc" } },
      take: 10,
    }),
  ]);

  if (!faction) {
    throw new Error("Facción no encontrada");
  }

  // Obtener información de los top contribuidores
  const contributorIds = topContributors.map((c) => c.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: contributorIds } },
    select: { id: true, nickname: true, avatarUrl: true, bleyderId: true },
  });

  const userMap = new Map(users.map((u) => [u.id, u]));

  return {
    faction,
    stats: {
      totalMembers: faction._count.members,
      totalPoints: faction.accumulatedPoints,
      totalEvents: totalEvents.length,
      totalActivities: faction._count.activityLogs,
    },
    topContributors: topContributors.map((c) => ({
      user: userMap.get(c.userId),
      totalPoints: c._sum.points || 0,
    })),
  };
}
