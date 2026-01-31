/**
 * Rutas de Noticias
 * 
 * Define los endpoints HTTP para gestionar noticias.
 * Aplica middlewares de autenticación y autorización.
 */

import { Router } from "express";
import {
  create,
  getPublished,
  getAll,
  getById,
  update,
  remove,
  reorder,
} from "../controllers/news.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// ============================================
// RUTAS PÚBLICAS
// ============================================

/**
 * GET /api/news
 * Obtiene noticias publicadas (para carrusel en homepage)
 * Query params: ?limit=10
 */
router.get("/", getPublished);

/**
 * GET /api/news/:id
 * Obtiene una noticia por ID
 */
router.get("/:id", getById);

// ============================================
// RUTAS DE ADMIN (requieren autenticación + rol admin)
// ============================================

/**
 * GET /api/news/all
 * Obtiene todas las noticias (incluye no publicadas)
 * Solo admin
 */
router.get("/admin/all", requireAuth, requireAdmin, getAll);

/**
 * POST /api/news
 * Crea una nueva noticia
 * Solo admin
 */
router.post("/", requireAuth, requireAdmin, create);

/**
 * PUT /api/news/:id
 * Actualiza una noticia existente
 * Solo admin
 */
router.put("/:id", requireAuth, requireAdmin, update);

/**
 * DELETE /api/news/:id
 * Elimina una noticia
 * Solo admin
 */
router.delete("/:id", requireAuth, requireAdmin, remove);

/**
 * POST /api/news/reorder
 * Reordena las noticias según un array de IDs
 * Body: { orderedIds: [3, 1, 5, 2] }
 * Solo admin
 */
router.post("/reorder", requireAuth, requireAdmin, reorder);

export default router;
