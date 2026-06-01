/**
 * Controlador de Clanes
 * 
 * Maneja las peticiones HTTP relacionadas con el sistema de clanes
 */

import { Request, Response, NextFunction } from "express";
import * as clanService from "../../database/src/services/clan.service";

// ============================================
// ENDPOINTS PÚBLICOS
// ============================================

/**
 * Obtiene todos los clanes aprobados
 * Ruta pública
 */
export async function getAllClans(req: Request, res: Response, next: NextFunction) {
  try {
    const clans = await clanService.getAllClans();

    return res.status(200).json({
      success: true,
      data: clans,
    });
  } catch (error) {
    console.error("Error en getAllClans:", error);
    next(error);
  }
}

/**
 * Obtiene el ranking de clanes
 * Ruta pública
 */
export async function getClanRanking(req: Request, res: Response, next: NextFunction) {
  try {
    const ranking = await clanService.getClanRanking();

    return res.status(200).json({
      success: true,
      data: ranking,
    });
  } catch (error) {
    console.error("Error en getClanRanking:", error);
    next(error);
  }
}

/**
 * Obtiene un clan por slug
 * Ruta pública
 */
export async function getClanBySlug(req: Request, res: Response, next: NextFunction) {
  try {
    const { slug } = req.params;
    const clan = await clanService.getClanBySlug(slug);

    if (!clan) {
      return res.status(404).json({
        success: false,
        error: "Clan no encontrado",
      });
    }

    return res.status(200).json({
      success: true,
      data: clan,
    });
  } catch (error) {
    console.error("Error en getClanBySlug:", error);
    next(error);
  }
}

/**
 * Obtiene estadísticas de un clan
 * Acepta tanto id numérico como slug.
 * Ruta pública
 */
export async function getClanStats(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const numericId = Number(id);

    let clanId: number;

    if (!isNaN(numericId)) {
      // Recibió un id numérico directamente
      clanId = numericId;
    } else {
      // Recibió un slug — resolver a id
      const clan = await clanService.getClanBySlug(id);
      if (!clan) {
        return res.status(404).json({ success: false, error: "Clan no encontrado" });
      }
      clanId = clan.id;
    }

    const stats = await clanService.getClanStats(clanId);

    return res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error en getClanStats:", error);
    next(error);
  }
}

/**
 * Obtiene publicaciones del muro de un clan
 * Ruta pública
 */
export async function getClanPosts(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const limit = req.query.limit ? Number(req.query.limit) : 50;

    const posts = await clanService.getClanPosts(Number(id), limit);

    return res.status(200).json({
      success: true,
      data: posts,
    });
  } catch (error) {
    console.error("Error en getClanPosts:", error);
    next(error);
  }
}

/**
 * Obtiene el historial de actividad de un clan
 * Ruta pública
 */
export async function getClanActivity(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const limit = req.query.limit ? Number(req.query.limit) : 50;

    const activity = await clanService.getClanActivityLogs(Number(id), limit);

    return res.status(200).json({
      success: true,
      data: activity,
    });
  } catch (error) {
    console.error("Error en getClanActivity:", error);
    next(error);
  }
}

// ============================================
// ENDPOINTS AUTENTICADOS
// ============================================

/**
 * Crea una solicitud de clan
 * Requiere autenticación
 */
export async function createClanRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { name, description, logoUrl } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        error: "El nombre del clan es requerido",
      });
    }

    const clan = await clanService.createClanRequest(userId, {
      name,
      description,
      logoUrl,
    });

    return res.status(201).json({
      success: true,
      data: clan,
      message: "Solicitud de clan creada. Espera la aprobación del administrador",
    });
  } catch (error: any) {
    console.error("Error en createClanRequest:", error);

    if (error.message === "Ya perteneces a un clan" || 
        error.message === "Ya existe un clan con ese nombre") {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Usuario abandona su clan
 * Requiere autenticación y validación de 2 meses
 */
export async function leaveClan(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    await clanService.leaveClan(userId);

    return res.status(200).json({
      success: true,
      message: "Has abandonado el clan",
    });
  } catch (error: any) {
    console.error("Error en leaveClan:", error);

    if (error.message.includes("esperar") || error.message.includes("líder")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Verifica si el usuario puede abandonar su clan
 * Requiere autenticación
 */
export async function canLeaveClan(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const canLeave = await clanService.canLeaveClan(userId);

    return res.status(200).json({
      success: true,
      data: { canLeave },
    });
  } catch (error) {
    console.error("Error en canLeaveClan:", error);
    next(error);
  }
}

/**
 * Verifica si el usuario autenticado ya pertenece a un clan.
 * Devuelve `{ hasClan: boolean }` para uso en el cliente.
 */
export async function getMyMembership(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const result = await clanService.getUserMembership(userId);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error en getMyMembership:", error);
    next(error);
  }
}

/**
 * Actualiza la información de un clan (descripción y logo)
 * Solo el líder puede realizar esta acción
 */
export async function updateClan(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { description, logoUrl } = req.body;

    const updatedClan = await clanService.updateClan(Number(id), userId, {
      description,
      logoUrl,
    });

    return res.status(200).json({
      success: true,
      data: updatedClan,
      message: "Clan actualizado correctamente",
    });
  } catch (error: any) {
    console.error("Error en updateClan:", error);

    if (error.message.includes("líder")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

// ============================================
// SOLICITUDES DE INGRESO
// ============================================

/**
 * Crea una solicitud para unirse a un clan
 * Requiere autenticación
 */
export async function createJoinRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { slug } = req.params;
    const { message } = req.body;

    // Obtener clan por slug
    const clan = await clanService.getClanBySlug(slug);
    if (!clan) {
      return res.status(404).json({
        success: false,
        error: "Clan no encontrado",
      });
    }

    const request = await clanService.createJoinRequest(userId, clan.id, message);

    return res.status(201).json({
      success: true,
      data: request,
      message: "Solicitud enviada. Espera la respuesta del líder del clan",
    });
  } catch (error: any) {
    console.error("Error en createJoinRequest:", error);

    if (error.message.includes("perteneces") || 
        error.message.includes("límite") ||
        error.message.includes("solicitud pendiente") ||
        error.message.includes("eres miembro")) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Obtiene las solicitudes de ingreso de un clan
 * Requiere ser líder o sublíder
 */
export async function getClanJoinRequests(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;

    const requests = await clanService.getClanJoinRequests(Number(id), userId);

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error: any) {
    console.error("Error en getClanJoinRequests:", error);

    if (error.message.includes("permisos")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Acepta una solicitud de ingreso
 * Requiere ser líder o sublíder
 */
export async function acceptJoinRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { requestId } = req.params;

    await clanService.acceptJoinRequest(Number(requestId), userId);

    return res.status(200).json({
      success: true,
      message: "Solicitud aceptada",
    });
  } catch (error: any) {
    console.error("Error en acceptJoinRequest:", error);

    if (error.message.includes("permisos") || 
        error.message.includes("límite") ||
        error.message.includes("pertenece")) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Rechaza una solicitud de ingreso
 * Requiere ser líder o sublíder
 */
export async function rejectJoinRequest(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { requestId } = req.params;

    await clanService.rejectJoinRequest(Number(requestId), userId);

    return res.status(200).json({
      success: true,
      message: "Solicitud rechazada",
    });
  } catch (error: any) {
    console.error("Error en rejectJoinRequest:", error);

    if (error.message.includes("permisos")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

// ============================================
// GESTIÓN DE MIEMBROS (LÍDER/SUBLÍDER)
// ============================================

/**
 * Añade un miembro al clan
 * Requiere ser líder o sublíder
 */
export async function addMember(req: Request, res: Response, next: NextFunction) {
  try {
    const leaderId = req.user!.id;
    const { id } = req.params;
    const { userId, role } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: "El ID del usuario es requerido",
      });
    }

    const member = await clanService.addMemberToClan(
      Number(id),
      Number(userId),
      leaderId,
      role
    );

    return res.status(201).json({
      success: true,
      data: member,
      message: "Miembro añadido correctamente",
    });
  } catch (error: any) {
    console.error("Error en addMember:", error);

    if (error.message.includes("permisos") || 
        error.message.includes("límite") ||
        error.message.includes("pertenece")) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Expulsa un miembro del clan
 * Requiere ser líder
 */
export async function removeMember(req: Request, res: Response, next: NextFunction) {
  try {
    const leaderId = req.user!.id;
    const { id, userId } = req.params;

    await clanService.removeMemberFromClan(Number(id), Number(userId), leaderId);

    return res.status(200).json({
      success: true,
      message: "Miembro expulsado",
    });
  } catch (error: any) {
    console.error("Error en removeMember:", error);

    if (error.message.includes("líder") || error.message.includes("permisos")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Cambia el rol de un miembro
 * Requiere ser líder
 */
export async function updateMemberRole(req: Request, res: Response, next: NextFunction) {
  try {
    const leaderId = req.user!.id;
    const { id, userId } = req.params;
    const { role } = req.body;

    if (!role) {
      return res.status(400).json({
        success: false,
        error: "El rol es requerido",
      });
    }

    const member = await clanService.updateMemberRole(
      Number(id),
      Number(userId),
      role,
      leaderId
    );

    return res.status(200).json({
      success: true,
      data: member,
      message: "Rol actualizado",
    });
  } catch (error: any) {
    console.error("Error en updateMemberRole:", error);

    if (error.message.includes("líder") || 
        error.message.includes("permisos") ||
        error.message.includes("existe")) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Transfiere el liderazgo del clan a otro miembro
 * Solo el líder actual puede hacerlo
 */
export async function transferLeadership(req: Request, res: Response, next: NextFunction) {
  try {
    const currentLeaderId = req.user!.id;
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: "El ID del nuevo líder es requerido" });
    }

    await clanService.transferLeadership(Number(id), currentLeaderId, Number(userId));

    return res.status(200).json({ success: true, message: "Liderazgo transferido correctamente" });
  } catch (error: any) {
    console.error("Error en transferLeadership:", error);
    if (error.message.includes("líder") || error.message.includes("miembro")) {
      return res.status(400).json({ success: false, error: error.message });
    }
    next(error);
  }
}

// ============================================
// MURO DEL CLAN
// ============================================

/**
 * Crea una publicación en el muro del clan
 * Requiere ser miembro del clan
 */
export async function createPost(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { id } = req.params;
    const { type, content, imageUrl } = req.body;

    if (!type) {
      return res.status(400).json({
        success: false,
        error: "El tipo de publicación es requerido",
      });
    }

    const post = await clanService.createClanPost(Number(id), userId, {
      type,
      content,
      imageUrl,
    });

    return res.status(201).json({
      success: true,
      data: post,
      message: "Publicación creada",
    });
  } catch (error: any) {
    console.error("Error en createPost:", error);

    if (error.message.includes("miembros")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Elimina una publicación del muro
 * Requiere ser el autor o el líder
 */
export async function deletePost(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = req.user!.id;
    const { postId } = req.params;

    await clanService.deleteClanPost(Number(postId), userId);

    return res.status(200).json({
      success: true,
      message: "Publicación eliminada",
    });
  } catch (error: any) {
    console.error("Error en deletePost:", error);

    if (error.message.includes("permisos")) {
      return res.status(403).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

// ============================================
// ENDPOINTS ADMIN
// ============================================

/**
 * Obtiene todas las solicitudes de clanes pendientes
 * Requiere ser admin
 */
export async function getClanRequests(req: Request, res: Response, next: NextFunction) {
  try {
    const requests = await clanService.getClanRequests();

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    console.error("Error en getClanRequests:", error);
    next(error);
  }
}

/**
 * Aprueba una solicitud de clan
 * Requiere ser admin
 */
export async function approveClan(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const clan = await clanService.approveClan(Number(id));

    return res.status(200).json({
      success: true,
      data: clan,
      message: "Clan aprobado",
    });
  } catch (error: any) {
    console.error("Error en approveClan:", error);

    if (error.message.includes("procesado") || error.message.includes("encontrado")) {
      return res.status(400).json({
        success: false,
        error: error.message,
      });
    }

    next(error);
  }
}

/**
 * Rechaza una solicitud de clan
 * Requiere ser admin
 */
export async function rejectClan(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await clanService.rejectClan(Number(id));

    return res.status(200).json({
      success: true,
      message: "Clan rechazado",
    });
  } catch (error) {
    console.error("Error en rejectClan:", error);
    next(error);
  }
}

/**
 * Elimina un clan
 * Requiere ser admin
 */
export async function deleteClan(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    await clanService.deleteClan(Number(id));

    return res.status(200).json({
      success: true,
      message: "Clan eliminado",
    });
  } catch (error) {
    console.error("Error en deleteClan:", error);
    next(error);
  }
}
