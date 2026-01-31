/**
 * Servicio de API para noticias
 * 
 * Maneja todas las peticiones HTTP relacionadas con noticias/carrusel.
 * Sigue el mismo patrón que otros servicios del proyecto.
 */

import api from "./api";

/**
 * Tipo de datos de una noticia
 */
export interface News {
  id: number;
  title?: string;
  slug: string;
  content?: string;
  coverUrl?: string;
  authorId?: number;
  published: boolean;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: number;
    nickname: string;
    email: string;
  };
}

/**
 * Datos para crear una noticia
 */
export interface CreateNewsData {
  title?: string;
  content?: string;
  coverUrl: string; // URL de Cloudinary después de subir
}

/**
 * Datos para actualizar una noticia
 */
export interface UpdateNewsData {
  title?: string;
  content?: string;
  coverUrl?: string;
  published?: boolean;
}

/**
 * Obtiene todas las noticias publicadas
 * Para el carrusel en homepage
 * 
 * @param limit - Número máximo de noticias (default: 10)
 * @returns Array de noticias publicadas
 */
export async function getPublishedNews(limit: number = 10): Promise<News[]> {
  const response = await api.get(`/api/news?limit=${limit}`);
  return response.data.data;
}

/**
 * Obtiene todas las noticias (incluye no publicadas)
 * Solo para admin
 * 
 * @returns Array de todas las noticias
 */
export async function getAllNews(): Promise<News[]> {
  const response = await api.get("/api/news/admin/all");
  return response.data.data;
}

/**
 * Obtiene una noticia por ID
 * 
 * @param id - ID de la noticia
 * @returns Noticia encontrada
 */
export async function getNewsById(id: number): Promise<News> {
  const response = await api.get(`/api/news/${id}`);
  return response.data.data;
}

/**
 * Crea una nueva noticia (solo admin)
 * 
 * @param data - Datos de la noticia
 * @returns Noticia creada
 */
export async function createNews(data: CreateNewsData): Promise<News> {
  const response = await api.post("/api/news", data);
  return response.data.data;
}

/**
 * Actualiza una noticia existente (solo admin)
 * 
 * @param id - ID de la noticia
 * @param data - Datos a actualizar
 * @returns Noticia actualizada
 */
export async function updateNews(id: number, data: UpdateNewsData): Promise<News> {
  const response = await api.put(`/api/news/${id}`, data);
  return response.data.data;
}

/**
 * Elimina una noticia (solo admin)
 * 
 * @param id - ID de la noticia
 */
export async function deleteNews(id: number): Promise<void> {
  await api.delete(`/api/news/${id}`);
}

/**
 * Reordena las noticias según un array de IDs (solo admin)
 * El primer ID en el array será el que se muestre primero
 * 
 * @param orderedIds - Array de IDs en el orden deseado
 */
export async function reorderNews(orderedIds: number[]): Promise<void> {
  await api.post("/api/news/reorder", { orderedIds });
}
