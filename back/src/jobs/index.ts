/**
 * Inicializador de Jobs Programados
 * 
 * Principio: Single Responsibility - Centraliza la inicialización de todos los cron jobs
 * Patrón: Facade Pattern - Proporciona una interfaz única para gestionar todos los jobs
 * 
 * Este archivo coordina todos los jobs programados de la aplicación.
 * Facilita agregar nuevos jobs sin modificar el código del servidor principal.
 */

import cron from "node-cron";
import { initFactionSeasonJob } from "./faction-season.job";

/**
 * Store para mantener referencias a los jobs activos
 * Útil para detenerlos gracefully o para testing
 */
const activeJobs: Map<string, cron.ScheduledTask> = new Map();

/**
 * Inicializa todos los cron jobs de la aplicación
 * 
 * Se ejecuta al arrancar el servidor y programa todas las tareas recurrentes
 */
export async function initializeJobs() {
  try {
    console.log("\n" + "=".repeat(60));
    console.log("⏰ Inicializando Jobs Programados...");
    console.log("=".repeat(60));

    // Job 1: Reset de temporada de facciones (diario a medianoche)
    const factionSeasonJob = initFactionSeasonJob();
    activeJobs.set("faction-season", factionSeasonJob);

    // Aquí se pueden agregar más jobs en el futuro:
    // 
    // Job 2: Limpieza de sesiones expiradas (ejemplo)
    // const sessionCleanupJob = initSessionCleanupJob();
    // activeJobs.set("session-cleanup", sessionCleanupJob);
    //
    // Job 3: Envío de notificaciones programadas (ejemplo)
    // const notificationJob = initNotificationJob();
    // activeJobs.set("notifications", notificationJob);

    console.log(`\n✅ Total de jobs activos: ${activeJobs.size}`);
    console.log("=".repeat(60) + "\n");
  } catch (error) {
    console.error("❌ Error al inicializar jobs:", error);
    // No lanzamos el error para que el servidor continúe arrancando
    // Los jobs son importantes pero no críticos para el funcionamiento básico
  }
}

/**
 * Detiene todos los jobs activos
 * 
 * Útil para shutdown graceful del servidor o para testing
 */
export function stopAllJobs() {
  console.log("🛑 Deteniendo todos los jobs programados...");
  
  activeJobs.forEach((job, name) => {
    job.stop();
    console.log(`   - Job detenido: ${name}`);
  });
  
  activeJobs.clear();
  console.log("✅ Todos los jobs han sido detenidos");
}

/**
 * Obtiene un job específico por nombre
 * 
 * @param name - Nombre del job
 * @returns El job si existe, undefined si no
 */
export function getJob(name: string): cron.ScheduledTask | undefined {
  return activeJobs.get(name);
}

/**
 * Verifica si un job está activo
 * 
 * @param name - Nombre del job
 * @returns true si el job está activo
 */
export function isJobActive(name: string): boolean {
  return activeJobs.has(name);
}

/**
 * Lista todos los jobs activos
 * 
 * @returns Array con los nombres de todos los jobs activos
 */
export function getActiveJobNames(): string[] {
  return Array.from(activeJobs.keys());
}

/**
 * Información de configuración de los jobs
 * Útil para logging o para un panel de administración
 */
export const JOB_INFO = {
  "faction-season": {
    name: "Faction Season Reset",
    description: "Resetea puntos de facciones anualmente (365 días)",
    schedule: "0 0 * * *",
    scheduleDescription: "Diario a las 00:00 (medianoche)",
    timezone: "America/Lima",
  },
  // Agregar info de futuros jobs aquí
} as const;

/**
 * Obtiene información de todos los jobs configurados
 * 
 * @returns Objeto con información de todos los jobs
 */
export function getJobsInfo() {
  return JOB_INFO;
}
