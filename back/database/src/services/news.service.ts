/**
 * Servicio de Noticias
 * 
 * Contiene la lógica de negocio relacionada con noticias/imágenes del carrusel.
 * Sigue el patrón Repository/Service para separar lógica de negocio de controladores.
 * 
 * Principios SOLID aplicados:
 * - Single Responsibility: cada función tiene una única responsabilidad
 * - Open/Closed: extensible para nuevas funcionalidades sin modificar existente
 * - Dependency Inversion: depende de abstracciones (Prisma Client)
 * 
 * Patrón de diseño: Repository Pattern
 */

import { prisma } from "../lib/prisma";
import { News } from "@prisma/client";

interface CreateNewsInput {
  title?: string;
  content?: string;
  coverUrl: string;
  authorId?: number;
}

interface UpdateNewsInput {
  title?: string;
  content?: string;
  coverUrl?: string;
  published?: boolean;
}

/**
 * Genera slug único a partir del timestamp
 * Como title es opcional, usamos timestamp para garantizar unicidad
 */
function generateSlug(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 7);
  return `news-${timestamp}-${random}`;
}

/**
 * Crea una nueva noticia
 * 
 * @param input - Datos de la noticia a crear
 * @returns La noticia creada
 */
export async function createNews(input: CreateNewsInput): Promise<News> {
  const slug = generateSlug();

  const data: any = {
    slug,
    coverUrl: input.coverUrl,
    authorId: input.authorId,
    published: true,
  };

  if (input.title) data.title = input.title;
  if (input.content) data.content = input.content;

  return await prisma.news.create({ data });
}

/**
 * Obtiene todas las noticias publicadas
 * Ordenadas por fecha de creación descendente (más recientes primero)
 * 
 * @param limit - Número máximo de noticias a retornar (default: 10)
 * @returns Array de noticias publicadas
 */
export async function getPublishedNews(limit: number = 10): Promise<News[]> {
  return await prisma.news.findMany({
    where: {
      published: true,
      coverUrl: {
        not: null, // Solo noticias con imagen
      },
    },
    orderBy: {
      createdAt: "desc", // Más recientes primero
    },
    take: limit,
  });
}

/**
 * Obtiene todas las noticias (incluye no publicadas) - Solo para admin
 * 
 * @returns Array de todas las noticias
 */
export async function getAllNews(): Promise<News[]> {
  return await prisma.news.findMany({
    orderBy: {
      createdAt: "desc",
    },
    include: {
      author: {
        select: {
          id: true,
          nickname: true,
          email: true,
        },
      },
    },
  });
}

/**
 * Obtiene una noticia por ID
 * 
 * @param id - ID de la noticia
 * @returns La noticia encontrada o null
 */
export async function getNewsById(id: number): Promise<News | null> {
  return await prisma.news.findUnique({
    where: { id },
    include: {
      author: {
        select: {
          id: true,
          nickname: true,
          email: true,
        },
      },
    },
  });
}

/**
 * Actualiza una noticia existente
 * 
 * @param id - ID de la noticia a actualizar
 * @param input - Datos a actualizar
 * @returns La noticia actualizada
 */
export async function updateNews(
  id: number,
  input: UpdateNewsInput
): Promise<News> {
  return await prisma.news.update({
    where: { id },
    data: input,
  });
}

/**
 * Elimina una noticia
 * También elimina la imagen de Cloudinary si existe
 * 
 * @param id - ID de la noticia a eliminar
 * @returns La noticia eliminada
 */
export async function deleteNews(id: number): Promise<News> {
  return await prisma.news.delete({
    where: { id },
  });
}

/**
 * Cuenta el total de noticias publicadas
 * 
 * @returns Número de noticias publicadas
 */
export async function countPublishedNews(): Promise<number> {
  return await prisma.news.count({
    where: {
      published: true,
      coverUrl: {
        not: null,
      },
    },
  });
}
