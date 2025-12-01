/**
 * Cliente de Prisma (Singleton)
 * 
 * Este archivo exporta una única instancia de PrismaClient
 * que se reutiliza en toda la aplicación.
 * 
 * Patrón Singleton: garantiza una sola conexión a la base de datos.
 */

import { PrismaClient, $Enums } from "@prisma/client";

// Declarar tipo global para evitar múltiples instancias en desarrollo
declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

// Si ya existe una instancia global (en desarrollo con hot-reload), reutilizarla
export const prisma = global.prisma || new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
});

// En desarrollo, guardar la instancia globalmente para evitar múltiples conexiones
if (process.env.NODE_ENV !== "production") {
  global.prisma = prisma;
}

// Re-exportar enums para uso en servicios
export { $Enums };
