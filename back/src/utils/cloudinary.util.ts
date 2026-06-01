/**
 * Utilidades para subir archivos a Cloudinary
 */

import { v2 as cloudinary } from "cloudinary";

// Configurar Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Sube una imagen a Cloudinary desde base64
 */
export async function uploadImage(
  base64Image: string,
  folder: string = "avatars"
): Promise<string> {
  try {
    // Configurar transformaciones según el tipo de imagen
    let transformation: any[];
    
    if (folder === "events") {
      // Para eventos: mantener imagen completa sin recortar
      transformation = [
        { width: 1920, crop: "limit" }, // Máximo 1920px de ancho, mantiene proporción
        { quality: "auto:good", fetch_format: "auto" }
      ];
    } else if (folder === "clan-posts") {
      // Para publicaciones de clan: imagen completa sin recortar, máximo 1920px
      transformation = [
        { width: 1920, crop: "limit" },
        { quality: "auto:good", fetch_format: "auto" }
      ];
    } else if (folder === "clans") {
      // Para logos de clan: cuadrada sin crop facial forzado
      transformation = [
        { width: 500, height: 500, crop: "fit" },
        { quality: "auto", fetch_format: "auto" }
      ];
    } else {
      // Para avatares: cuadrada, enfocada en rostro
      transformation = [
        { width: 500, height: 500, crop: "fill", gravity: "face" },
        { quality: "auto", fetch_format: "auto" }
      ];
    }

    const uploadResponse = await cloudinary.uploader.upload(base64Image, {
      folder: `beyblade-peru/${folder}`,
      resource_type: "image",
      transformation
    });

    return uploadResponse.secure_url;
  } catch (error) {
    console.error("Error al subir imagen a Cloudinary:", error);
    throw new Error("Error al subir la imagen");
  }
}

/**
 * Elimina una imagen de Cloudinary usando su URL
 */
export async function deleteImage(imageUrl: string): Promise<boolean> {
  try {
    // Extraer el public_id de la URL
    const urlParts = imageUrl.split("/");
    const filename = urlParts[urlParts.length - 1];
    const publicId = `beyblade-peru/avatars/${filename.split(".")[0]}`;

    await cloudinary.uploader.destroy(publicId);
    return true;
  } catch (error) {
    console.error("Error al eliminar imagen de Cloudinary:", error);
    return false;
  }
}

/**
 * Valida que la imagen sea válida (base64)
 */
export function isValidBase64Image(base64String: string): boolean {
  const base64Regex = /^data:image\/(png|jpg|jpeg|gif|webp);base64,/;
  return base64Regex.test(base64String);
}

export default cloudinary;
