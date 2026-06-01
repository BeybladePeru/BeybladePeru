/**
 * Controlador de Rankings
 */

import { Request, Response, NextFunction } from "express";
import * as rankingService from "../../database/src/services/ranking.service";
import { EventCategory } from "@prisma/client";

const VALID_CATEGORIES = Object.values(EventCategory);

/**
 * Obtiene el ranking global
 */
export async function getGlobalRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 100;

    const ranking = await rankingService.getGlobalRanking(limit);

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getGlobalRanking:", error);
    next(error);
  }
}

/**
 * Obtiene el ranking por categoría
 */
export async function getRankingByCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const { category } = req.params;
    const limit = req.query.limit ? Number(req.query.limit) : 100;

    if (!VALID_CATEGORIES.includes(category as EventCategory)) {
      return res.status(400).json({
        success: false,
        error: `Categoría inválida. Valores permitidos: ${VALID_CATEGORIES.join(", ")}`,
      });
    }

    const ranking = await rankingService.getRankingByCategory(category as EventCategory, limit);

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getRankingByCategory:", error);
    next(error);
  }
}

/**
 * Obtiene la posición de un usuario en el ranking global
 */
export async function getUserPosition(req: Request, res: Response, next: NextFunction) {
  try {
    const { userId } = req.params;

    const position = await rankingService.getUserGlobalPosition(Number(userId));

    return res.status(200).json({
      success: true,
      data: {
        position,
      },
    });
  } catch (error) {
    console.error("Error en getUserPosition:", error);
    next(error);
  }
}

/**
 * Obtiene el ranking de clanes ordenado por puntos acumulados
 */
export async function getClanRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = req.query.limit ? Number(req.query.limit) : 50;

    const ranking = await rankingService.getClanRanking(limit);

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getClanRanking:", error);
    next(error);
  }
}
