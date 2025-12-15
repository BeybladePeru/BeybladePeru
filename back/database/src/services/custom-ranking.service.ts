/**
 * Servicio de Rankings Personalizados
 * 
 * Gestiona la creación y gestión de rankings personalizados creados por administradores
 */

import { prisma } from "../lib/prisma";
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
 */
export async function getAllCustomRankings() {
  return prisma.customRanking.findMany({
    include: {
      participants: {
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
 */
export async function getCustomRankingById(id: number) {
  return prisma.customRanking.findUnique({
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
            },
          },
        },
        orderBy: {
          points: "desc",
        },
      },
    },
  });
}

/**
 * Obtiene un ranking por slug (público)
 */
export async function getCustomRankingBySlug(slug: string) {
  return prisma.customRanking.findUnique({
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
            },
          },
        },
        orderBy: {
          points: "desc",
        },
      },
    },
  });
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
      points: data.points ?? 0,
    },
  });
}

/**
 * Actualiza los puntos de un participante
 */
export async function updateParticipantPoints(rankingId: number, userId: number, points: number) {
  return prisma.rankingParticipant.update({
    where: {
      rankingId_userId: {
        rankingId,
        userId,
      },
    },
    data: {
      points,
    },
  });
}

/**
 * Elimina un participante del ranking
 */
export async function removeParticipantFromRanking(rankingId: number, userId: number) {
  return prisma.rankingParticipant.delete({
    where: {
      rankingId_userId: {
        rankingId,
        userId,
      },
    },
  });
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
