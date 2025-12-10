/**
 * Servicio de Verificación
 * 
 * Maneja la generación, validación y gestión de tokens de verificación:
 * - Verificación de email
 * - Recuperación de contraseña
 * - Autenticación de dos factores
 */

import { prisma, $Enums } from "../lib/prisma";

type TokenType = $Enums.TokenType;

/**
 * Genera un código aleatorio de 6 dígitos
 * 
 * @returns Código de 6 dígitos (ej: "123456")
 */
function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Crea un token de verificación para un usuario
 * 
 * @param userId - ID del usuario
 * @param type - Tipo de token (EMAIL_VERIFICATION, PASSWORD_RESET, TWO_FACTOR)
 * @param expiresInMinutes - Minutos hasta que expire (default: 15)
 * @returns Token creado con el código
 */
export async function createVerificationToken(
  userId: number,
  type: TokenType,
  expiresInMinutes: number = 15
) {
  // Invalidar tokens previos del mismo tipo para este usuario
  await prisma.verificationToken.updateMany({
    where: {
      userId,
      type,
      used: false,
    },
    data: {
      used: true, // Marcar como usado para que no sean válidos
    },
  });

  // Generar nuevo código
  const code = generateVerificationCode();
  const expiresAt = new Date();
  expiresAt.setMinutes(expiresAt.getMinutes() + expiresInMinutes);

  // Crear token
  const token = await prisma.verificationToken.create({
    data: {
      userId,
      code,
      type,
      expiresAt,
    },
  });

  return token;
}

/**
 * Valida un código de verificación
 * 
 * @param userId - ID del usuario
 * @param code - Código a validar
 * @param type - Tipo de token esperado
 * @returns true si es válido, false si no
 */
export async function validateVerificationCode(
  userId: number,
  code: string,
  type: TokenType
): Promise<boolean> {
  const token = await prisma.verificationToken.findFirst({
    where: {
      userId,
      code,
      type,
      used: false,
      expiresAt: {
        gt: new Date(), // Mayor que ahora (no expirado)
      },
    },
  });

  if (!token) {
    return false; // Token no encontrado, ya usado o expirado
  }

  // Marcar como usado
  await prisma.verificationToken.update({
    where: { id: token.id },
    data: { used: true },
  });

  return true;
}

/**
 * Verifica el email de un usuario usando un código
 * 
 * @param userId - ID del usuario
 * @param code - Código de verificación
 * @returns true si se verificó exitosamente
 */
export async function verifyUserEmail(userId: number, code: string): Promise<boolean> {
  const isValid = await validateVerificationCode(userId, code, "EMAIL_VERIFICATION");

  if (!isValid) {
    return false;
  }

  // Marcar email como verificado
  await prisma.user.update({
    where: { id: userId },
    data: { emailVerified: true },
  });

  return true;
}

/**
 * Valida un código de reset de contraseña
 * 
 * @param email - Email del usuario
 * @param code - Código de verificación
 * @returns ID del usuario si es válido, null si no
 */
export async function validatePasswordResetCode(
  email: string,
  code: string
): Promise<number | null> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true },
  });

  if (!user) {
    return null;
  }

  const isValid = await validateVerificationCode(user.id, code, "PASSWORD_RESET");

  return isValid ? user.id : null;
}

/**
 * Limpia tokens expirados o usados (tarea de mantenimiento)
 * 
 * Recomendación: ejecutar periódicamente (ej: cron job diario)
 * 
 * @returns Cantidad de tokens eliminados
 */
export async function cleanupExpiredTokens(): Promise<number> {
  const result = await prisma.verificationToken.deleteMany({
    where: {
      OR: [
        { used: true },
        { expiresAt: { lt: new Date() } }, // Expirados
      ],
    },
  });

  return result.count;
}

/**
 * Obtiene todos los tokens activos de un usuario
 * (útil para debugging o panel de administración)
 * 
 * @param userId - ID del usuario
 * @returns Lista de tokens activos
 */
export async function getUserActiveTokens(userId: number) {
  return prisma.verificationToken.findMany({
    where: {
      userId,
      used: false,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: { createdAt: "desc" },
  });
}
