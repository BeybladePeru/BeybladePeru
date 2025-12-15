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

    res.json(users.map(u => ({
      id: u.id,
      nickname: u.nickname,
      profileImage: u.avatarUrl,
    })));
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
