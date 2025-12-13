/**
 * Servicios de API para gestión de usuario
 */

import api from "./api";

/**
 * Actualizar avatar del usuario
 */
export async function updateAvatar(
  avatarBase64: string,
  onUploadProgress?: (percent: number) => void
) {
  const response = await api.put(
    "/api/user/avatar",
    { avatarBase64 },
    {
      onUploadProgress: (progressEvent: any) => {
        try {
          const loaded = progressEvent.loaded;
          const total = progressEvent.total || loaded;
          const percent = Math.round((loaded * 100) / total);
          if (onUploadProgress) onUploadProgress(percent);
        } catch (e) {
          // ignore
        }
      },
    }
  );
  return response.data;
}

/**
 * Eliminar avatar del usuario
 */
export async function deleteAvatar() {
  const response = await api.delete("/api/user/avatar");
  return response.data;
}
