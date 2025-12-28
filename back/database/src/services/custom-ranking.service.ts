/**
 * Servicio de Rankings Personalizados
 * 
 * Gestiona la creación y gestión de rankings personalizados creados por administradores
 */

import { prisma } from "../lib/prisma";
import { attachEventsPlayedByUserId } from "./ranking.helpers";
import slugify from "slugify";

export interface CreateCustomRankingData {
  name: string;
  description?: string;
  isPublished?: boolean;
}

export interface UpdateCustomRankingData {
  name?: string;
  description?: string;
  isPublished?: boolean;
}

export interface AddParticipantData {
  userId: number;
  points?: number;
}

/**
 * Calcula el puntaje de un participante en un ranking de comunidad específico
 * Solo cuenta:
 * - Puntos automáticos de eventos anclados a ESA comunidad (participant.points)
 * - Puntos manuales del admin para esa comunidad (participant.manualPoints)
 * 
 * NOTA: bonusPoints del usuario NO se incluyen aquí, solo afectan al ranking global
 */
function calculateCommunityPoints(participant: any): number {
  // Puntos de eventos anclados a ESTA comunidad (ya calculados en participant.points)
  const communityEventPoints = participant.points || 0;
  
  // Puntos manuales agregados por admin para ESTA comunidad
  const manualPoints = participant.manualPoints || 0;
  
  return communityEventPoints + manualPoints;
}

/**
 * Genera un slug único para el ranking
 */
async function generateUniqueSlug(name: string): Promise<string> {
  let slug = slugify(name, { lower: true, strict: true });
  let counter = 1;
  let finalSlug = slug;

  while (await prisma.customRanking.findUnique({ where: { slug: finalSlug } })) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }

  return finalSlug;
}

/**
 * Crea un ranking personalizado
 */
export async function createCustomRanking(data: CreateCustomRankingData) {
  const slug = await generateUniqueSlug(data.name);

  return prisma.customRanking.create({
    data: {
      name: data.name,
      slug,
      description: data.description,
      isPublished: data.isPublished ?? false,
    },
  });
}

/**
 * Obtiene todos los rankings personalizados (admin)
 * Muestra el puntaje de la comunidad de cada usuario (eventos de esa comunidad + puntos manuales)
 */
export async function getAllCustomRankings() {
  const rankings = await prisma.customRanking.findMany({
    include: {
      participants: {
        include: {
          user: {
            select: {
              id: true,
              bleyderId: true,
              nickname: true,
              avatarUrl: true,
              email: true,
              bonusPoints: true,
            },
          },
        },
      },
      _count: {
        select: {
          participants: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Transformar para incluir totalPoints de la comunidad, ordenar participantes
  // y añadir eventsPlayed por participante
  const transformed = await Promise.all(
    rankings.map(async (ranking) => {
      const participants = ranking.participants
        .map((p) => ({
          ...p,
          totalPoints: calculateCommunityPoints(p),
        }))
        .sort((a, b) => b.totalPoints - a.totalPoints);

      if (participants.length > 0) {
        await attachEventsPlayedByUserId(participants as any[], (p) => p.user.id);
      }

      return {
        ...ranking,
        participants,
      };
    })
  );

  return transformed;
}

/**
 * Obtiene rankings publicados (público)
 */
export async function getPublishedCustomRankings() {
  return prisma.customRanking.findMany({
    where: {
      isPublished: true,
    },
    include: {
      _count: {
        select: {
          participants: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Obtiene un ranking por ID con participantes ordenados
 * Muestra el puntaje de la comunidad de cada usuario (eventos de esa comunidad + puntos manuales)
 */
export async function getCustomRankingById(id: number) {
  const ranking = await prisma.customRanking.findUnique({
    where: { id },
    include: {
      participants: {
        include: {
          user: {
            select: {
              id: true,
              bleyderId: true,
              nickname: true,
              avatarUrl: true,
              email: true,
              bonusPoints: true,
            },
          },
        },
      },
    },
  });

  if (!ranking) return null;

  // Calcular puntaje de la comunidad de cada participante, añadir eventsPlayed
  const participants = ranking.participants
    .map((p) => ({
      ...p,
      totalPoints: calculateCommunityPoints(p),
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);

  if (participants.length > 0) {
    await attachEventsPlayedByUserId(participants as any[], (p) => p.user.id);
  }

  return {
    ...ranking,
    participants,
  };
}

/**
 * Obtiene un ranking por slug (público)
 * Muestra el puntaje de la comunidad de cada usuario
 */
export async function getCustomRankingBySlug(slug: string) {
  const ranking = await prisma.customRanking.findUnique({
    where: { slug },
    include: {
      participants: {
        include: {
          user: {
            select: {
              id: true,
              bleyderId: true,
              nickname: true,
              avatarUrl: true,
              email: true,
              bonusPoints: true,
            },
          },
        },
      },
    },
  });

  if (!ranking) return null;

  // Calcular puntaje de la comunidad de cada participante, añadir eventsPlayed
  const participants = ranking.participants
    .map((p) => ({
      ...p,
      totalPoints: calculateCommunityPoints(p),
    }))
    .sort((a, b) => b.totalPoints - a.totalPoints);

  if (participants.length > 0) {
    await attachEventsPlayedByUserId(participants as any[], (p) => p.user.id);
  }

  return {
    ...ranking,
    participants,
  };
}

/**
 * Actualiza un ranking personalizado
 */
export async function updateCustomRanking(id: number, data: UpdateCustomRankingData) {
  const updateData: any = {};

  if (data.name !== undefined) {
    updateData.name = data.name;
    updateData.slug = await generateUniqueSlug(data.name);
  }
  if (data.description !== undefined) updateData.description = data.description;
  if (data.isPublished !== undefined) updateData.isPublished = data.isPublished;

  return prisma.customRanking.update({
    where: { id },
    data: updateData,
  });
}

/**
 * Elimina un ranking personalizado
 */
export async function deleteCustomRanking(id: number) {
  return prisma.customRanking.delete({
    where: { id },
  });
}

/**
 * Añade un participante al ranking
 */
export async function addParticipantToRanking(rankingId: number, data: AddParticipantData) {
  return prisma.rankingParticipant.create({
    data: {
      rankingId,
      userId: data.userId,
      points: 0, // Puntos automáticos desde eventos (inicialmente 0)
      manualPoints: data.points ?? 0, // Puntos manuales del admin
    },
  });
}

/**
 * Actualiza los puntos MANUALES de un participante
 * Los puntos automáticos desde eventos NO se modifican
 */
export async function updateParticipantPoints(rankingId: number, userId: number, points: number) {
  const updated = await prisma.rankingParticipant.update({
    where: {
      rankingId_userId: {
        rankingId,
        userId,
      },
    },
    data: {
      manualPoints: points,
    },
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          avatarUrl: true,
          email: true,
          bonusPoints: true,
        },
      },
    },
  });

  // Calcular totalPoints para devolver información completa
  const participant = {
    ...updated,
    totalPoints: calculateCommunityPoints(updated),
  };

  // Attach eventsPlayed
  if (updated.user) {
    await attachEventsPlayedByUserId([participant as any], (p) => p.user.id);
  }

  return participant;
}

/**
 * Elimina un participante del ranking de comunidad
 * También elimina al usuario de todos los eventos anclados a este ranking
 * NO afecta al ranking global (solo elimina de RankingParticipant)
 */
export async function removeParticipantFromRanking(rankingId: number, userId: number) {
  console.log('🗑️ [REMOVE FROM RANKING] Iniciando eliminación:', { rankingId, userId });

  // Obtener todos los eventos anclados a este ranking
  const eventsLinked = await prisma.event.findMany({
    where: { customRankingId: rankingId },
    select: { id: true, name: true },
  });

  console.log('📋 [REMOVE FROM RANKING] Eventos anclados encontrados:', eventsLinked.length);

  // Eliminar al usuario de todos los eventos anclados
  if (eventsLinked.length > 0) {
    const eventIds = eventsLinked.map(e => e.id);
    
    const deletedRegistrations = await prisma.eventRegistration.deleteMany({
      where: {
        userId,
        eventId: { in: eventIds },
      },
    });

    console.log('✅ [REMOVE FROM RANKING] Registros de eventos eliminados:', deletedRegistrations.count);
  }

  // Eliminar del ranking (NO afecta al ranking global, solo elimina RankingParticipant)
  const result = await prisma.rankingParticipant.delete({
    where: {
      rankingId_userId: {
        rankingId,
        userId,
      },
    },
  });

  console.log('✅ [REMOVE FROM RANKING] Participante eliminado del ranking de comunidad');
  
  return result;
}

/**
 * Obtiene el total de puntos de rankings personalizados de un usuario
 */
export async function getUserCustomRankingPoints(userId: number): Promise<number> {
  const result = await prisma.rankingParticipant.aggregate({
    where: {
      userId,
      customRanking: {
        isPublished: true, // Solo rankings publicados cuentan
      },
    },
    _sum: {
      points: true,
    },
  });

  return result._sum.points || 0;
}
