import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import eventRoutes from "./event.routes";

const router = Router();

// Montar rutas
router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/events", eventRoutes);

export default router;
