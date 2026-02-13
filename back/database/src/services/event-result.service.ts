/**
 * Servicio de Resultados de Eventos
 * 
 * Gestiona los resultados y puntos de participantes en eventos
 * Incluye sincronización automática con rankings de comunidad
 */

import { prisma } from "../lib/prisma";
import { attachEventsPlayedByUserId } from "./ranking.helpers";

export interface UpdateEventResultData {
  userId: number;
  points: number;
}

/**
 * Sincroniza TODOS los participantes inscritos de un evento al ranking de comunidad
 * cuando el evento se ancla a una comunidad.
 * 
 * Se usa cuando se edita un evento y se cambia su customRankingId.
 */
export async function syncAllEventParticipantsToCommunityRanking(eventId: number, customRankingId: number) {
  // Obtener todos los usuarios aprobados en el evento
  const registrations = await prisma.eventRegistration.findMany({
    where: {
      eventId,
      status: "APPROVED",
    },
    select: { userId: true },
  });

  // Sincronizar cada participante al ranking de comunidad
  for (const reg of registrations) {
    await syncEventResultsToCommunityRanking(eventId, reg.userId);
  }
}

/**
 * Sincroniza los puntos de un evento asociado a un ranking de comunidad
 * 
 * Si el evento está asociado a un CustomRanking:
 * - Actualiza/crea RankingParticipant con la suma de puntos de todos los eventos de esa comunidad
 * 
 * Patrón: Strategy Pattern - la sincronización solo ocurre si el evento tiene customRankingId
 */
async function syncEventResultsToCommunityRanking(eventId: number, userId: number) {
  // Obtener el evento para verificar si está asociado a un ranking de comunidad
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { customRankingId: true },
  });

  // Si el evento NO está asociado a ninguna comunidad, no hacer nada
  if (!event || !event.customRankingId) {
    return;
  }

  const customRankingId = event.customRankingId;

  // Obtener todos los eventos asociados a esta comunidad
  const communityEvents = await prisma.event.findMany({
    where: { customRankingId },
    select: { id: true },
  });

  const communityEventIds = communityEvents.map(e => e.id);

  // Calcular la suma total de puntos del usuario en TODOS los eventos de esta comunidad
  const userResults = await prisma.eventResult.findMany({
    where: {
      userId,
      eventId: { in: communityEventIds },
    },
    select: { points: true },
  });

  const totalCommunityPoints = userResults.reduce((sum, result) => sum + result.points, 0);

  // Actualizar o crear el RankingParticipant con la suma total
  const existingParticipant = await prisma.rankingParticipant.findUnique({
    where: {
      rankingId_userId: {
        rankingId: customRankingId,
        userId,
      },
    },
  });

  if (existingParticipant) {
    // Actualizar solo puntos automáticos de eventos (no tocar manualPoints)
    await prisma.rankingParticipant.update({
      where: { id: existingParticipant.id },
      data: { points: totalCommunityPoints },
    });
  } else {
    // Crear nuevo participante con puntos de eventos (manualPoints = 0)
    await prisma.rankingParticipant.create({
      data: {
        rankingId: customRankingId,
        userId,
        points: totalCommunityPoints,
        manualPoints: 0,
      },
    });
  }
}

/**
 * Actualiza o crea resultado de un participante en un evento
 * Sincroniza automáticamente con ranking de comunidad si aplica
 * Acumula puntos permanentemente en el usuario
 */
export async function updateEventResult(eventId: number, userId: number, points: number) {
  // Obtener el evento para saber si es global o de comunidad
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { 
      customRankingId: true,
      status: true,
      date: true,
    },
  });

  if (!event) {
    throw new Error("Evento no encontrado");
  }

  // Importar calculateEventStatus para verificar el estado
  const { calculateEventStatus } = await import("./event.service");
  
  // Verificar si el evento está finalizado
  const currentStatus = event.status === null 
    ? calculateEventStatus(event.date) 
    : event.status;
  
  if (currentStatus === "COMPLETED") {
    throw new Error("No se pueden modificar los resultados de un evento finalizado");
  }

  // Buscar si ya existe un resultado para este usuario en este evento
  const existing = await prisma.eventResult.findFirst({
    where: {
      eventId,
      userId,
    },
  });

  const isGlobalEvent = event.customRankingId === null;
  let pointsDifference = points;

  if (existing) {
    // Calcular diferencia de puntos para ajustar acumulación
    pointsDifference = points - existing.points;
    
    // Actualizar puntos del resultado
    await prisma.eventResult.update({
      where: { id: existing.id },
      data: { points },
    });
  } else {
    // Crear nuevo resultado sin posición (será calculada después)
    await prisma.eventResult.create({
      data: {
        eventId,
        userId,
        points,
        // position será null por defecto (nullable en schema)
      },
    });
  }

  // Si es evento GLOBAL, acumular puntos permanentemente en el usuario
  if (isGlobalEvent && pointsDifference !== 0) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        accumulatedGlobalPoints: {
          increment: pointsDifference,
        },
      },
    });
  }

  // Si es evento de COMUNIDAD, sincronizar con RankingParticipant
  if (!isGlobalEvent) {
    await syncEventResultsToCommunityRanking(eventId, userId);
  }

  // NUEVO: Sincronizar con facción del usuario (si tiene facción)
  if (pointsDifference !== 0) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { 
        factionId: true,
        clanMembership: { select: { clanId: true } },
      },
    });

    // Añadir puntos a la facción
    if (user?.factionId) {
      const { addPointsToFaction } = await import("./faction.service");
      await addPointsToFaction(user.factionId, userId, eventId, pointsDifference);
    }

    // Añadir puntos al clan
    if (user?.clanMembership?.clanId) {
      const { addPointsToClan } = await import("./clan.service");
      await addPointsToClan(user.clanMembership.clanId, userId, eventId, pointsDifference);
    }
  }
}

/**
 * Recalcula las posiciones de todos los participantes según sus puntos
 * Estrategia segura: resetear a NULL primero, luego asignar nuevas posiciones
 * Esto evita conflictos con constraints durante la actualización
 */
export async function recalculateEventPositions(eventId: number) {
  // Obtener todos los resultados ordenados por puntos descendente
  const results = await prisma.eventResult.findMany({
    where: { eventId },
    orderBy: { points: "desc" },
  });

  // Estrategia de 2 fases para evitar violaciones de constraint:
  // Fase 1: Resetear todas las posiciones a NULL
  await prisma.eventResult.updateMany({
    where: { eventId },
    data: { position: null },
  });

  // Fase 2: Asignar nuevas posiciones en orden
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
  const results = await prisma.eventResult.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          avatarUrl: true,
          email: true,
        },
      },
    },
    orderBy: {
      position: "asc",
    },
  });

  // Attach eventsPlayed using shared helper
  return attachEventsPlayedByUserId(results, (r) => r.userId);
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
          email: true,
        },
      },
    },
  });

  // Obtener resultados existentes
  const results = await prisma.eventResult.findMany({
    where: { eventId },
  });

  const resultsMap = new Map(results.map((r) => [r.userId, r]));

  const participantsList = participants.map((p) => {
    const result = resultsMap.get(p.userId);
    return {
      userId: p.user.id,
      bleyderId: p.user.bleyderId,
      email: p.user.email,
      nickname: p.user.nickname,
      avatarUrl: p.user.avatarUrl,
      points: result?.points ?? 0,
      position: result?.position,
      hasResult: !!result,
    };
  });

  // Añadir eventsPlayed para cada participante (conteo total de participaciones)
  const participantUserIds = participantsList.map((p) => p.userId);
  if (participantUserIds.length > 0) {
    await attachEventsPlayedByUserId(participantsList as any[], (p) => p.userId);
  }

  // Ordenar por posición (null al final), luego por puntos descendente
  return participantsList.sort((a, b) => {
    // Si ambos tienen posición, ordenar por posición
    if (a.position != null && b.position != null) {
      return a.position - b.position;
    }
    // Posiciones null van al final
    if (a.position == null && b.position != null) return 1;
    if (a.position != null && b.position == null) return -1;
    // Si ambos son null, ordenar por puntos
    return b.points - a.points;
  });
}

/**
 * Elimina el resultado de un participante
 * Sincroniza con ranking de comunidad si aplica
 * NOTA: Los puntos acumulados permanecen en el usuario (no se restan)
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

  // Sincronizar con ranking de comunidad (recalcula sin este evento)
  await syncEventResultsToCommunityRanking(eventId, userId);
  
  // NOTA: NO restamos puntos acumulados del usuario porque queremos que persistan
  // Los puntos ya ganados se mantienen incluso si se elimina el resultado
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
