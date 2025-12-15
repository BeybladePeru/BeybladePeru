/**
 * Controlador de Resultados de Eventos
 * 
 * Responsabilidades:
 * - Gestionar los puntos y posiciones de participantes en eventos
 * - Coordinar el recálculo automático de posiciones
 * - Manejar actualizaciones individuales y en lote
 * - Proporcionar rankings públicos de eventos
 * 
 * Reglas de negocio:
 * - Solo participantes APPROVED pueden tener resultados
 * - Las posiciones se recalculan automáticamente tras cada modificación
 * - Los puntos pueden ser positivos o cero (no negativos)
 * - El recálculo usa estrategia de 2 fases para evitar conflictos de constraint
 */

import { Request, Response, NextFunction } from "express";
import * as eventResultService from "../../database/src/services/event-result.service";

/**
 * GET /api/event-results/:eventId/participants
 * 
 * Obtiene los participantes aprobados de un evento con sus resultados actuales
 * Incluye participantes sin resultados (puntos = 0, position = null)
 * 
 * Respuesta ordenada por:
 * 1. Posición (ASC, nulls al final)
 * 2. Puntos (DESC)
 * 
 * Uso: Admin para gestionar resultados del evento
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
 * PUT /api/event-results/:eventId/participants/:userId
 * 
 * Actualiza los puntos de un participante específico (requiere rol ADMIN)
 * 
 * Proceso:
 * 1. Actualiza/crea el resultado del participante con los nuevos puntos
 * 2. Recalcula automáticamente todas las posiciones del evento
 * 3. Devuelve la lista actualizada de participantes
 * 
 * Body: { points: number }
 * 
 * Efecto secundario: Todas las posiciones del evento se recalculan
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

    // Actualizar o crear resultado del participante
    await eventResultService.updateEventResult(Number(eventId), Number(userId), Number(points));

    // Recalcular todas las posiciones del evento (estrategia de 2 fases)
    await eventResultService.recalculateEventPositions(Number(eventId));

    // Obtener la lista actualizada con las nuevas posiciones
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
 * POST /api/event-results/:eventId/batch-update
 * 
 * Actualiza puntos de múltiples participantes en una sola operación (requiere ADMIN)
 * Optimizado para ediciones masivas desde la UI
 * 
 * Body: {
 *   updates: Array<{ userId: number, points: number }>
 * }
 * 
 * Ventaja: El recálculo de posiciones se ejecuta una sola vez al final,
 * en lugar de recalcular después de cada participante individual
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

    // Actualizar todos los resultados y recalcular posiciones una vez
    await eventResultService.batchUpdateEventResults(Number(eventId), updates);

    // Obtener participantes con posiciones recalculadas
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
 * GET /api/event-results/:eventId/ranking
 * 
 * Obtiene el ranking público de un evento finalizado
 * Solo devuelve participantes con resultados asignados
 * Ordenado por posición ascendente
 * 
 * Uso: Mostrar tabla de clasificación pública del evento
 * Acceso: Público (no requiere autenticación)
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
 * DELETE /api/event-results/:eventId/participants/:userId
 * 
 * Elimina el resultado de un participante del evento (requiere ADMIN)
 * 
 * Proceso:
 * 1. Busca y elimina el registro de EventResult
 * 2. Recalcula automáticamente las posiciones restantes
 * 3. Devuelve la lista actualizada
 * 
 * Uso: Corrección de errores o descalificaciones
 * Nota: No elimina la inscripción del participante, solo su resultado
 */
export async function deleteParticipantResult(req: Request, res: Response, next: NextFunction) {
  try {
    const { eventId, userId } = req.params;

    // Eliminar resultado y recalcular posiciones automáticamente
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
