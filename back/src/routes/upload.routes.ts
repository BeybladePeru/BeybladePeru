import { Router } from "express";
import { uploadEventImage } from "../controllers/upload.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Solo admins pueden subir imágenes de eventos
router.post("/event-image", requireAuth, requireAdmin, uploadEventImage);

export default router;
