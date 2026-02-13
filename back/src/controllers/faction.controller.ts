/**
 * Controlador de Facciones
 * 
 * Maneja las peticiones HTTP relacionadas con el sistema de facciones
 */

import { Request, Response, NextFunction } from "express";
import * as factionService from "../../database/src/services/faction.service";

/**
 * Obtiene todas las facciones con su información y ranking
 * Ruta pública
 */
export async function getAllFactions(req: Request, res: Response, next: NextFunction) {
  try {
    const factions = await factionService.getAllFactions();

    return res.status(200).json({
      success: true,
      data: factions,
    });
  } catch (error) {
    console.error("Error en getAllFactions:", error);
    next(error);
  }
}

/**
 * Obtiene el ranking de facciones ordenado por puntos
 * Ruta pública
 */
export async function getFactionRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const ranking = await factionService.getFactionRanking();

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getFactionRanking:", error);
    next(error);
  }
}

/**
 * Usuario se une a una facción
 * Requiere autenticación
 */
export async function joinFaction(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { factionType } = req.body;

    if (!factionType) {
      return res.status(400).json({
        success: false,
        error: "El tipo de facción es requerido",
      });
    }

    const faction = await factionService.joinFaction(userId, factionType);

    return res.status(200).json({
      success: true,
      data: faction,
      message: `Te has unido a ${faction.name}`,
    });
  } catch (error: any) {
    console.error("Error en joinFaction:", error);
    
    if (error.message === "Ya perteneces a una facción") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Usuario cambia de facción
 * Requiere autenticación y validación de 1 año
 */
export async function changeFaction(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { factionType } = req.body;

    if (!factionType) {
      return res.status(400).json({
        success: false,
        error: "El tipo de facción es requerido",
      });
    }

    const faction = await factionService.changeFaction(userId, factionType);

    return res.status(200).json({
      success: true,
      data: faction,
      message: `Has cambiado a ${faction.name}`,
    });
  } catch (error: any) {
    console.error("Error en changeFaction:", error);
    
    if (error.message.includes("No puedes cambiar de facción")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Verifica si un usuario puede cambiar de facción
 * Requiere autenticación
 */
export async function canChangeFaction(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const canChange = await factionService.canChangeFaction(userId);

    return res.status(200).json({
      success: true,
      data: { canChange },
    });
  } catch (error) {
    console.error("Error en canChangeFaction:", error);
    next(error);
  }
}

/**
 * Obtiene la facción del usuario actual
 * Requiere autenticación
 */
export async function getMyFaction(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const userFaction = await factionService.getUserFaction(userId);

    return res.status(200).json({
      success: true,
      data: userFaction,
    });
  } catch (error) {
    console.error("Error en getMyFaction:", error);
    next(error);
  }
}

/**
 * Obtiene el historial de actividad de una facción
 * Ruta pública
 */
export async function getFactionActivity(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const limit = req.query.limit ? Number(req.query.limit) : 50;

    const activity = await factionService.getFactionActivityLogs(Number(id), limit);

    return res.status(200).json({
      success: true,
      data: activity,
    });
  } catch (error) {
    console.error("Error en getFactionActivity:", error);
    next(error);
  }
}

/**
 * Obtiene estadísticas detalladas de una facción
 * Ruta pública
 */
export async function getFactionStats(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const stats = await factionService.getFactionStats(Number(id));

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error en getFactionStats:", error);
    next(error);
  }
}

/**
 * Resetea la temporada de facciones (Admin)
 * Pone todos los puntos a 0 y resetea la fecha de temporada
 */
export async function resetSeason(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await factionService.resetSeasonPoints();

    return res.status(200).json({
      success: true,
      data: result,
      message: "Temporada reiniciada correctamente",
    });
  } catch (error) {
    console.error("Error en resetSeason:", error);
    next(error);
  }
}
