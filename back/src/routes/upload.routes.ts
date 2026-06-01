import { Router } from "express";
import { uploadEventImage, uploadClanLogo, uploadClanPostImage } from "../controllers/upload.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Solo admins pueden subir imágenes de eventos
router.post("/event-image", requireAuth, requireAdmin, uploadEventImage);

// Usuarios autenticados pueden subir logos de clanes
router.post("/clan-logo", requireAuth, uploadClanLogo);

// Usuarios autenticados pueden subir imágenes en publicaciones de clan
router.post("/clan-post", requireAuth, uploadClanPostImage);

export default router;
