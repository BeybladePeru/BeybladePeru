/**
 * Servicio de Torneos
 * 
 * Lógica de negocio para torneos, inscripciones y resultados.
 */

import { prisma } from "../lib/prisma";
import { TournamentCategory } from "@prisma/client";

interface CreateTournamentInput {
  name: string;
  description?: string;
  date: Date;
  venue?: string;
  category: TournamentCategory;
  posterUrl?: string;
}

/**
 * Crea un slug URL-friendly a partir del nombre del torneo
 * 
 * Ejemplo: "Torneo Navidad 2024" -> "torneo-navidad-2024"
 */
function generateSlug(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD") // Normalizar caracteres acentuados
    .replace(/[\u0300-\u036f]/g, "") // Eliminar diacríticos
    .replace(/[^a-z0-9\s-]/g, "") // Eliminar caracteres especiales
    .trim()
    .replace(/\s+/g, "-"); // Espacios a guiones
}

/**
 * Crea un nuevo torneo
 */
export async function createTournament(data: CreateTournamentInput) {
  const slug = generateSlug(data.name);

  return prisma.tournament.create({
    data: {
      ...data,
      slug,
    },
  });
}

/**
 * Obtiene todos los torneos próximos (fecha >= hoy)
 */
export async function getUpcomingTournaments() {
  return prisma.tournament.findMany({
    where: {
      date: {
        gte: new Date(),
      },
    },
    orderBy: { date: "asc" },
    include: {
      _count: {
        select: {
          registrations: true, // Cantidad de inscritos
        },
      },
    },
  });
}

/**
 * Obtiene torneos pasados (fecha < hoy)
 */
export async function getPastTournaments() {
  return prisma.tournament.findMany({
    where: {
      date: {
        lt: new Date(),
      },
    },
    orderBy: { date: "desc" },
    include: {
      _count: {
        select: {
          registrations: true,
          results: true,
        },
      },
    },
  });
}

/**
 * Inscribe a un usuario a un torneo
 * 
 * La constraint unique([userId, tournamentId]) previene inscripciones duplicadas
 */
export async function registerUserToTournament(userId: number, tournamentId: number) {
  return prisma.tournamentRegistration.create({
    data: {
      userId,
      tournamentId,
    },
  });
}

/**
 * Verifica si un usuario está inscrito a un torneo
 */
export async function isUserRegistered(userId: number, tournamentId: number): Promise<boolean> {
  const registration = await prisma.tournamentRegistration.findUnique({
    where: {
      userId_tournamentId: {
        userId,
        tournamentId,
      },
    },
  });

  return !!registration;
}

/**
 * Registra los resultados de un torneo (múltiples usuarios)
 * 
 * Ejemplo de uso:
 * registerTournamentResults(1, [
 *   { userId: 5, position: 1, points: 100 },
 *   { userId: 3, position: 2, points: 80 },
 *   { userId: 7, position: 3, points: 60 },
 * ]);
 * 
 * Usa una transacción para garantizar atomicidad (todo se guarda o nada)
 */
interface ResultInput {
  userId: number;
  position: number;
  points: number;
}

export async function registerTournamentResults(tournamentId: number, results: ResultInput[]) {
  return prisma.$transaction(async (tx) => {
    const createdResults = [];

    for (const result of results) {
      const created = await tx.tournamentResult.create({
        data: {
          tournamentId,
          userId: result.userId,
          position: result.position,
          points: result.points,
        },
      });
      createdResults.push(created);
    }

    return createdResults;
  });
}

/**
 * Obtiene el detalle completo de un torneo
 */
export async function getTournamentById(id: number) {
  return prisma.tournament.findUnique({
    where: { id },
    include: {
      registrations: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
            },
          },
        },
      },
      results: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { position: "asc" },
      },
      _count: {
        select: {
          comments: true,
        },
      },
    },
  });
}
