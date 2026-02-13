/**
 * Inicializador del Sistema
 * 
 * Se ejecuta al iniciar el servidor para configurar datos iniciales
 */

import { initializeFactions } from "../../database/src/services/faction.service";

export async function initializeSystem() {
  try {
    console.log("🔧 Inicializando sistema...");
    
    // Inicializar las 3 facciones
    await initializeFactions();
    console.log("✅ Facciones inicializadas");
    
    console.log("🎉 Sistema inicializado correctamente");
  } catch (error) {
    console.error("❌ Error al inicializar sistema:", error);
    // No detenemos el servidor, solo lo advertimos
  }
}
