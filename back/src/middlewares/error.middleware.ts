import { Request, Response, NextFunction } from "express";

/**
 * Middleware para manejar errores globales
 */
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error("❌ Error:", err);

  // Error de Prisma
  if (err.name === "PrismaClientKnownRequestError") {
    return res.status(400).json({
      success: false,
      error: "Error en la base de datos",
      message: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
  }

  // Error genérico
  res.status(500).json({
    success: false,
    error: "Error interno del servidor",
    message: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
}

/**
 * Middleware para rutas no encontradas
 */
export function notFound(req: Request, res: Response) {
  res.status(404).json({
    success: false,
    error: "Ruta no encontrada",
    path: req.path,
    method: req.method,
  });
}
