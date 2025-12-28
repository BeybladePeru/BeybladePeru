import { Router } from "express";
import {
  create,
  getAll,
  getById,
  getBySlug,
  update,
  remove,
  joinEvent,
  getRegistrations,
  manageRegistration,
  getMyRegistration,
  addParticipant,
  removeParticipant,
  finish,
} from "../controllers/event.controller";
import {
  validateCreateEvent,
  validateUpdateEvent,
  validateJoinEvent,
  validateManageRegistration,
} from "../validators/event.validator";
import { requireAuth, requireAdmin } from "../middlewares/auth.middleware";

const router = Router();

// Rutas públicas
router.get("/", getAll); // Obtener todos los eventos
router.get("/slug/:slug", getBySlug); // Obtener evento por slug (debe ir antes de /:id)
router.get("/:id", getById); // Obtener evento por ID

// Rutas protegidas (usuario autenticado)
router.post("/join", requireAuth, validateJoinEvent, joinEvent); // Solicitar unirse
router.get("/:eventId/my-registration", requireAuth, getMyRegistration); // Ver mi registro

// Rutas de admin
router.post("/", requireAuth, requireAdmin, validateCreateEvent, create); // Crear evento
router.put("/:id", requireAuth, requireAdmin, validateUpdateEvent, update); // Actualizar evento
router.delete("/:id", requireAuth, requireAdmin, remove); // Eliminar evento
router.get("/:eventId/registrations", requireAuth, requireAdmin, getRegistrations); // Ver solicitudes
router.post("/registrations/manage", requireAuth, requireAdmin, validateManageRegistration, manageRegistration); // Aprobar/rechazar
router.post("/:eventId/participants", requireAuth, requireAdmin, addParticipant); // Añadir participante manualmente
router.delete("/:eventId/participants/:userId", requireAuth, requireAdmin, removeParticipant); // Eliminar participante del evento
router.post("/:id/finish", requireAuth, requireAdmin, finish); // Finalizar evento

export default router;
