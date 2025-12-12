import { Request, Response, NextFunction } from "express";

/**
 * Rate limiter en memoria (para producción usar Redis)
 * Almacena intentos por IP y userId
 */
interface RateLimitEntry {
  count: number;
  resetAt: Date;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Limpia entradas expiradas del store cada 5 minutos
 */
setInterval(() => {
  const now = new Date();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt < now) {
      rateLimitStore.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Middleware de rate limiting para reenvío de códigos
 * Límite: 3 intentos por hora por IP/usuario
 */
export function rateLimitResendCode(req: Request, res: Response, next: NextFunction) {
  const userId = req.body.userId;
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  
  const key = `resend:${userId}:${ip}`;
  const now = new Date();
  const windowMs = 60 * 60 * 1000; // 1 hora
  const maxAttempts = 3;

  let entry = rateLimitStore.get(key);

  // Si no existe o ya expiró, crear nueva entrada
  if (!entry || entry.resetAt < now) {
    entry = {
      count: 1,
      resetAt: new Date(now.getTime() + windowMs),
    };
    rateLimitStore.set(key, entry);
    return next();
  }

  // Si aún está dentro de la ventana de tiempo
  if (entry.count >= maxAttempts) {
    const minutesRemaining = Math.ceil((entry.resetAt.getTime() - now.getTime()) / (60 * 1000));
    return res.status(429).json({
      success: false,
      error: `Demasiados intentos. Intenta nuevamente en ${minutesRemaining} minutos.`,
    });
  }

  // Incrementar contador
  entry.count++;
  rateLimitStore.set(key, entry);
  next();
}

/**
 * Rate limiting general para autenticación
 * Límite: 10 intentos por hora por IP
 */
export function rateLimitAuth(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const endpoint = req.path;
  
  const key = `auth:${endpoint}:${ip}`;
  const now = new Date();
  const windowMs = 60 * 60 * 1000; // 1 hora
  const maxAttempts = 10;

  let entry = rateLimitStore.get(key);

  if (!entry || entry.resetAt < now) {
    entry = {
      count: 1,
      resetAt: new Date(now.getTime() + windowMs),
    };
    rateLimitStore.set(key, entry);
    return next();
  }

  if (entry.count >= maxAttempts) {
    const minutesRemaining = Math.ceil((entry.resetAt.getTime() - now.getTime()) / (60 * 1000));
    return res.status(429).json({
      success: false,
      error: `Demasiados intentos. Intenta nuevamente en ${minutesRemaining} minutos.`,
    });
  }

  entry.count++;
  rateLimitStore.set(key, entry);
  next();
}
