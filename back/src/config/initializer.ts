/**
 * Inicializador del Sistema
 *
 * Se ejecuta al iniciar el servidor para configurar datos iniciales.
 *
 * Si la base de datos todavía no responde (por ejemplo, MySQL reiniciándose
 * justo cuando arranca el pod), reintenta con backoff exponencial hasta lograrlo.
 * Antes, un solo fallo dejaba el servidor "sano" (/health 200) pero sin facciones.
 * Reintentar es seguro: initializeFactions() usa upsert y es idempotente.
 */

import { initializeFactions } from "../../database/src/services/faction.service";

const INITIAL_DELAY_MS = 2_000;
const MAX_DELAY_MS = 30_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function initializeSystem() {
  let delay = INITIAL_DELAY_MS;

  for (let attempt = 1; ; attempt++) {
    try {
      console.log("🔧 Inicializando sistema...");

      // Inicializar las 3 facciones
      await initializeFactions();
      console.log("✅ Facciones inicializadas");

      console.log("🎉 Sistema inicializado correctamente");
      return;
    } catch (error) {
      console.error(
        `❌ Error al inicializar sistema (intento ${attempt}), reintento en ${delay / 1000}s:`,
        error
      );
      // No detenemos el servidor: seguimos atendiendo peticiones y reintentamos
      await sleep(delay);
      delay = Math.min(delay * 2, MAX_DELAY_MS);
    }
  }
}
