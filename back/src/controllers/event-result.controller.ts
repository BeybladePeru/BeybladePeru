/**
 * Controlador de Resultados de Eventos
 */

import { Request, Response, NextFunction } from "express";
import * as eventResultService from "../../database/src/services/event-result.service";

/**
 * Obtiene los participantes de un evento con sus resultados
 */
export async function getEventParticipantsWithResults(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventId } = req.params;

    const participants = await eventResultService.getEventParticipantsWithResults(Number(eventId));

    return res.status(200).json({
      success: true,
      data: participants,
    });
  } catch (error) {
    console.error("Error en getEventParticipantsWithResults:", error);
    next(error);
  }
}

/**
 * Actualiza los puntos de un participante (Admin)
 */
export async function updateParticipantPoints(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventId, userId } = req.params;
    const { points } = req.body;

    if (points === undefined || points === null) {
      return res.status(400).json({
        success: false,
        error: "Los puntos son requeridos",
      });
    }

    // Actualizar puntos
    await eventResultService.updateEventResult(Number(eventId), Number(userId), Number(points));

    // Recalcular posiciones
    await eventResultService.recalculateEventPositions(Number(eventId));

    // Obtener participantes actualizados
    const participants = await eventResultService.getEventParticipantsWithResults(Number(eventId));

    return res.status(200).json({
      success: true,
      data: participants,
    });
  } catch (error) {
    console.error("Error en updateParticipantPoints:", error);
    next(error);
  }
}

/**
 * Actualiza puntos de múltiples participantes a la vez (Admin)
 */
export async function batchUpdateResults(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventId } = req.params;
    const { updates } = req.body;

    if (!Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        error: "Se requiere un array de actualizaciones",
      });
    }

    await eventResultService.batchUpdateEventResults(Number(eventId), updates);

    // Obtener participantes actualizados
    const participants = await eventResultService.getEventParticipantsWithResults(Number(eventId));

    return res.status(200).json({
      success: true,
      data: participants,
    });
  } catch (error) {
    console.error("Error en batchUpdateResults:", error);
    next(error);
  }
}

/**
 * Obtiene el ranking de un evento (Público)
 */
export async function getEventRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventId } = req.params;

    const ranking = await eventResultService.getEventRanking(Number(eventId));

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getEventRanking:", error);
    next(error);
  }
}

/**
 * Elimina el resultado de un participante (Admin)
 */
export async function deleteParticipantResult(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventId, userId } = req.params;

    await eventResultService.deleteEventResult(Number(eventId), Number(userId));

    // Obtener participantes actualizados
    const participants = await eventResultService.getEventParticipantsWithResults(Number(eventId));

    return res.status(200).json({
      success: true,
      data: participants,
    });
  } catch (error) {
    console.error("Error en deleteParticipantResult:", error);
    next(error);
  }
}
