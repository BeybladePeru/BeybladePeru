import { Router } from "express";
import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import eventRoutes from "./event.routes";
import uploadRoutes from "./upload.routes";

const router = Router();

// Montar rutas
router.use("/auth", authRoutes);
router.use("/user", userRoutes);
router.use("/events", eventRoutes);
router.use("/upload", uploadRoutes);

export default router;
