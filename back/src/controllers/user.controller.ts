import { Request, Response, NextFunction } from "express";
import { prisma } from "../../database/src/lib/prisma";
import { uploadImage, deleteImage, isValidBase64Image } from "../utils/cloudinary.util";

interface UpdateAvatarDTO {
  avatarBase64: string;
}

/**
 * Buscar usuarios por nickname
 */
export async function searchUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { query } = req.query;

    if (!query || typeof query !== "string" || query.length < 2) {
      return res.status(400).json({
        success: false,
        error: "Query debe tener al menos 2 caracteres",
      });
    }

    const users = await prisma.user.findMany({
      where: {
        nickname: {
          contains: query,
        },
      },
      select: {
        id: true,
        nickname: true,
        avatarUrl: true,
      },
      take: 10,
    });

    return res.json({
      success: true,
      data: users.map(u => ({
        id: u.id,
        nickname: u.nickname,
        profileImage: u.avatarUrl,
      })),
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Actualizar avatar del usuario
 */
export async function updateAvatar(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "No autenticado",
      });
    }

    const { avatarBase64 }: UpdateAvatarDTO = req.body;

    // Validar que se envió una imagen
    if (!avatarBase64) {
      return res.status(400).json({
        success: false,
        error: "Imagen requerida",
      });
    }

    // Validar formato base64
    if (!isValidBase64Image(avatarBase64)) {
      return res.status(400).json({
        success: false,
        error: "Formato de imagen inválido. Debe ser base64",
      });
    }

    // Obtener el usuario actual
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { avatarUrl: true },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    // Eliminar avatar anterior de Cloudinary si existe
    if (user.avatarUrl) {
      await deleteImage(user.avatarUrl);
    }

    // Subir nueva imagen a Cloudinary
    const avatarUrl = await uploadImage(avatarBase64, "avatars");

    // Actualizar en base de datos
    const updatedUser = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl },
      select: {
        id: true,
        bleyderId: true,
        email: true,
        nickname: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    res.json({
      success: true,
      data: {
        avatarUrl: updatedUser.avatarUrl,
        user: updatedUser,
      },
      message: "Avatar actualizado correctamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Eliminar avatar del usuario
 */
export async function deleteAvatar(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: "No autenticado",
      });
    }

    // Obtener el usuario actual
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { avatarUrl: true },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    // Eliminar de Cloudinary si existe
    if (user.avatarUrl) {
      await deleteImage(user.avatarUrl);
    }

    // Actualizar en base de datos (poner null)
    await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl: null },
    });

    res.json({
      success: true,
      message: "Avatar eliminado correctamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtener estadísticas de usuarios (Admin)
 */
export async function getUserStats(req: Request, res: Response, next: NextFunction) {
  try {
    const [totalUsers, totalAdmins, newUsers] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: "ADMIN" } }),
      prisma.user.count({
        where: {
          createdAt: {
            gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Últimos 7 días
          },
        },
      }),
    ]);

    return res.json({
      success: true,
      data: {
        totalUsers,
        totalAdmins,
        newUsers,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtener lista de usuarios con paginación y búsqueda (Admin)
 */
export async function getAllUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { search = "", page = "1", limit = "20" } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = search
      ? {
          OR: [
            { nickname: { contains: String(search) } },
            { email: { contains: String(search) } },
            { bleyderId: { contains: String(search) } },
          ],
        }
      : {};

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          email: true,
          avatarUrl: true,
          bonusPoints: true,
          createdAt: true,
          eventResults: {
            select: {
              points: true,
              event: {
                select: {
                  customRankingId: true,
                },
              },
            },
          },
          rankingParticipants: {
            where: {
              customRanking: {
                isPublished: true,
              },
            },
            select: {
              points: true,
          manualPoints: true,
        },
      },
    },
    skip,
    take: Number(limit),
    orderBy: { createdAt: "desc" },
  }),
  prisma.user.count({ where }),
]);

// Calcular puntos totales para cada usuario
const usersWithPoints = users.map(user => {
  // Solo eventos SIN comunidad (eventos normales)
  const eventPoints = user.eventResults.reduce((sum: number, result) => {
    return sum + (result.event.customRankingId === null ? result.points : 0);
  }, 0);
  
  // Puntos de comunidades = puntos automáticos de eventos + puntos manuales
  const customRankingPoints = user.rankingParticipants.reduce((sum: number, rp) => {
    return sum + rp.points + rp.manualPoints;
  }, 0);
  
  const bonusPoints = user.bonusPoints;
  const totalPoints = eventPoints + customRankingPoints + bonusPoints;

  return {
    ...user,
    eventPoints,
    customRankingPoints,
    bonusPoints,
    points: totalPoints,
    eventResults: undefined,
    rankingParticipants: undefined,
  };
});

    return res.json({
      success: true,
      data: {
        users: usersWithPoints,
        pagination: {
          page: Number(page),
          limit: Number(limit),
          total,
          totalPages: Math.ceil(total / Number(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Eliminar usuario (Admin)
 */
export async function deleteUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;

    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: Number(id) },
      select: { avatarUrl: true, email: true },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: "Usuario no encontrado",
      });
    }

    // No permitir eliminar el propio usuario
    if (req.user?.id === Number(id)) {
      return res.status(400).json({
        success: false,
        error: "No puedes eliminar tu propia cuenta",
      });
    }

    // Eliminar avatar de Cloudinary si existe
    if (user.avatarUrl) {
      await deleteImage(user.avatarUrl);
    }

    // Eliminar usuario
    await prisma.user.delete({
      where: { id: Number(id) },
    });

    return res.json({
      success: true,
      message: `Usuario ${user.email} eliminado correctamente`,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Actualizar puntos de usuario (Admin)
 */
export async function updateUserPoints(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    const { bonusPoints } = req.body;

    if (typeof bonusPoints !== "number") {
      return res.status(400).json({
        success: false,
        error: "Los puntos bonus deben ser un número",
      });
    }

    // Actualizar puntos bonus del usuario
    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: { bonusPoints },
      select: {
        id: true,
        nickname: true,
        bonusPoints: true,
        eventResults: {
          select: {
            points: true,
            event: {
              select: {
                customRankingId: true,
              },
            },
          },
        },
        rankingParticipants: {
          where: {
            customRanking: {
              isPublished: true,
            },
          },
          select: {
            points: true,
          manualPoints: true,
        },
      },
    },
  });

  // Solo sumar eventos SIN comunidad asociada
  const eventPoints = updatedUser.eventResults.reduce((sum: number, result) => {
    return sum + (result.event.customRankingId === null ? result.points : 0);
  }, 0);
  
  // Puntos de comunidades = automáticos + manuales
  const customRankingPoints = updatedUser.rankingParticipants.reduce((sum: number, rp) => {
    return sum + rp.points + rp.manualPoints;
  }, 0);
  
  const totalPoints = eventPoints + customRankingPoints + updatedUser.bonusPoints;

  return res.json({
    success: true,
    data: {
      id: updatedUser.id,
      nickname: updatedUser.nickname,
      eventPoints,
      customRankingPoints,
      bonusPoints: updatedUser.bonusPoints,
      totalPoints,
    },
    message: "Puntos bonus actualizados correctamente",
  });
} catch (error) {
    next(error);
  }
}

/**
 * Actualizar perfil del usuario autenticado
 */
export async function updateProfile(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: "No autenticado" });
    }

    const { nickname, firstName, lastName, email } = req.body;

    // Validaciones básicas (ya debería validarse con middleware zod)
    if (!nickname || !firstName || !lastName || !email) {
      return res.status(400).json({ success: false, error: "Campos incompletos" });
    }

    // Verificar unicidad de email y nickname
    const existingByEmail = await prisma.user.findUnique({ where: { email } });
    if (existingByEmail && existingByEmail.id !== req.user.id) {
      return res.status(400).json({ success: false, error: "El email ya está en uso" });
    }

    const existingByNickname = await prisma.user.findFirst({ where: { nickname } });
    if (existingByNickname && existingByNickname.id !== req.user.id) {
      return res.status(400).json({ success: false, error: "El nickname ya está en uso" });
    }

    // Actualizar usuario
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        nickname,
        firstName,
        lastName,
        email,
        // Marcar email como verificado según petición del producto
        emailVerified: true,
      },
      select: {
        id: true,
        bleyderId: true,
        email: true,
        nickname: true,
        firstName: true,
        lastName: true,
        role: true,
        emailVerified: true,
        avatarUrl: true,
        createdAt: true,
      },
    });

    return res.json({ success: true, data: updated, message: "Perfil actualizado correctamente" });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtener usuarios por facción
 */
export async function getUsersByFaction(req: Request, res: Response, next: NextFunction) {
  try {
    const factionId = Number(req.params.factionId);

    if (!factionId || isNaN(factionId)) {
      return res.status(400).json({ success: false, error: "ID de facción inválido" });
    }

    const users = await prisma.user.findMany({
      where: { factionId },
      select: {
        id: true,
        bleyderId: true,
        nickname: true,
        email: true,
        avatarUrl: true,
        bonusPoints: true,
        createdAt: true,
        eventResults: {
          select: {
            points: true,
            event: {
              select: {
                customRankingId: true,
              },
            },
          },
        },
        rankingParticipants: {
          where: {
            customRanking: {
              isPublished: true,
            },
          },
          select: {
            points: true,
            manualPoints: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // Calcular puntos totales para cada usuario
    const usersWithPoints = users.map(user => {
      // Solo eventos SIN comunidad (eventos normales)
      const eventPoints = user.eventResults.reduce((sum: number, result) => {
        return sum + (result.event.customRankingId === null ? result.points : 0);
      }, 0);
      
      // Puntos de comunidades = puntos automáticos de eventos + puntos manuales
      const customRankingPoints = user.rankingParticipants.reduce((sum: number, rp) => {
        return sum + rp.points + rp.manualPoints;
      }, 0);
      
      const bonusPoints = user.bonusPoints;
      const totalPoints = eventPoints + customRankingPoints + bonusPoints;

      return {
        id: user.id,
        bleyderId: user.bleyderId,
        nickname: user.nickname,
        email: user.email,
        avatarUrl: user.avatarUrl,
        points: totalPoints,
        eventPoints,
        customRankingPoints,
        bonusPoints,
        createdAt: user.createdAt,
      };
    });

    return res.json({ success: true, data: usersWithPoints });
  } catch (error) {
    next(error);
  }
}

/**
 * Remover usuario de facción (setear factionId a null)
 */
export async function removeFromFaction(req: Request, res: Response, next: NextFunction) {
  try {
    const userId = Number(req.params.userId);

    if (!userId || isNaN(userId)) {
      return res.status(400).json({ success: false, error: "ID de usuario inválido" });
    }

    // Verificar que el usuario existe
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, factionId: true },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: "Usuario no encontrado" });
    }

    if (!user.factionId) {
      return res.status(400).json({ success: false, error: "El usuario no pertenece a ninguna facción" });
    }

    // Setear factionId a null
    await prisma.user.update({
      where: { id: userId },
      data: { factionId: null },
    });

    return res.json({ 
      success: true, 
      message: "Usuario removido de la facción correctamente" 
    });
  } catch (error) {
    next(error);
  }
}
