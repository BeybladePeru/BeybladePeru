/**
 * Rutas de Clanes
 */

import { Router } from "express";
import * as clanController from "../controllers/clan.controller";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";
import {
  validateCreateClanRequest,
  validateJoinClanRequest,
  validateAddMember,
  validateUpdateMemberRole,
  validateCreateClanPost,
} from "../validators/clan.validator";

const router = Router();

// ============================================
// RUTAS PÚBLICAS
// ============================================

/**
 * GET /api/clans
 * Obtiene todos los clanes aprobados
 */
router.get("/", clanController.getAllClans);

/**
 * GET /api/clans/ranking
 * Obtiene el ranking de clanes ordenado por puntos
 */
router.get("/ranking", clanController.getClanRanking);

/**
 * GET /api/clans/:slug
 * Obtiene un clan por slug
 */
router.get("/:slug", clanController.getClanBySlug);

/**
 * GET /api/clans/:id/stats
 * Obtiene estadísticas detalladas de un clan
 */
router.get("/:id/stats", clanController.getClanStats);

/**
 * GET /api/clans/:id/posts
 * Obtiene las publicaciones del muro de un clan
 */
router.get("/:id/posts", clanController.getClanPosts);

/**
 * GET /api/clans/:id/activity
 * Obtiene el historial de actividad de un clan
 */
router.get("/:id/activity", clanController.getClanActivity);

// ============================================
// RUTAS AUTENTICADAS
// ============================================

/**
 * POST /api/clans/request
 * Crea una solicitud de clan
 * Body: { name: string, description?: string, logoUrl?: string }
 */
router.post("/request", requireAuth, validateCreateClanRequest, clanController.createClanRequest);

/**
 * POST /api/clans/leave
 * Usuario abandona su clan (requiere 2 meses desde unión)
 */
router.post("/leave", requireAuth, clanController.leaveClan);

/**
 * GET /api/clans/me/can-leave
 * Verifica si el usuario puede abandonar su clan
 */
router.get("/me/can-leave", requireAuth, clanController.canLeaveClan);

/**
 * GET /api/clans/me/membership
 * Verifica si el usuario autenticado ya pertenece a un clan
 */
router.get("/me/membership", requireAuth, clanController.getMyMembership);

/**
 * PUT /api/clans/:id/transfer-leadership
 * Transfiere el liderazgo a otro miembro del clan
 * Body: { userId: number }
 */
router.put("/:id/transfer-leadership", requireAuth, clanController.transferLeadership);

/**
 * PUT /api/clans/:id
 * Actualiza la información del clan (descripción y logo)
 * Solo el líder puede realizar esta acción
 * Body: { description?: string, logoUrl?: string }
 */
router.put("/:id", requireAuth, clanController.updateClan);

// ============================================
// SOLICITUDES DE INGRESO
// ============================================

/**
 * POST /api/clans/:slug/join-request
 * Crea una solicitud para unirse a un clan
 * Body: { message?: string }
 */
router.post("/:slug/join-request", requireAuth, validateJoinClanRequest, clanController.createJoinRequest);

/**
 * GET /api/clans/:id/join-requests
 * Obtiene las solicitudes de ingreso (líder/sublíder)
 */
router.get("/:id/join-requests", requireAuth, clanController.getClanJoinRequests);

/**
 * POST /api/clans/join-requests/:requestId/accept
 * Acepta una solicitud de ingreso (líder/sublíder)
 */
router.post("/join-requests/:requestId/accept", requireAuth, clanController.acceptJoinRequest);

/**
 * POST /api/clans/join-requests/:requestId/reject
 * Rechaza una solicitud de ingreso (líder/sublíder)
 */
router.post("/join-requests/:requestId/reject", requireAuth, clanController.rejectJoinRequest);

// ============================================
// GESTIÓN DE MIEMBROS (LÍDER/SUBLÍDER)
// ============================================

/**
 * POST /api/clans/:id/members
 * Añade un miembro al clan (líder/sublíder)
 * Body: { userId: number, role?: ClanRole }
 */
router.post("/:id/members", requireAuth, validateAddMember, clanController.addMember);

/**
 * DELETE /api/clans/:id/members/:userId
 * Expulsa un miembro del clan (líder)
 */
router.delete("/:id/members/:userId", requireAuth, clanController.removeMember);

/**
 * PUT /api/clans/:id/members/:userId/role
 * Cambia el rol de un miembro (líder)
 * Body: { role: ClanRole }
 */
router.put("/:id/members/:userId/role", requireAuth, validateUpdateMemberRole, clanController.updateMemberRole);

// ============================================
// MURO DEL CLAN
// ============================================

/**
 * POST /api/clans/:id/posts
 * Crea una publicación en el muro (miembros)
 * Body: { type: "TEXT" | "IMAGE" | "MIXED", content?: string, imageUrl?: string }
 */
router.post("/:id/posts", requireAuth, validateCreateClanPost, clanController.createPost);

/**
 * DELETE /api/clans/posts/:postId
 * Elimina una publicación del muro (autor o líder)
 */
router.delete("/posts/:postId", requireAuth, clanController.deletePost);

// ============================================
// RUTAS ADMIN
// ============================================

/**
 * GET /api/clans/admin/requests
 * Obtiene todas las solicitudes de clanes pendientes
 */
router.get("/admin/requests", requireAuth, requireAdmin, clanController.getClanRequests);

/**
 * POST /api/clans/admin/:id/approve
 * Aprueba una solicitud de clan
 */
router.post("/admin/:id/approve", requireAuth, requireAdmin, clanController.approveClan);

/**
 * POST /api/clans/admin/:id/reject
 * Rechaza una solicitud de clan
 */
router.post("/admin/:id/reject", requireAuth, requireAdmin, clanController.rejectClan);

/**
 * DELETE /api/clans/admin/:id
 * Elimina un clan
 */
router.delete("/admin/:id", requireAuth, requireAdmin, clanController.deleteClan);

export default router;
