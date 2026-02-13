/**
 * Validadores de Clanes
 * 
 * Esquemas Zod para validar datos de entrada relacionados con clanes
 */

import { z } from "zod";
import { Request, Response, NextFunction } from "express";

/**
 * Enum de roles de clan
 */
export const ClanRoleSchema = z.enum(["LIDER", "SUBLIDER", "VETERANO", "MIEMBRO", "RECLUTA"]);

/**
 * Enum de tipos de publicación
 */
export const ClanPostTypeSchema = z.enum(["TEXT", "IMAGE", "MIXED"]);

/**
 * Schema para crear solicitud de clan
 */
export const CreateClanRequestSchema = z.object({
  name: z
    .string()
    .min(3, "El nombre debe tener al menos 3 caracteres")
    .max(50, "El nombre no puede exceder 50 caracteres")
    .regex(/^[a-zA-Z0-9\s]+$/, "El nombre solo puede contener letras, números y espacios"),
  description: z.string().max(500, "La descripción no puede exceder 500 caracteres").optional(),
  logoUrl: z.string().url("URL de logo inválida").optional(),
});

/**
 * Schema para solicitud de unirse a clan
 */
export const JoinClanRequestSchema = z.object({
  message: z.string().max(300, "El mensaje no puede exceder 300 caracteres").optional(),
});

/**
 * Schema para añadir miembro
 */
export const AddMemberSchema = z.object({
  userId: z.number().int().positive(),
  role: ClanRoleSchema.optional().default("RECLUTA"),
});

/**
 * Schema para cambiar rol de miembro
 */
export const UpdateMemberRoleSchema = z.object({
  role: ClanRoleSchema,
});

/**
 * Schema para crear publicación
 */
export const CreateClanPostSchema = z.object({
  type: ClanPostTypeSchema,
  content: z
    .string()
    .max(1000, "El contenido no puede exceder 1000 caracteres")
    .optional()
    .refine((val) => val === undefined || val.trim().length > 0, {
      message: "El contenido no puede estar vacío",
    }),
  imageUrl: z.string().url("URL de imagen inválida").optional(),
}).refine(
  (data) => {
    // Si es TEXT, debe tener content
    if (data.type === "TEXT" && !data.content) {
      return false;
    }
    // Si es IMAGE, debe tener imageUrl
    if (data.type === "IMAGE" && !data.imageUrl) {
      return false;
    }
    // Si es MIXED, debe tener ambos
    if (data.type === "MIXED" && (!data.content || !data.imageUrl)) {
      return false;
    }
    return true;
  },
  {
    message: "La publicación debe tener el contenido apropiado según su tipo",
  }
);

// Middleware genérico para validación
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

// Middlewares específicos
export const validateCreateClanRequest = validate(CreateClanRequestSchema);
export const validateJoinClanRequest = validate(JoinClanRequestSchema);
export const validateAddMember = validate(AddMemberSchema);
export const validateUpdateMemberRole = validate(UpdateMemberRoleSchema);
export const validateCreateClanPost = validate(CreateClanPostSchema);

export type CreateClanRequestDTO = z.infer<typeof CreateClanRequestSchema>;
export type JoinClanRequestDTO = z.infer<typeof JoinClanRequestSchema>;
export type AddMemberDTO = z.infer<typeof AddMemberSchema>;
export type UpdateMemberRoleDTO = z.infer<typeof UpdateMemberRoleSchema>;
export type CreateClanPostDTO = z.infer<typeof CreateClanPostSchema>;
