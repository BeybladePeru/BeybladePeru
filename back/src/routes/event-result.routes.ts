/**
 * Rutas de Resultados de Eventos
 */

import { Router } from "express";
import * as eventResultController from "../controllers/event-result.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Rutas públicas
router.get("/:eventId/ranking", eventResultController.getEventRanking);

// Rutas admin
router.get("/:eventId/participants", requireAuth, requireAdmin, eventResultController.getEventParticipantsWithResults);
router.put("/:eventId/participants/:userId", requireAuth, requireAdmin, eventResultController.updateParticipantPoints);
router.post("/:eventId/batch-update", requireAuth, requireAdmin, eventResultController.batchUpdateResults);
router.delete("/:eventId/participants/:userId", requireAuth, requireAdmin, eventResultController.deleteParticipantResult);

export default router;
