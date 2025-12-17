/**
 * Servicio de Eventos
 * 
 * Contiene la lógica de negocio relacionada con eventos.
 * Sigue el patrón Repository/Service para separar lógica de negocio de controladores.
 * 
 * Principios SOLID aplicados:
 * - Single Responsibility: cada función tiene una única responsabilidad
 * - Dependency Inversion: depende de abstracciones (Prisma Client)
 */

import { prisma } from "../lib/prisma";
import { EventCategory, EventStatus, RegistrationStatus } from "@prisma/client";

interface CreateEventInput {
  name: string;
  description?: string;
  date: Date;
  location?: string;
  category: EventCategory;
  imageUrl?: string;
  customRankingId?: number; // Opcional: asociar a ranking de comunidad
}

interface UpdateEventInput {
  name?: string;
  description?: string;
  date?: Date;
  location?: string;
  category?: EventCategory;
  imageUrl?: string;
  status?: EventStatus;
  customRankingId?: number | null; // Permitir asociar/desasociar de comunidad
}

/**
 * Genera slug único a partir del nombre del evento
 * Formato: nombre-evento-año-mes
 */
function generateSlug(name: string, date: Date): string {
  const baseSlug = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Eliminar acentos
    .replace(/[^\w\s-]/g, "") // Eliminar caracteres especiales
    .replace(/\s+/g, "-") // Espacios a guiones
    .replace(/-+/g, "-") // Múltiples guiones a uno
    .trim();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");

  return `${baseSlug}-${year}-${month}`;
}

/**
 * Calcula el estado del evento según la fecha actual
 */
export function calculateEventStatus(eventDate: Date): EventStatus {
  const now = new Date();
  const eventTime = new Date(eventDate).getTime();
  const nowTime = now.getTime();
  
  // Si la fecha es futura
  if (eventTime > nowTime) {
    return EventStatus.UPCOMING;
  }
  
  // Si la fecha es hoy
  const eventDay = new Date(eventDate).setHours(0, 0, 0, 0);
  const today = new Date().setHours(0, 0, 0, 0);
  
  if (eventDay === today) {
    return EventStatus.ONGOING;
  }
  
  // Si la fecha ya pasó
  return EventStatus.COMPLETED;
}

/**
 * Crea un nuevo evento
 */
export async function createEvent(data: CreateEventInput) {
  const eventDate = new Date(data.date);
  const slug = generateSlug(data.name, eventDate);
  
  // Verificar si el slug ya existe
  let finalSlug = slug;
  let counter = 1;
  while (await prisma.event.findUnique({ where: { slug: finalSlug } })) {
    finalSlug = `${slug}-${counter}`;
    counter++;
  }
  
  // Calcular estado automáticamente
  const status = calculateEventStatus(eventDate);
  
  const event = await prisma.event.create({
    data: {
      name: data.name,
      slug: finalSlug,
      description: data.description,
      date: eventDate,
      location: data.location,
      category: data.category,
      imageUrl: data.imageUrl,
      status,
      customRankingId: data.customRankingId, // Asociar a comunidad si se proporciona
    },
    include: {
      customRanking: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      _count: {
        select: {
          registrations: {
            where: { status: RegistrationStatus.APPROVED },
          },
        },
      },
    },
  });

  return event;
}

/**
 * Obtiene todos los eventos con conteo de registrados
 */
export async function getAllEvents(includeCompleted = true) {
  const where = includeCompleted
    ? {}
    : {
        status: {
          in: [EventStatus.UPCOMING, EventStatus.ONGOING],
        },
      };

  const events = await prisma.event.findMany({
    where,
    include: {
      customRanking: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      _count: {
        select: {
          registrations: {
            where: { status: RegistrationStatus.APPROVED },
          },
        },
      },
    },
    orderBy: { date: "asc" },
  });

  return events;
}

/**
 * Obtiene un evento por slug
 */
export async function getEventBySlug(slug: string) {
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      customRanking: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      _count: {
        select: {
          registrations: {
            where: { status: RegistrationStatus.APPROVED },
          },
        },
      },
    },
  });

  return event;
}

/**
 * Actualiza un evento
 */
export async function updateEvent(id: number, data: UpdateEventInput) {
  const updateData: any = { ...data };
  
  // Si se actualiza la fecha y no se especifica status manualmente, recalcular
  if (data.date && !data.status) {
    updateData.status = calculateEventStatus(new Date(data.date));
  }
  
  const event = await prisma.event.update({
    where: { id },
    data: updateData,
    include: {
      customRanking: {
        select: {
          id: true,
          name: true,
          slug: true,
        },
      },
      _count: {
        select: {
          registrations: {
            where: { status: RegistrationStatus.APPROVED },
          },
        },
      },
    },
  });

  return event;
}

/**
 * Elimina un evento
 */
export async function deleteEvent(id: number) {
  await prisma.event.delete({
    where: { id },
  });
}

/**
 * Solicita unirse a un evento
 */
export async function requestEventJoin(userId: number, eventId: number) {
  // Verificar si ya existe una solicitud
  const existing = await prisma.eventRegistration.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });

  if (existing) {
    throw new Error("Ya tienes una solicitud para este evento");
  }

  const registration = await prisma.eventRegistration.create({
    data: {
      userId,
      eventId,
      status: RegistrationStatus.PENDING,
    },
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      event: {
        select: {
          id: true,
          name: true,
          date: true,
        },
      },
    },
  });

  return registration;
}

/**
 * Obtiene solicitudes de un evento
 */
export async function getEventRegistrations(eventId: number, status?: RegistrationStatus) {
  const where: any = { eventId };
  if (status) {
    where.status = status;
  }

  const registrations = await prisma.eventRegistration.findMany({
    where,
    include: {
      user: {
        select: {
          id: true,
          bleyderId: true,
          nickname: true,
          email: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return registrations;
}

/**
 * Aprueba una solicitud de registro
 */
export async function approveRegistration(registrationId: number) {
  const registration = await prisma.eventRegistration.update({
    where: { id: registrationId },
    data: { status: RegistrationStatus.APPROVED },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          email: true,
        },
      },
      event: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return registration;
}

/**
 * Rechaza una solicitud de registro
 */
export async function rejectRegistration(registrationId: number) {
  const registration = await prisma.eventRegistration.update({
    where: { id: registrationId },
    data: { status: RegistrationStatus.REJECTED },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          email: true,
        },
      },
      event: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return registration;
}

/**
 * Verifica si un usuario está registrado en un evento
 */
export async function getUserEventRegistration(userId: number, eventId: number) {
  const registration = await prisma.eventRegistration.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });

  return registration;
}

/**
 * Obtiene todos los eventos próximos (legacy - mantener por compatibilidad)
 */
export async function getUpcomingEvents() {
  return getAllEvents(false);
}

/**
 * Obtiene eventos completados (legacy - mantener por compatibilidad)
 */
export async function getCompletedEvents() {
  return prisma.event.findMany({
    where: {
      status: EventStatus.COMPLETED,
    },
    orderBy: { date: "desc" },
    include: {
      _count: {
        select: {
          registrations: true,
          results: true,
        },
      },
    },
  });
}

/**
 * Crea una solicitud de inscripción a un evento (legacy - usar requestEventJoin)
 */
export async function requestEventRegistration(userId: number, eventId: number) {
  return requestEventJoin(userId, eventId);
}

/**
 * Verifica si un usuario tiene una solicitud de inscripción a un evento (legacy)
 */
export async function hasEventRegistration(userId: number, eventId: number): Promise<boolean> {
  const registration = await getUserEventRegistration(userId, eventId);
  return !!registration;
}

/**
 * Registra los resultados de un evento (múltiples usuarios)
 */
interface ResultInput {
  userId: number;
  position: number;
  points: number;
}

export async function registerEventResults(eventId: number, results: ResultInput[]) {
  return prisma.$transaction(async (tx) => {
    const createdResults = [];

    for (const result of results) {
      const created = await tx.eventResult.create({
        data: {
          eventId,
          userId: result.userId,
          position: result.position,
          points: result.points,
        },
      });
      createdResults.push(created);
    }

    return createdResults;
  });
}

/**
 * Obtiene el detalle completo de un evento
 */
export async function getEventById(id: number) {
  return prisma.event.findUnique({
    where: { id },
    include: {
      registrations: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { createdAt: "asc" },
      },
      results: {
        include: {
          user: {
            select: {
              id: true,
              nickname: true,
              avatarUrl: true,
            },
          },
        },
        orderBy: { position: "asc" },
      },
      _count: {
        select: {
          comments: true,
        },
      },
    },
  });
}

/**
 * Obtiene solicitudes pendientes para un evento
 */
export async function getPendingRegistrations(eventId: number) {
  return prisma.eventRegistration.findMany({
    where: {
      eventId,
      status: RegistrationStatus.PENDING,
    },
    include: {
      user: {
        select: {
          id: true,
          nickname: true,
          firstName: true,
          lastName: true,
          avatarUrl: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}
