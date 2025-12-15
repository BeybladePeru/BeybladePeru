/**
 * Rutas de Rankings
 */

import { Router } from "express";
import * as rankingController from "../controllers/ranking.controller";

const router = Router();

// Rutas públicas
router.get("/global", rankingController.getGlobalRanking);
router.get("/category/:category", rankingController.getRankingByCategory);
router.get("/user/:userId/position", rankingController.getUserPosition);

export default router;
