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
