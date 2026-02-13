/**
 * Validadores de Facciones
 * 
 * Esquemas Zod para validar datos de entrada relacionados con facciones
 */

import { z } from "zod";
import { Request, Response, NextFunction } from "express";

/**
 * Enum de tipos de facción
 */
export const FactionTypeSchema = z.enum(["NORTE", "CENTRO", "SUR"]);

/**
 * Schema para unirse a una facción
 */
export const JoinFactionSchema = z.object({
  factionType: FactionTypeSchema,
});

/**
 * Schema para cambiar de facción
 */
export const ChangeFactionSchema = z.object({
  factionType: FactionTypeSchema,
});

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
export const validateJoinFaction = validate(JoinFactionSchema);
export const validateChangeFaction = validate(ChangeFactionSchema);

export type JoinFactionDTO = z.infer<typeof JoinFactionSchema>;
export type ChangeFactionDTO = z.infer<typeof ChangeFactionSchema>;
