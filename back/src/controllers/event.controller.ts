import { Request, Response, NextFunction } from "express";
import { CreateEventDTO, UpdateEventDTO, JoinEventDTO, ManageRegistrationDTO } from "../dtos/event.dto";
import {
  createEvent,
  getAllEvents,
  getEventById,
  getEventBySlug,
  updateEvent,
  deleteEvent,
  requestEventJoin,
  getEventRegistrations,
  approveRegistration,
  rejectRegistration,
  getUserEventRegistration,
  addParticipantToEvent,
  removeParticipantFromEvent,
  finishEvent,
} from "../../database/src/services/event.service";
import { RegistrationStatus } from "@prisma/client";

/**
 * Crea un nuevo evento (solo admin)
 */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateEventDTO = req.body;

    const event = await createEvent({
      name: data.name,
      description: data.description,
      date: new Date(data.date),
      location: data.location,
      category: data.category,
      imageUrl: data.imageUrl,
      customRankingId: data.customRankingId, // Pasar customRankingId al crear
      contactUrl: data.contactUrl, // Pasar contactUrl al crear
    });

    res.status(201).json({
      success: true,
      data: event,
      message: "Evento creado exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene todos los eventos
 */
export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const includeCompleted = req.query.includeCompleted === "true";
    const events = await getAllEvents(includeCompleted);

    res.json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene un evento por ID
 */
export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: "ID inválido",
      });
    }

    const event = await getEventById(id);

    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Evento no encontrado",
      });
    }

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene un evento por slug
 */
export async function getBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params;

    const event = await getEventBySlug(slug);

    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Evento no encontrado",
      });
    }

    res.json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Actualiza un evento (solo admin)
 */
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const data: UpdateEventDTO = req.body;

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: "ID inválido",
      });
    }

    const updateData: any = { ...data };
    if (data.date) {
      updateData.date = new Date(data.date);
    }

    const event = await updateEvent(id, updateData);

    res.json({
      success: true,
      data: event,
      message: "Evento actualizado exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Elimina un evento (solo admin)
 */
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({
        success: false,
        error: "ID inválido",
      });
    }

    await deleteEvent(id);

    res.json({
      success: true,
      message: "Evento eliminado exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Solicita unirse a un evento (usuario autenticado)
 */
export async function joinEvent(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "No autenticado",
      });
    }

    const data: JoinEventDTO = req.body;

    // Verificar que el evento exista
    const event = await getEventById(data.eventId);
    if (!event) {
      return res.status(404).json({
        success: false,
        error: "Evento no encontrado",
      });
    }

    // Verificar que el evento esté próximo o en curso
    if (event.status === "COMPLETED") {
      return res.status(400).json({
        success: false,
        error: "No puedes unirte a un evento que ya finalizó",
      });
    }

    const registration = await requestEventJoin(req.user.id, data.eventId);

    res.status(201).json({
      success: true,
      data: registration,
      message: "Solicitud enviada. Espera la aprobación del administrador.",
    });
  } catch (error: any) {
    if (error.message === "Ya tienes una solicitud para este evento") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
}

/**
 * Obtiene solicitudes de un evento (solo admin)
 */
export async function getRegistrations(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = parseInt(req.params.eventId);
    const status = req.query.status as RegistrationStatus | undefined;

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        error: "ID de evento inválido",
      });
    }

    const registrations = await getEventRegistrations(eventId, status);

    res.json({
      success: true,
      data: registrations,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Gestiona una solicitud (aprobar/rechazar) (solo admin)
 */
export async function manageRegistration(req: Request, res: Response, next: NextFunction) {
  try {
    const data: ManageRegistrationDTO = req.body;

    let registration;
    if (data.action === "approve") {
      registration = await approveRegistration(data.registrationId);
    } else {
      registration = await rejectRegistration(data.registrationId);
    }

    res.json({
      success: true,
      data: registration,
      message: `Solicitud ${data.action === "approve" ? "aprobada" : "rechazada"} exitosamente`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene el estado de registro del usuario actual en un evento
 */
export async function getMyRegistration(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "No autenticado",
      });
    }

    const eventId = parseInt(req.params.eventId);

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        error: "ID de evento inválido",
      });
    }

    const registration = await getUserEventRegistration(req.user.id, eventId);

    res.json({
      success: true,
      data: registration || null,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Añade un participante manualmente a un evento (solo admin)
 */
export async function addParticipant(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = parseInt(req.params.eventId);
    const { userId } = req.body;

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        error: "ID de evento inválido",
      });
    }

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "userId es requerido",
      });
    }

    const registration = await addParticipantToEvent(eventId, parseInt(userId));

    res.status(201).json({
      success: true,
      data: registration,
      message: "Participante añadido exitosamente",
    });
  } catch (error: any) {
    if (error.message === "Evento no encontrado" || error.message === "El usuario ya está registrado en este evento") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
}

/**
 * Elimina un participante de un evento (solo admin)
 * Solo elimina del evento, NO del ranking de comunidad
 */
export async function removeParticipant(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = parseInt(req.params.eventId);
    const userId = parseInt(req.params.userId);

    if (isNaN(eventId) || isNaN(userId)) {
      return res.status(400).json({
        success: false,
        error: "ID de evento o usuario inválido",
      });
    }

    await removeParticipantFromEvent(eventId, userId);

    res.json({
      success: true,
      message: "Participante eliminado del evento exitosamente",
    });
  } catch (error: any) {
    if (error.message === "El usuario no está registrado en este evento") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
}

/**
 * Finaliza un evento (solo admin)
 * Marca el evento como COMPLETED y añade 2 puntos a cada participante aprobado
 */
export async function finish(req: Request, res: Response, next: NextFunction) {
  try {
    const eventId = parseInt(req.params.id);

    if (isNaN(eventId)) {
      return res.status(400).json({
        success: false,
        error: "ID de evento inválido",
      });
    }

    const event = await finishEvent(eventId);

    res.json({
      success: true,
      data: event,
      message: "Evento finalizado exitosamente. Se han añadido 2 puntos a cada participante.",
    });
  } catch (error: any) {
    if (error.message === "Evento no encontrado" || error.message === "El evento ya está finalizado") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }
    next(error);
  }
}
