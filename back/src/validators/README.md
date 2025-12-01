# Validators (Validadores)

Los **validadores** verifican que los datos de entrada cumplan con las reglas de negocio antes de procesarlos.

## Herramienta recomendada: Zod
- Type-safe
- Fácil de usar
- Mensajes de error personalizables
- Integración con TypeScript

## Estructura esperada
```
validators/
├── auth.validator.ts       # Validación de registro, login
├── user.validator.ts       # Validación de actualización de perfil
├── tournament.validator.ts # Validación de creación de torneos
├── comment.validator.ts    # Validación de comentarios
└── common.validator.ts     # Validadores reutilizables
```

## Ejemplo con Zod
```typescript
import { z } from "zod";
import { Request, Response, NextFunction } from "express";

// Schema de validación
const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(8, "Contraseña mínimo 8 caracteres"),
  nickname: z.string().min(3, "Nickname mínimo 3 caracteres"),
  firstName: z.string().min(2, "Nombre muy corto"),
  lastName: z.string().min(2, "Apellido muy corto"),
});

// Middleware de validación
export function validateRegister(req: Request, res: Response, next: NextFunction) {
  try {
    registerSchema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        errors: error.errors.map(e => ({
          field: e.path.join("."),
          message: e.message
        }))
      });
    }
    next(error);
  }
}
```

## Validadores reutilizables
```typescript
// common.validator.ts
import { z } from "zod";

export const emailSchema = z.string().email();
export const passwordSchema = z.string().min(8).max(100);
export const idSchema = z.number().int().positive();
export const paginationSchema = z.object({
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(10),
});
```
