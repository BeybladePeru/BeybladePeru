/**
 * Punto de entrada de la aplicación Express
 * 
 * Este archivo configura y arranca el servidor HTTP.
 */

import express, { Application } from "express";
import cors from "cors";
import dotenv from "dotenv";
import routes from "./routes";
import { errorHandler, notFound } from "./middlewares/error.middleware";
import { initializeSystem } from "./config/initializer";
import { initializeJobs, stopAllJobs } from "./jobs";

// Cargar variables de entorno
dotenv.config();

const app: Application = express();
const PORT = process.env.PORT || 3000;

// ============================================
// MIDDLEWARES GLOBALES
// ============================================

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3001",
  credentials: true,
}));

// Body parser
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ============================================
// RUTAS
// ============================================

// Health check
app.get("/health", (req, res) => {
  res.json({ 
    status: "ok", 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    // Commit de la imagen en ejecucion (build-arg APP_VERSION del CI)
    version: process.env.APP_VERSION || "local",
  });
});

// API Routes
app.use("/api", routes);

// ============================================
// ERROR HANDLERS
// ============================================

// 404 - Ruta no encontrada
app.use(notFound);

// Error handler global
app.use(errorHandler);

// ============================================
// INICIAR SERVIDOR
// ============================================

const server = app.listen(PORT, async () => {
  console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
  console.log(`📦 Entorno: ${process.env.NODE_ENV || "development"}`);
  console.log(`🔗 Health check: http://localhost:${PORT}/health`);
  
  // Inicializar sistema (facciones, etc.)
  await initializeSystem();
  
  // Inicializar jobs programados (cron jobs)
  await initializeJobs();
});

// ============================================
// SHUTDOWN GRACEFUL
// ============================================

/**
 * Maneja el cierre ordenado del servidor
 * Detiene los jobs y cierra las conexiones abiertas
 */
function gracefulShutdown(signal: string) {
  console.log(`\n${signal} recibido. Iniciando cierre ordenado...`);
  
  // Detener jobs programados
  stopAllJobs();
  
  // Cerrar servidor HTTP
  server.close(() => {
    console.log("✅ Servidor HTTP cerrado");
    console.log("👋 Proceso terminado correctamente");
    process.exit(0);
  });
  
  // Forzar cierre después de 10 segundos si no termina
  setTimeout(() => {
    console.error("⚠️  Forzando cierre después de timeout");
    process.exit(1);
  }, 10000);
}

// Handlers para señales de terminación
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
process.on("SIGINT", () => gracefulShutdown("SIGINT"));

// Handler para errores no capturados
process.on("unhandledRejection", (reason, promise) => {
  console.error("❌ Unhandled Rejection at:", promise, "reason:", reason);
  // En producción, podrías querer hacer graceful shutdown aquí
});

process.on("uncaughtException", (error) => {
  console.error("❌ Uncaught Exception:", error);
  // En producción, hacer shutdown inmediato
  gracefulShutdown("UNCAUGHT_EXCEPTION");
});

export default app;
