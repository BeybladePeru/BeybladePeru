import { z } from "zod";
import { Request, Response, NextFunction } from "express";
import { EventCategory, EventStatus } from "@prisma/client";

/**
 * Schema para crear evento
 */
export const createEventSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(200, "El nombre es demasiado largo"),
  description: z.string().optional(),
  date: z.string().datetime("Fecha inválida"),
  location: z.string().optional(),
  category: z.nativeEnum(EventCategory, {
    errorMap: () => ({ message: "Categoría inválida" }),
  }),
  imageUrl: z.string().url("URL de imagen inválida").optional(),
});

/**
 * Schema para actualizar evento
 */
export const updateEventSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(200, "El nombre es demasiado largo")
    .optional(),
  description: z.string().optional(),
  date: z.string().datetime("Fecha inválida").optional(),
  location: z.string().optional(),
  category: z
    .nativeEnum(EventCategory, {
      errorMap: () => ({ message: "Categoría inválida" }),
    })
    .optional(),
  imageUrl: z.string().url("URL de imagen inválida").optional(),
  status: z
    .nativeEnum(EventStatus, {
      errorMap: () => ({ message: "Estado inválido" }),
    })
    .optional(),
});

/**
 * Schema para unirse a evento
 */
export const joinEventSchema = z.object({
  eventId: z.number().int().positive("ID de evento inválido"),
});

/**
 * Schema para gestionar solicitud
 */
export const manageRegistrationSchema = z.object({
  registrationId: z.number().int().positive("ID de solicitud inválido"),
  action: z.enum(["approve", "reject"], {
    errorMap: () => ({ message: "Acción inválida" }),
  }),
});

/**
 * Middleware genérico para validación
 */
function validate(schema: z.ZodSchema) {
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

export const validateCreateEvent = validate(createEventSchema);
export const validateUpdateEvent = validate(updateEventSchema);
export const validateJoinEvent = validate(joinEventSchema);
export const validateManageRegistration = validate(manageRegistrationSchema);
