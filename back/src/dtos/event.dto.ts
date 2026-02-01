/**
 * DTOs para Event
 * Data Transfer Objects para requests y responses de eventos
 */

import { EventCategory, EventStatus } from "@prisma/client";

/**
 * DTO para crear un evento
 */
export interface CreateEventDTO {
  name: string;
  description?: string;
  date: Date | string;
  location?: string;
  category: EventCategory;
  imageUrl?: string;
  customRankingId?: number; // Opcional: asociar evento a ranking de comunidad
  contactUrl?: string; // URL de contacto para eventos externos
}

/**
 * DTO para actualizar un evento
 */
export interface UpdateEventDTO {
  name?: string;
  description?: string;
  date?: Date | string;
  location?: string;
  category?: EventCategory;
  imageUrl?: string;
  status?: EventStatus; // Permitir cambio manual
  customRankingId?: number | null; // Permitir asociar/desasociar de comunidad
  contactUrl?: string | null; // URL de contacto para eventos externos
}

/**
 * DTO de respuesta de evento
 */
export interface EventResponseDTO {
  id: number;
  name: string;
  slug: string;
  description?: string;
  date: Date;
  location?: string;
  category: EventCategory;
  imageUrl?: string;
  status: EventStatus;
  registrationsCount?: number;
  customRankingId?: number | null; // Ranking de comunidad asociado (si existe)
  customRanking?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * DTO para solicitar unirse a evento
 */
export interface JoinEventDTO {
  eventId: number;
}

/**
 * DTO para aprobar/rechazar solicitud
 */
export interface ManageRegistrationDTO {
  registrationId: number;
  action: "approve" | "reject";
}
