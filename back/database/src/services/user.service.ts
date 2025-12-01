/**
 * Servicio de Usuarios
 * 
 * Contiene la lógica de negocio relacionada con usuarios.
 * Sigue el patrón Repository/Service para separar lógica de negocio de controladores.
 * 
 * Principios SOLID aplicados:
 * - Single Responsibility: cada función tiene una única responsabilidad
 * - Dependency Inversion: depende de abstracciones (Prisma Client)
 */

import { prisma } from "../lib/prisma";
import bcrypt from "bcrypt";

interface CreateUserInput {
  email: string;
  password: string;
  nickname: string;
  firstName: string;
  lastName: string;
  role?: "BEYBLADER" | "ADMIN";
}

/**
 * Genera el Beyder ID a partir del ID del usuario
 * Formato: BPR-000001, BPR-000023, etc.
 * 
 * @param userId - ID del usuario
 * @returns Beyder ID formateado
 */
export function generateBeyderId(userId: number): string {
  return `BPR-${String(userId).padStart(6, "0")}`;
}

/**
 * Crea un nuevo usuario
 * 
 * El Beyder ID NO se almacena en la BD, se genera dinámicamente
 * en el backend usando el ID del usuario.
 * 
 * Proceso:
 * 1. Hashea la contraseña con bcrypt (10 rounds - balance seguridad/performance)
 * 2. Crea el usuario
 * 3. Retorna el usuario con beyderId virtual generado
 * 
 * @param data - Datos del usuario
 * @returns Usuario creado con beyderId virtual
 */
export async function createUser(data: CreateUserInput) {
  // Hash de la contraseña (10 rounds es el estándar recomendado)
  const hashedPassword = await bcrypt.hash(data.password, 10);

  // Crear usuario
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      nickname: data.nickname,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role || "BEYBLADER",
      emailVerified: false, // Por defecto no verificado
    },
    select: {
      id: true,
      email: true,
      nickname: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      role: true,
      emailVerified: true,
      createdAt: true,
    },
  });

  // Generar beyderId virtual
  return {
    ...user,
    beyderId: generateBeyderId(user.id),
  };
}

/**
 * Obtiene un usuario por email
 * 
 * @param email - Email del usuario
 * @returns Usuario encontrado o null (con beyderId virtual)
 */
export async function getUserByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      password: true, // Incluido para verificación de contraseña
      nickname: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      role: true,
      emailVerified: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    beyderId: generateBeyderId(user.id),
  };
}

/**
 * Obtiene un usuario por ID
 * 
 * @param id - ID del usuario
 * @returns Usuario encontrado o null (con beyderId virtual)
 */
export async function getUserById(id: number) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      nickname: true,
      firstName: true,
      lastName: true,
      avatarUrl: true,
      role: true,
      createdAt: true,
    },
  });

  if (!user) return null;

  return {
    ...user,
    beyderId: generateBeyderId(user.id),
  };
}

/**
 * Calcula los puntos totales de un usuario
 * 
 * Los puntos NO se almacenan en la BD, se calculan dinámicamente
 * sumando todos los puntos de TournamentResult.
 * 
 * @param userId - ID del usuario
 * @returns Puntos totales
 */
export async function getUserTotalPoints(userId: number): Promise<number> {
  const result = await prisma.tournamentResult.aggregate({
    where: { userId },
    _sum: { points: true },
  });

  return result._sum.points || 0;
}

/**
 * Obtiene el perfil completo de un usuario con puntos y estadísticas
 * 
 * @param userId - ID del usuario
 * @returns Perfil completo del usuario (con beyderId virtual)
 */
export async function getUserProfile(userId: number) {
  const user = await getUserById(userId);
  if (!user) return null;

  // Calcular puntos totales
  const totalPoints = await getUserTotalPoints(userId);

  // Contar torneos participados
  const tournamentsCount = await prisma.tournamentRegistration.count({
    where: { userId },
  });

  // Obtener últimos resultados
  const recentResults = await prisma.tournamentResult.findMany({
    where: { userId },
    include: {
      tournament: {
        select: {
          id: true,
          name: true,
          date: true,
          category: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return {
    ...user,
    totalPoints,
    tournamentsCount,
    recentResults,
  };
}
