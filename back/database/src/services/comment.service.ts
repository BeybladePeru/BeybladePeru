/**
 * Servicio de Comentarios (Foro de Eventos)
 * 
 * Permite a los usuarios comentar en eventos con respuestas anidadas.
 */

import { prisma } from "../lib/prisma";

interface CreateCommentInput {
  content: string;
  userId: number;
  eventId: number;
  parentId?: number; // Si es una respuesta a otro comentario
}

/**
 * Crea un comentario en un evento
 * 
 * Si parentId está presente, es una respuesta a otro comentario.
 * Si parentId es null/undefined, es un comentario raíz.
 */
export async function createComment(data: CreateCommentInput) {
  return prisma.comment.create({
    data: {
      content: data.content,
      userId: data.userId,
      eventId: data.eventId,
      parentId: data.parentId || null,
    },
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          avatarUrl: true,
        },
      },
    },
  });
}

/**
 * Obtiene todos los comentarios de un evento organizados jerárquicamente
 * 
 * Estrategia:
 * 1. Obtener todos los comentarios del evento
 * 2. Separar comentarios raíz (parentId = null) de respuestas
 * 3. Construir árbol de comentarios
 */
export async function getEventComments(eventId: number) {
  const allComments = await prisma.comment.findMany({
    where: { eventId },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
          role: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  // Separar comentarios raíz de respuestas
  const rootComments = allComments.filter((c) => c.parentId === null);
  const repliesMap = new Map<number, typeof allComments>();

  // Agrupar respuestas por parentId
  allComments.forEach((comment) => {
    if (comment.parentId !== null) {
      if (!repliesMap.has(comment.parentId)) {
        repliesMap.set(comment.parentId, []);
      }
      repliesMap.get(comment.parentId)!.push(comment);
    }
  });

  // Construir árbol: cada comentario raíz con sus respuestas
  const commentsTree = rootComments.map((root) => ({
    ...root,
    replies: repliesMap.get(root.id) || [],
  }));

  return commentsTree;
}

/**
 * Elimina un comentario
 * 
 * Gracias a onDelete: Cascade, si se elimina un comentario raíz,
 * todas sus respuestas también se eliminan automáticamente.
 */
export async function deleteComment(commentId: number, userId: number) {
  // Verificar que el comentario pertenece al usuario
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
  });

  if (!comment || comment.userId !== userId) {
    throw new Error("No tienes permiso para eliminar este comentario");
  }

  return prisma.comment.delete({
    where: { id: commentId },
  });
}

/**
 * Actualiza un comentario
 */
export async function updateComment(commentId: number, userId: number, content: string) {
  // Verificar que el comentario pertenece al usuario
  const comment = await prisma.comment.findUnique({
    where: { id: commentId },
  });

  if (!comment || comment.userId !== userId) {
    throw new Error("No tienes permiso para editar este comentario");
  }

  return prisma.comment.update({
    where: { id: commentId },
    data: { content },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          avatarUrl: true,
        },
      },
    },
  });
}

/**
 * Obtiene la cantidad de comentarios de un evento
 */
export async function getEventCommentsCount(eventId: number): Promise<number> {
  return prisma.comment.count({
    where: { eventId },
  });
}
