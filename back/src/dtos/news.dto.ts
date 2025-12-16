/**
 * DTOs para News
 * Data Transfer Objects para requests y responses de noticias
 * 
 * Principio: Separación de capas - DTOs para validación de entrada/salida
 */

/**
 * DTO para crear una noticia
 * Solo requiere la imagen, title y content son opcionales
 */
export interface CreateNewsDTO {
  title?: string;
  content?: string;
  coverUrl: string; // Requerido: URL de Cloudinary
}

/**
 * DTO para actualizar una noticia
 * Todos los campos opcionales
 */
export interface UpdateNewsDTO {
  title?: string;
  content?: string;
  coverUrl?: string;
  published?: boolean;
}

/**
 * DTO de respuesta de noticia
 * Lo que se devuelve al cliente
 */
export interface NewsResponseDTO {
  id: number;
  title?: string;
  slug: string;
  content?: string;
  coverUrl?: string;
  authorId?: number;
  published: boolean;
  createdAt: Date;
  updatedAt: Date;
}
