# Middlewares

Los **middlewares** son funciones que se ejecutan antes de llegar al controlador o después de procesar la respuesta.

## Tipos de Middlewares

### 1. **Autenticación y Autorización**
- Verificar JWT
- Verificar roles (admin, user)
- Verificar email verificado

### 2. **Validación**
- Validar body, query, params
- Sanitización de datos

### 3. **Manejo de Errores**
- Error handler global
- Error 404

### 4. **Utilidades**
- CORS
- Rate limiting
- Logging
- File upload

## Estructura esperada
```
middlewares/
├── auth.middleware.ts        # requireAuth, requireAdmin
├── validation.middleware.ts  # validateRequest (con Zod)
├── error.middleware.ts       # errorHandler, notFound
├── upload.middleware.ts      # uploadImage (Cloudinary)
└── rateLimiter.middleware.ts # Rate limiting
```

## Ejemplo - Autenticación
```typescript
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(" ")[1];
  
  if (!token) {
    return res.status(401).json({ error: "No autenticado" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    req.user = decoded; // Agregar usuario a request
    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
}
```

## Ejemplo - Error Handler
```typescript
export function errorHandler(err: Error, req: Request, res: Response, next: NextFunction) {
  console.error(err.stack);
  
  res.status(500).json({
    success: false,
    error: process.env.NODE_ENV === "production" 
      ? "Error interno del servidor"
      : err.message
  });
}
```
