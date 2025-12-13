/**
 * Servicios de API para gestión de usuario
 */

import api from "./api";

/**
 * Actualizar avatar del usuario
 */
export async function updateAvatar(avatarBase64: string) {
  const response = await api.put("/api/user/avatar", {
    avatarBase64,
  });
  return response.data;
}

/**
 * Eliminar avatar del usuario
 */
export async function deleteAvatar() {
  const response = await api.delete("/api/user/avatar");
  return response.data;
}
