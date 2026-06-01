/**
 * Script de Testing Manual para Jobs
 * 
 * Permite ejecutar jobs manualmente para testing y debugging
 * 
 * Uso:
 *   npx tsx src/jobs/manual-test.ts
 */

import dotenv from "dotenv";
import { manualSeasonCheck } from "./faction-season.job";

// Cargar variables de entorno
dotenv.config();

/**
 * Función principal de testing
 */
async function main() {
  console.log("\n" + "=".repeat(70));
  console.log("🧪 TESTING MANUAL DE JOBS");
  console.log("=".repeat(70) + "\n");

  try {
    // Test 1: Verificación de temporadas de facciones
    console.log("📋 Test 1: Faction Season Check");
    console.log("-".repeat(70));
    await manualSeasonCheck();
    console.log("-".repeat(70) + "\n");

    // Aquí se pueden agregar más tests para otros jobs:
    // 
    // Test 2: Otro job
    // console.log("📋 Test 2: Otro Job");
    // console.log("-".repeat(70));
    // await otroJobManualTest();
    // console.log("-".repeat(70) + "\n");

    console.log("✅ Testing completado exitosamente\n");
  } catch (error) {
    console.error("\n❌ Error en testing:", error);
    process.exit(1);
  }
}

// Ejecutar testing
main().catch((error) => {
  console.error("Error fatal:", error);
  process.exit(1);
});
