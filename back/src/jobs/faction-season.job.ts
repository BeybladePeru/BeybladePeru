/**
 * Job de Reset de Temporada de Facciones
 * 
 * Principio: Single Responsibility - Solo maneja el reset anual de temporadas
 * Patrón: Scheduled Task Pattern con node-cron
 * 
 * Se ejecuta diariamente a medianoche (00:00) verificando si ha pasado 1 año
 * desde el inicio de la temporada actual de cada facción.
 */

import cron from "node-cron";
import { getAllFactions, resetSeasonPoints } from "../../database/src/services/faction.service";

/**
 * Calcula los días transcurridos desde una fecha
 */
function getDaysSince(date: Date): number {
  const now = new Date();
  const diffTime = Math.abs(now.getTime() - date.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
}

/**
 * Verifica si alguna facción necesita reset de temporada
 * y ejecuta el reset si es necesario
 */
async function checkAndResetSeasons() {
  const SEASON_DURATION_DAYS = 365; // 1 año

  try {
    console.log("🔍 [Faction Season Job] Verificando temporadas...");
    
    // Obtener todas las facciones
    const factions = await getAllFactions();
    
    if (!factions || factions.length === 0) {
      console.log("⚠️  [Faction Season Job] No hay facciones para verificar");
      return;
    }

    // Verificar cada facción
    let shouldReset = false;
    const factionsInfo = [];

    for (const faction of factions) {
      const daysSinceSeasonStart = getDaysSince(faction.seasonStartDate);
      
      factionsInfo.push({
        name: faction.name,
        type: faction.type,
        daysSinceStart: daysSinceSeasonStart,
        needsReset: daysSinceSeasonStart >= SEASON_DURATION_DAYS,
      });

      if (daysSinceSeasonStart >= SEASON_DURATION_DAYS) {
        shouldReset = true;
      }
    }

    // Log del estado actual
    console.log(`📊 [Faction Season Job] Estado de temporadas:`);
    factionsInfo.forEach((info) => {
      const status = info.needsReset ? "⚠️  NECESITA RESET" : "✅ OK";
      console.log(
        `   - ${info.name} (${info.type}): ${info.daysSinceStart} días | ${status}`
      );
    });

    // Si alguna facción necesita reset, resetear todas
    if (shouldReset) {
      console.log("🔄 [Faction Season Job] Iniciando reset de temporada...");
      
      const result = await resetSeasonPoints();
      
      if (result.success) {
        console.log("✅ [Faction Season Job] Temporada reseteada exitosamente");
        console.log(`   📅 Nueva temporada iniciada: ${new Date().toISOString()}`);
        
        // Log de puntos reiniciados
        const updatedFactions = await getAllFactions();
        console.log("📈 [Faction Season Job] Puntos actualizados:");
        updatedFactions.forEach((faction) => {
          console.log(
            `   - ${faction.name}: ${faction.accumulatedPoints} puntos (reseteado)`
          );
        });
      } else {
        console.error("❌ [Faction Season Job] Error al resetear temporada");
      }
    } else {
      const daysUntilReset = Math.min(
        ...factionsInfo.map((f) => SEASON_DURATION_DAYS - f.daysSinceStart)
      );
      console.log(
        `⏳ [Faction Season Job] No se requiere reset. Próximo reset en ~${daysUntilReset} días`
      );
    }
  } catch (error) {
    console.error("❌ [Faction Season Job] Error al verificar temporadas:", error);
    // No lanzamos el error para que el cron job continúe ejecutándose
  }
}

/**
 * Inicializa el cron job de reset de temporadas
 * 
 * Programación: Todos los días a las 00:00 (medianoche)
 * Cron expression: "0 0 * * *"
 * - Minuto: 0
 * - Hora: 0 (medianoche)
 * - Día del mes: * (todos)
 * - Mes: * (todos)
 * - Día de la semana: * (todos)
 */
export function initFactionSeasonJob() {
  // Ejecutar todos los días a medianoche
  const job = cron.schedule(
    "0 0 * * *",
    async () => {
      console.log("\n" + "=".repeat(60));
      console.log(`⏰ [Faction Season Job] Ejecutando verificación programada`);
      console.log(`📅 Fecha: ${new Date().toISOString()}`);
      console.log("=".repeat(60));
      
      await checkAndResetSeasons();
      
      console.log("=".repeat(60) + "\n");
    },
    {
      scheduled: true,
      timezone: "America/Lima", // Timezone de Perú
    }
  );

  console.log("✅ [Faction Season Job] Cron job programado - Diario a las 00:00 (America/Lima)");
  
  // Opcionalmente ejecutar verificación inicial al arrancar el servidor
  // (útil para desarrollo y para verificar estado actual)
  if (process.env.NODE_ENV === "development") {
    console.log("🔧 [Faction Season Job] Ejecutando verificación inicial (desarrollo)...");
    checkAndResetSeasons().catch((err) => {
      console.error("❌ [Faction Season Job] Error en verificación inicial:", err);
    });
  }

  return job;
}

/**
 * Detiene el cron job (útil para testing o shutdown graceful)
 */
export function stopFactionSeasonJob(job: cron.ScheduledTask) {
  job.stop();
  console.log("🛑 [Faction Season Job] Cron job detenido");
}

/**
 * Ejecutar manualmente el chequeo (útil para testing y admin panel)
 */
export async function manualSeasonCheck() {
  console.log("🔧 [Faction Season Job] Verificación manual iniciada");
  await checkAndResetSeasons();
}
