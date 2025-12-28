import { z } from "zod";
import { Request, Response, NextFunction } from "express";

// Schemas de validación
export const registerSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(100, "La contraseña es demasiado larga"),
  confirmPassword: z.string().min(1, "La confirmación de contraseña es requerida"),
  nickname: z
    .string()
    .min(3, "El nickname debe tener al menos 3 caracteres")
    .max(50, "El nickname es demasiado largo")
    .regex(/^[a-zA-Z0-9_]+$/, "El nickname solo puede contener letras, números y guiones bajos"),
  firstName: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre es demasiado largo"),
  lastName: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(100, "El apellido es demasiado largo"),
});

// Asegurar que password y confirmPassword coincidan
export const registerSchemaWithMatch = registerSchema.refine((data) => data.password === (data as any).confirmPassword, {
  message: "Las contraseñas no coinciden",
  path: ["confirmPassword"],
});

export const loginSchema = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "La contraseña es requerida"),
});

export const verifyEmailSchema = z.object({
  userId: z.number().int().positive("ID de usuario inválido"),
  code: z
    .string()
    .length(6, "El código debe tener 6 dígitos")
    .regex(/^\d{6}$/, "El código debe ser numérico"),
});

export const requestPasswordResetSchema = z.object({
  email: z.string().email("Email inválido"),
});

export const resetPasswordSchema = z.object({
  email: z.string().email("Email inválido"),
  code: z
    .string()
    .length(6, "El código debe tener 6 dígitos")
    .regex(/^\d{6}$/, "El código debe ser numérico"),
  newPassword: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(100, "La contraseña es demasiado larga"),
});

export const changeUnverifiedEmailSchema = z.object({
  userId: z.number().int().positive("ID de usuario inválido"),
  newEmail: z.string().email("Email inválido"),
});

// Middleware genérico para validación
export function validate(schema: z.ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          success: false,
          error: "Datos de entrada inválidos",
          details: error.errors.map((e) => ({
            field: e.path.join("."),
            message: e.message,
          })),
        });
      }
      next(error);
    }
  };
}

// Middlewares específicos
export const validateRegister = validate(registerSchemaWithMatch);
export const validateLogin = validate(loginSchema);
export const validateVerifyEmail = validate(verifyEmailSchema);
export const validateRequestPasswordReset = validate(requestPasswordResetSchema);
export const validateResetPassword = validate(resetPasswordSchema);
export const validateChangeUnverifiedEmail = validate(changeUnverifiedEmailSchema);

// Schema para actualizar perfil (nickname, firstName, lastName, email)
export const updateProfileSchema = z.object({
  nickname: z
    .string()
    .min(3, "El nickname debe tener al menos 3 caracteres")
    .max(50, "El nickname es demasiado largo")
    .regex(/^[a-zA-Z0-9_]+$/, "El nickname solo puede contener letras, números y guiones bajos"),
  firstName: z
    .string()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre es demasiado largo"),
  lastName: z
    .string()
    .min(2, "El apellido debe tener al menos 2 caracteres")
    .max(100, "El apellido es demasiado largo"),
  email: z.string().email("Email inválido"),
});

export const validateUpdateProfile = validate(updateProfileSchema);
