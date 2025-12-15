/**
 * Rutas de Rankings Personalizados
 */

import { Router } from "express";
import * as customRankingController from "../controllers/custom-ranking.controller";
import { requireAuth, requireAdmin, optionalAuth } from "../middlewares/auth.middleware";

const router = Router();

// Rutas públicas
router.get("/published", customRankingController.getPublishedRankings);

// Rutas admin (deben ir antes de /:idOrSlug)
router.get("/", requireAuth, requireAdmin, customRankingController.getAllCustomRankings);
router.post("/", requireAuth, requireAdmin, customRankingController.createCustomRanking);
router.put("/:id", requireAuth, requireAdmin, customRankingController.updateCustomRanking);
router.delete("/:id", requireAuth, requireAdmin, customRankingController.deleteCustomRanking);

// Gestión de participantes (admin)
router.post("/:id/participants", requireAuth, requireAdmin, customRankingController.addParticipant);
router.put("/:id/participants/:userId", requireAuth, requireAdmin, customRankingController.updateParticipantPoints);
router.delete("/:id/participants/:userId", requireAuth, requireAdmin, customRankingController.removeParticipant);

// Ruta por ID/slug (debe ir al final porque es catch-all)
// Usa autenticación opcional: si hay token lo procesa, si no hay permite acceso público
router.get("/:idOrSlug", optionalAuth, customRankingController.getCustomRankingByIdOrSlug);

export default router;
