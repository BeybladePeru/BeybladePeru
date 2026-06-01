/**
 * Controlador para subida de archivos
 */

import { Request, Response, NextFunction } from "express";
import { uploadImage } from "../utils/cloudinary.util";

/**
 * Sube una imagen de publicación de clan a Cloudinary
 * Disponible para usuarios autenticados (miembros del clan)
 */
export async function uploadClanPostImage(req: Request, res: Response, next: NextFunction) {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        error: "No se proporcionó ninguna imagen",
      });
    }

    if (!image.startsWith("data:image/")) {
      return res.status(400).json({
        success: false,
        error: "Formato de imagen inválido",
      });
    }

    const imageUrl = await uploadImage(image, "clan-posts");

    return res.status(200).json({
      success: true,
      data: { imageUrl },
    });
  } catch (error) {
    console.error("Error en uploadClanPostImage:", error);
    return res.status(500).json({
      success: false,
      error: "Error al subir la imagen",
    });
  }
}

/**
 * Sube una imagen de evento a Cloudinary
 */
export async function uploadEventImage(req: Request, res: Response, next: NextFunction) {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        error: "No se proporcionó ninguna imagen",
      });
    }

    // Validar que sea base64
    if (!image.startsWith("data:image/")) {
      return res.status(400).json({
        success: false,
        error: "Formato de imagen inválido",
      });
    }

    // Subir a Cloudinary con carpeta de eventos
    const imageUrl = await uploadImage(image, "events");

    return res.status(200).json({
      success: true,
      data: {
        imageUrl,
      },
    });
  } catch (error) {
    console.error("Error en uploadEventImage:", error);
    return res.status(500).json({
      success: false,
      error: "Error al subir la imagen",
    });
  }
}

/**
 * Sube un logo de clan a Cloudinary
 * Disponible para usuarios autenticados (no solo admins)
 */
export async function uploadClanLogo(req: Request, res: Response, next: NextFunction) {
  try {
    const { image } = req.body;

    if (!image) {
      return res.status(400).json({
        success: false,
        error: "No se proporcionó ninguna imagen",
      });
    }

    // Validar que sea base64
    if (!image.startsWith("data:image/")) {
      return res.status(400).json({
        success: false,
        error: "Formato de imagen inválido",
      });
    }

    // Subir a Cloudinary con carpeta de clanes
    const imageUrl = await uploadImage(image, "clans");

    return res.status(200).json({
      success: true,
      data: {
        imageUrl,
      },
    });
  } catch (error) {
    console.error("Error en uploadClanLogo:", error);
    return res.status(500).json({
      success: false,
      error: "Error al subir la imagen",
    });
  }
}
