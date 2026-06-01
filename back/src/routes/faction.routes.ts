/**
 * Rutas de Facciones
 */

import { Router } from "express";
import * as factionController from "../controllers/faction.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/auth.middleware";
import { validateJoinFaction, validateChangeFaction } from "../validators/faction.validator";

const router = Router();

// ============================================
// RUTAS PÚBLICAS
// ============================================

/**
 * GET /api/factions
 * Obtiene todas las facciones con información y ranking
 */
router.get("/", factionController.getAllFactions);

/**
 * GET /api/factions/ranking
 * Obtiene el ranking de facciones ordenado por puntos
 */
router.get("/ranking", factionController.getFactionRanking);

/**
 * GET /api/factions/:id/activity
 * Obtiene el historial de actividad de una facción
 */
router.get("/:id/activity", factionController.getFactionActivity);

/**
 * GET /api/factions/:id/stats
 * Obtiene estadísticas detalladas de una facción
 */
router.get("/:id/stats", factionController.getFactionStats);

/**
 * GET /api/factions/:id
 * Obtiene una facción específica por ID
 * IMPORTANTE: Esta ruta debe ir después de las rutas específicas (:id/activity, :id/stats)
 */
router.get("/:id", factionController.getFactionById);

// ============================================
// RUTAS AUTENTICADAS
// ============================================

/**
 * GET /api/factions/me
 * Obtiene la facción del usuario actual
 */
router.get("/me/faction", requireAuth, factionController.getMyFaction);

/**
 * GET /api/factions/me/can-change
 * Verifica si el usuario puede cambiar de facción
 */
router.get("/me/can-change", requireAuth, factionController.canChangeFaction);

/**
 * POST /api/factions/join
 * Usuario se une a una facción
 * Body: { factionType: "NORTE" | "CENTRO" | "SUR" }
 */
router.post("/join", requireAuth, validateJoinFaction, factionController.joinFaction);

/**
 * PUT /api/factions/change
 * Usuario cambia de facción (requiere 1 año desde la última vez)
 * Body: { factionType: "NORTE" | "CENTRO" | "SUR" }
 */
router.put("/change", requireAuth, validateChangeFaction, factionController.changeFaction);

// ============================================
// RUTAS ADMIN
// ============================================

/**
 * POST /api/factions/admin/reset-season
 * Resetea la temporada de facciones (puntos a 0)
 */
router.post("/admin/reset-season", requireAuth, requireAdmin, factionController.resetSeason);

export default router;
