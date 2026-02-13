import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import eventRoutes from "./event.routes";
import uploadRoutes from "./upload.routes";
import rankingRoutes from "./ranking.routes";
import customRankingRoutes from "./custom-ranking.routes";
import eventResultRoutes from "./event-result.routes";
import newsRoutes from "./news.routes";
import factionRoutes from "./faction.routes";
import clanRoutes from "./clan.routes";

const router = Router();

// Montar rutas
router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/events", eventRoutes);
router.use("/upload", uploadRoutes);
router.use("/ranking", rankingRoutes);
router.use("/custom-rankings", customRankingRoutes);
router.use("/event-results", eventResultRoutes);
router.use("/news", newsRoutes);
router.use("/factions", factionRoutes);
router.use("/clans", clanRoutes);

export default router;
