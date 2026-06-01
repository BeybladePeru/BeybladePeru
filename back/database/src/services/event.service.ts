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
  contactUrl?: string; // URL de contacto para eventos de ranking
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
  contactUrl?: string | null; // URL de contacto para eventos de ranking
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
  
  // Calcular status automático basado en la fecha
  const calculatedStatus = calculateEventStatus(eventDate);
  
  const event = await prisma.event.create({
    data: {
      name: data.name,
      slug: finalSlug,
      description: data.description,
      date: eventDate,
      location: data.location,
      category: data.category,
      imageUrl: data.imageUrl,
      status: calculatedStatus, // Guardar status calculado automáticamente
      customRankingId: data.customRankingId, // Asociar a comunidad si se proporciona
      contactUrl: data.contactUrl, // URL de contacto para eventos externos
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

  if (!event) return null;
  
  return event;
}

/**
 * Obtiene un evento por ID
 */
export async function getEventById(id: number) {
  const event = await prisma.event.findUnique({
    where: { id },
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

  if (!event) return null;
  
  // NO aplicar status automático aquí - necesitamos el valor original (null) para edición
  return event;
}

/**
 * Actualiza un evento
 */
export async function updateEvent(id: number, data: UpdateEventInput) {
  // Obtener el evento original para comparar customRankingId y verificar estado
  const originalEvent = await prisma.event.findUnique({
    where: { id },
    select: { 
      customRankingId: true,
      status: true,
      date: true,
    },
  });

  if (!originalEvent) {
    throw new Error("Evento no encontrado");
  }

  // Verificar si el evento está finalizado
  const currentStatus = originalEvent.status === null 
    ? calculateEventStatus(originalEvent.date) 
    : originalEvent.status;
  
  if (currentStatus === EventStatus.COMPLETED) {
    throw new Error("No se puede modificar un evento finalizado");
  }

  // No permitir marcar manualmente como COMPLETED
  if (data.status === EventStatus.COMPLETED) {
    throw new Error("No se puede marcar manualmente un evento como finalizado. Use el botón 'Finalizar evento'");
  }

  const updateData: any = { ...data };
  
  // Si status es undefined o null, calcular automáticamente basado en la fecha
  if (data.status === undefined || data.status === null) {
    const eventDate = data.date ? new Date(data.date) : originalEvent.date;
    const calculatedStatus = calculateEventStatus(eventDate);
    // Nunca auto-marcar como COMPLETED al editar: solo completeEvent() puede hacer eso.
    // Si la fecha ya pasó conservamos el status actual del evento.
    updateData.status = calculatedStatus === EventStatus.COMPLETED
      ? originalEvent.status
      : calculatedStatus;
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

  // Si cambió el customRankingId (se anclá a una comunidad), sincronizar participantes existentes
  const changedToCommunity = originalEvent.customRankingId !== data.customRankingId && data.customRankingId != null;
  
  if (changedToCommunity && data.customRankingId) {
    // Importar dinámicamente para evitar dependencia circular
    const { syncAllEventParticipantsToCommunityRanking } = await import("./event-result.service");
    await syncAllEventParticipantsToCommunityRanking(id, data.customRankingId);
  }

  // NO aplicar status automático aquí - retornar el valor original para que el frontend lo vea correctamente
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
 * Si el evento está anclado a una comunidad, añade automáticamente al usuario al ranking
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
          customRankingId: true,
        },
      },
    },
  });

  console.log('🔍 [APPROVE REGISTRATION] Registration approved:', {
    userId: registration.user.id,
    eventId: registration.event.id,
    customRankingId: registration.event.customRankingId,
  });

  // Si el evento está anclado a una comunidad, añadir al usuario al ranking (si no existe)
  if (registration.event.customRankingId) {
    console.log('✅ [APPROVE REGISTRATION] Evento anclado a comunidad, verificando participante...');
    
    const existingParticipant = await prisma.rankingParticipant.findUnique({
      where: {
        rankingId_userId: {
          rankingId: registration.event.customRankingId,
          userId: registration.user.id,
        },
      },
    });

    if (existingParticipant) {
      console.log('ℹ️ [APPROVE REGISTRATION] Participante ya existe en el ranking');
    } else {
      console.log('➕ [APPROVE REGISTRATION] Creando participante en el ranking...');
      await prisma.rankingParticipant.create({
        data: {
          rankingId: registration.event.customRankingId,
          userId: registration.user.id,
          points: 0,
          manualPoints: 0,
        },
      });
      console.log('✅ [APPROVE REGISTRATION] Participante añadido al ranking exitosamente');
    }
  } else {
    console.log('⚠️ [APPROVE REGISTRATION] Evento NO está anclado a ninguna comunidad');
  }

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
 * Obtiene el detalle completo de un evento (versión extendida con registrations y results)
 */
export async function getEventByIdWithDetails(id: number) {
  const event = await prisma.event.findUnique({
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
  
  if (!event) return null;
  
  return event;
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

/**
 * Añade un participante manualmente a un evento (directamente APPROVED)
 * Similar a addParticipantToRanking, reutilizando lógica
 * Si el evento está anclado a una comunidad, también lo añade al ranking
 */
export async function addParticipantToEvent(eventId: number, userId: number) {
  // Verificar si el evento existe
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { id: true, customRankingId: true },
  });

  if (!event) {
    throw new Error("Evento no encontrado");
  }

  // Verificar si el usuario ya está registrado
  const existing = await prisma.eventRegistration.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });

  if (existing) {
    throw new Error("El usuario ya está registrado en este evento");
  }

  // Crear registro directamente como APPROVED
  const registration = await prisma.eventRegistration.create({
    data: {
      userId,
      eventId,
      status: RegistrationStatus.APPROVED,
    },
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

  console.log('➕ [ADD PARTICIPANT] Usuario añadido manualmente al evento:', {
    userId,
    eventId,
    customRankingId: event.customRankingId,
  });

  // Si el evento está anclado a una comunidad, añadir al ranking
  if (event.customRankingId) {
    const existingParticipant = await prisma.rankingParticipant.findUnique({
      where: {
        rankingId_userId: {
          rankingId: event.customRankingId,
          userId,
        },
      },
    });

    if (!existingParticipant) {
      await prisma.rankingParticipant.create({
        data: {
          rankingId: event.customRankingId,
          userId,
          points: 0,
          manualPoints: 0,
        },
      });
      console.log('✅ [ADD PARTICIPANT] Usuario también añadido al ranking de comunidad');
    }
  }

  return registration;
}

/**
 * Elimina un participante de un evento
 * Solo elimina el registro del evento, NO afecta al ranking de comunidad
 */
export async function removeParticipantFromEvent(eventId: number, userId: number) {
  // Verificar si el registro existe
  const existing = await prisma.eventRegistration.findUnique({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });

  if (!existing) {
    throw new Error("El usuario no está registrado en este evento");
  }

  console.log('🗑️ [REMOVE PARTICIPANT] Eliminando participante del evento:', {
    userId,
    eventId,
    registrationId: existing.id,
  });

  // Eliminar solo el registro del evento (NO afecta al ranking)
  await prisma.eventRegistration.delete({
    where: {
      userId_eventId: {
        userId,
        eventId,
      },
    },
  });

  console.log('✅ [REMOVE PARTICIPANT] Participante eliminado solo del evento (ranking no afectado)');

  return { success: true };
}

/**
 * Finaliza un evento
 * - Marca el evento como COMPLETED
 * - Añade 2 puntos de participación a cada participante aprobado
 * - Sincroniza automáticamente con rankings de comunidad si aplica
 */
export async function finishEvent(eventId: number) {
  // Verificar que el evento existe
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    select: { 
      id: true,
      status: true,
      customRankingId: true,
    },
  });

  if (!event) {
    throw new Error("Evento no encontrado");
  }

  // Verificar que el evento no esté ya finalizado
  if (event.status === EventStatus.COMPLETED) {
    throw new Error("El evento ya está finalizado");
  }

  // Obtener todos los participantes aprobados
  const approvedRegistrations = await prisma.eventRegistration.findMany({
    where: {
      eventId,
      status: "APPROVED",
    },
    select: { userId: true },
  });

  // Importar dinámicamente para evitar dependencia circular
  const { updateEventResult } = await import("./event-result.service");

  // Añadir 2 puntos a cada participante aprobado
  for (const registration of approvedRegistrations) {
    // Buscar si ya tiene resultado en este evento
    const existingResult = await prisma.eventResult.findFirst({
      where: {
        eventId,
        userId: registration.userId,
      },
    });

    const currentPoints = existingResult?.points || 0;
    const newPoints = currentPoints + 2;

    // Usar updateEventResult (solo guarda puntos, sin sincronizar facciones todavía)
    await updateEventResult(eventId, registration.userId, newPoints);
  }

  // Sincronizar puntos TOTALES finales con facciones/clanes (un único entry por participante)
  for (const registration of approvedRegistrations) {
    const finalResult = await prisma.eventResult.findFirst({
      where: { eventId, userId: registration.userId },
    });

    if (!finalResult || finalResult.points === 0) continue;

    // Si es evento GLOBAL, acumular puntos en el ranking del usuario (total final de una vez)
    if (event.customRankingId === null) {
      await prisma.user.update({
        where: { id: registration.userId },
        data: { accumulatedGlobalPoints: { increment: finalResult.points } },
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: registration.userId },
      select: {
        factionId: true,
        clanMembership: { select: { clanId: true } },
      },
    });

    if (user?.factionId) {
      const { addPointsToFaction } = await import("./faction.service");
      await addPointsToFaction(user.factionId, registration.userId, eventId, finalResult.points);
    }

    if (user?.clanMembership?.clanId) {
      const { addPointsToClan } = await import("./clan.service");
      await addPointsToClan(user.clanMembership.clanId, registration.userId, eventId, finalResult.points);
    }
  }

  // Marcar evento como finalizado
  const updatedEvent = await prisma.event.update({
    where: { id: eventId },
    data: { status: EventStatus.COMPLETED },
  });

  return updatedEvent;
}

