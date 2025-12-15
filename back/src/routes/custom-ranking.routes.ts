/**
 * Rutas de Rankings Personalizados
 */

import { Router } from "express";
import * as customRankingController from "../controllers/custom-ranking.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Rutas públicas
router.get("/published", customRankingController.getPublishedRankings);
router.get("/:idOrSlug", customRankingController.getCustomRankingByIdOrSlug);

// Rutas admin
router.post("/", requireAuth, requireAdmin, customRankingController.createCustomRanking);
router.get("/", requireAuth, requireAdmin, customRankingController.getAllCustomRankings);
router.put("/:id", requireAuth, requireAdmin, customRankingController.updateCustomRanking);
router.delete("/:id", requireAuth, requireAdmin, customRankingController.deleteCustomRanking);

// Gestión de participantes (admin)
router.post("/:id/participants", requireAuth, requireAdmin, customRankingController.addParticipant);
router.put("/:id/participants/:userId", requireAuth, requireAdmin, customRankingController.updateParticipantPoints);
router.delete("/:id/participants/:userId", requireAuth, requireAdmin, customRankingController.removeParticipant);

export default router;
