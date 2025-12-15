import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt.util";
import { prisma } from "../../database/src/lib/prisma";

/**
 * Middleware que requiere autenticación JWT
 */
export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        error: "No autenticado. Token requerido.",
      });
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    // Verificar que el usuario exista y tenga email verificado
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, emailVerified: true },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    if (!user.emailVerified) {
      return res.status(403).json({
        success: false,
        error: "Email no verificado. Por favor verifica tu email para acceder.",
        requiresVerification: true,
        userId: user.id,
      });
    }

    // Agregar usuario al request
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: error instanceof Error ? error.message : "Token inválido",
    });
  }
}

/**
 * Middleware que requiere rol de ADMIN
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: "No autenticado",
    });
  }

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      success: false,
      error: "Acceso denegado. Se requieren permisos de administrador.",
    });
  }

  next();
}

/**
 * Middleware que requiere email verificado
 */
export function requireVerifiedEmail(req: Request, res: Response, next: NextFunction) {
  // Este middleware debe usarse después de requireAuth
  // La verificación real se haría consultando la BD en el controlador
  // Este es un ejemplo básico
  next();
}

/**
 * Middleware de autenticación opcional
 * Procesa el token si existe, pero no rechaza la petición si no hay token
 * Útil para rutas que pueden ser públicas o privadas
 */
export async function optionalAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;

    // Si no hay header, continuar sin autenticación
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return next();
    }

    const token = authHeader.split(" ")[1];
    const decoded = verifyToken(token);

    // Verificar que el usuario exista
    const user = await prisma.user.findUnique({
      where: { id: decoded.id },
      select: { id: true, email: true, role: true, emailVerified: true },
    });

    if (user && user.emailVerified) {
      // Si el usuario es válido, agregarlo al request
      req.user = decoded;
    }
    
    // Continuar siempre, con o sin usuario
    next();
  } catch (error) {
    // Si hay error en el token, continuar sin autenticación
    next();
  }
}
