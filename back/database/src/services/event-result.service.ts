/**
 * Servicio de Resultados de Eventos
 * 
 * Gestiona los resultados y puntos de participantes en eventos
 */

import { prisma } from "../lib/prisma";

export interface UpdateEventResultData {
  userId: number;
  points: number;
}

/**
 * Actualiza o crea resultado de un participante en un evento
 * Calcula automáticamente la posición según los puntos
 */
export async function updateEventResult(eventId: number, userId: number, points: number) {
  // Buscar si ya existe un resultado para este usuario en este evento
  const existing = await prisma.eventResult.findFirst({
    where: {
      eventId,
      userId,
    },
  });

  if (existing) {
    // Actualizar puntos
    return prisma.eventResult.update({
      where: { id: existing.id },
      data: { points },
    });
  } else {
    // Crear nuevo resultado con posición temporal
    // La posición se actualizará después
    return prisma.eventResult.create({
      data: {
        eventId,
        userId,
        points,
        position: 999, // Temporal, se actualiza luego
      },
    });
  }
}

/**
 * Recalcula las posiciones de todos los participantes según sus puntos
 */
export async function recalculateEventPositions(eventId: number) {
  // Obtener todos los resultados ordenados por puntos descendente
  const results = await prisma.eventResult.findMany({
    where: { eventId },
    orderBy: { points: "desc" },
  });

  // Actualizar posiciones
  const updates = results.map((result, index) => {
    return prisma.eventResult.update({
      where: { id: result.id },
      data: { position: index + 1 },
    });
  });

  await prisma.$transaction(updates);
}

/**
 * Obtiene el ranking de un evento específico
 */
export async function getEventRanking(eventId: number) {
  return prisma.eventResult.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: {
      position: "asc",
    },
  });
}

/**
 * Obtiene los participantes de un evento con sus resultados (si existen)
 */
export async function getEventParticipantsWithResults(eventId: number) {
  const participants = await prisma.eventRegistration.findMany({
    where: {
      eventId,
      status: "APPROVED",
    },
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          avatarUrl: true,
        },
      },
    },
  });

  // Obtener resultados existentes
  const results = await prisma.eventResult.findMany({
    where: { eventId },
  });

  const resultsMap = new Map(results.map((r) => [r.userId, r]));

  return participants.map((p) => {
    const result = resultsMap.get(p.userId);
    return {
      userId: p.user.id,
      bleyderId: p.user.bleyderId,
      nickname: p.user.nickname,
      avatarUrl: p.user.avatarUrl,
      points: result?.points ?? 0,
      position: result?.position,
      hasResult: !!result,
    };
  });
}

/**
 * Elimina el resultado de un participante
 */
export async function deleteEventResult(eventId: number, userId: number) {
  const result = await prisma.eventResult.findFirst({
    where: {
      eventId,
      userId,
    },
  });

  if (!result) {
    throw new Error("Resultado no encontrado");
  }

  await prisma.eventResult.delete({
    where: { id: result.id },
  });

  // Recalcular posiciones
  await recalculateEventPositions(eventId);
}

/**
 * Actualiza puntos de múltiples participantes a la vez
 */
export async function batchUpdateEventResults(eventId: number, updates: UpdateEventResultData[]) {
  // Actualizar cada participante
  for (const update of updates) {
    await updateEventResult(eventId, update.userId, update.points);
  }

  // Recalcular posiciones una sola vez al final
  await recalculateEventPositions(eventId);
}
