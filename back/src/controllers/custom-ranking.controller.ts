/**
 * Controlador de Rankings Personalizados
 */

import { Request, Response, NextFunction } from "express";
import * as customRankingService from "../../database/src/services/custom-ranking.service";

/**
 * Crea un nuevo ranking personalizado (Admin)
 */
export async function createCustomRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const { name, description, isPublished } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        success: false,
        error: "El nombre del ranking es requerido",
      });
    }

    const ranking = await customRankingService.createCustomRanking({
      name: name.trim(),
      description: description?.trim(),
      isPublished: isPublished ?? false,
    });

    return res.status(201).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en createCustomRanking:", error);
    next(error);
  }
}

/**
 * Obtiene todos los rankings (Admin)
 */
export async function getAllCustomRankings(req: Request, res: Response, next: NextFunction) {
  try {
    const rankings = await customRankingService.getAllCustomRankings();

    return res.status(200).json({
      success: true,
      data: rankings,
    });
  } catch (error) {
    console.error("Error en getAllCustomRankings:", error);
    next(error);
  }
}

/**
 * Obtiene rankings publicados (Público)
 */
export async function getPublishedRankings(req: Request, res: Response, next: NextFunction) {
  try {
    const rankings = await customRankingService.getPublishedCustomRankings();

    return res.status(200).json({
      success: true,
      data: rankings,
    });
  } catch (error) {
    console.error("Error en getPublishedRankings:", error);
    next(error);
  }
}

/**
 * Obtiene un ranking por ID (Admin) o slug (Público)
 */
export async function getCustomRankingByIdOrSlug(req: Request, res: Response, next: NextFunction) {
  try {
    const { idOrSlug } = req.params;
    let ranking;

    // Intentar como ID primero
    if (!isNaN(Number(idOrSlug))) {
      ranking = await customRankingService.getCustomRankingById(Number(idOrSlug));
    } else {
      // Buscar por slug
      ranking = await customRankingService.getCustomRankingBySlug(idOrSlug);
    }

    if (!ranking) {
      return res.status(404).json({
        success: false,
        error: "Ranking no encontrado",
      });
    }

    // Si no es admin y no está publicado, no puede verlo
    if (!ranking.isPublished && req.user?.role !== "ADMIN") {
      return res.status(403).json({
        success: false,
        error: "No tienes permiso para ver este ranking",
      });
    }

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getCustomRankingByIdOrSlug:", error);
    next(error);
  }
}

/**
 * Actualiza un ranking (Admin)
 */
export async function updateCustomRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { name, description, isPublished } = req.body;

    const ranking = await customRankingService.updateCustomRanking(Number(id), {
      name: name?.trim(),
      description: description?.trim(),
      isPublished,
    });

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en updateCustomRanking:", error);
    next(error);
  }
}

/**
 * Elimina un ranking (Admin)
 */
export async function deleteCustomRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    await customRankingService.deleteCustomRanking(Number(id));

    return res.status(200).json({
      success: true,
      message: "Ranking eliminado correctamente",
    });
  } catch (error) {
    console.error("Error en deleteCustomRanking:", error);
    next(error);
  }
}

/**
 * Añade un participante al ranking (Admin)
 */
export async function addParticipant(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { userId, points } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "El ID del usuario es requerido",
      });
    }

    const participant = await customRankingService.addParticipantToRanking(Number(id), {
      userId,
      points: points ?? 0,
    });

    return res.status(201).json({
      success: true,
      data: participant,
    });
  } catch (error: any) {
    if (error.code === "P2002") {
      return res.status(400).json({
        success: false,
        error: "El usuario ya está en este ranking",
      });
    }
    console.error("Error en addParticipant:", error);
    next(error);
  }
}

/**
 * Actualiza puntos de un participante (Admin)
 */
export async function updateParticipantPoints(req: Request, res: Response, next: NextFunction) {
  try {
    const { id, userId } = req.params;
    const { points } = req.body;

    if (points === undefined || points === null) {
      return res.status(400).json({
        success: false,
        error: "Los puntos son requeridos",
      });
    }

    const participant = await customRankingService.updateParticipantPoints(
      Number(id),
      Number(userId),
      Number(points)
    );

    return res.status(200).json({
      success: true,
      data: participant,
    });
  } catch (error) {
    console.error("Error en updateParticipantPoints:", error);
    next(error);
  }
}

/**
 * Elimina un participante del ranking (Admin)
 */
export async function removeParticipant(req: Request, res: Response, next: NextFunction) {
  try {
    const { id, userId } = req.params;

    await customRankingService.removeParticipantFromRanking(Number(id), Number(userId));

    return res.status(200).json({
      success: true,
      message: "Participante eliminado del ranking",
    });
  } catch (error) {
    console.error("Error en removeParticipant:", error);
    next(error);
  }
}
