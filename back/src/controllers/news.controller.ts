/**
 * Controlador de Noticias
 * 
 * Maneja las peticiones HTTP relacionadas con noticias.
 * Actúa como capa intermedia entre rutas y servicios.
 * 
 * Principio SOLID:
 * - Single Responsibility: solo maneja lógica de HTTP/request/response
 * - La lógica de negocio está en news.service.ts
 */

import { Request, Response, NextFunction } from "express";
import { CreateNewsDTO, UpdateNewsDTO } from "../dtos/news.dto";
import {
  createNews,
  getPublishedNews,
  getAllNews,
  getNewsById,
  updateNews,
  deleteNews,
  countPublishedNews,
  reorderNews,
} from "../../database/src/services/news.service";

/**
 * Crea una nueva noticia (solo admin)
 * POST /api/news
 */
export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data: CreateNewsDTO = req.body;
    const userId = req.user?.id; // ID del admin que crea la noticia

    if (!data.coverUrl) {
      return res.status(400).json({
        success: false,
        message: "La imagen es requerida",
      });
    }

    const news = await createNews({
      title: data.title,
      content: data.content,
      coverUrl: data.coverUrl,
      authorId: userId,
    });

    res.status(201).json({
      success: true,
      data: news,
      message: "Noticia creada exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene todas las noticias publicadas
 * GET /api/news
 * Ruta pública
 */
export async function getPublished(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
    const news = await getPublishedNews(limit);
    const total = await countPublishedNews();

    res.status(200).json({
      success: true,
      data: news,
      meta: {
        total,
        count: news.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene todas las noticias (incluidas no publicadas)
 * GET /api/news/all
 * Solo admin
 */
export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const news = await getAllNews();

    res.status(200).json({
      success: true,
      data: news,
      meta: {
        total: news.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Obtiene una noticia por ID
 * GET /api/news/:id
 */
export async function getById(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const news = await getNewsById(id);

    if (!news) {
      return res.status(404).json({
        success: false,
        message: "Noticia no encontrada",
      });
    }

    res.status(200).json({
      success: true,
      data: news,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Actualiza una noticia existente
 * PUT /api/news/:id
 * Solo admin
 */
export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);
    const data: UpdateNewsDTO = req.body;

    const existing = await getNewsById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Noticia no encontrada",
      });
    }

    const updatedNews = await updateNews(id, data);

    res.status(200).json({
      success: true,
      data: updatedNews,
      message: "Noticia actualizada exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Elimina una noticia
 * DELETE /api/news/:id
 * Solo admin
 */
export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    const id = parseInt(req.params.id);

    const existing = await getNewsById(id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Noticia no encontrada",
      });
    }

    await deleteNews(id);

    res.status(200).json({
      success: true,
      message: "Noticia eliminada exitosamente",
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Reordena las noticias según un array de IDs
 * POST /api/news/reorder
 * Solo admin
 * 
 * Body: { orderedIds: [3, 1, 5, 2, 4] }
 * El primer ID será el que se muestre primero en el carrusel
 */
export async function reorder(req: Request, res: Response, next: NextFunction) {
  try {
    const { orderedIds } = req.body;

    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Se requiere un array de IDs",
      });
    }

    // Validar que todos sean números
    if (!orderedIds.every((id) => typeof id === "number")) {
      return res.status(400).json({
        success: false,
        message: "Todos los IDs deben ser números",
      });
    }

    await reorderNews(orderedIds);

    res.status(200).json({
      success: true,
      message: "Orden actualizado exitosamente",
    });
  } catch (error) {
    next(error);
  }
}
