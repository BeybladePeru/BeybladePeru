/**
 * Servicio de API para eventos
 */

import api from "./api";
import type { Event, EventRegistration, CreateEventData, UpdateEventData, RegistrationStatus } from "@/types/event";

/**
 * Obtiene todos los eventos
 */
export async function getEvents(includeCompleted = true): Promise<Event[]> {
  const response = await api.get(`/api/events?includeCompleted=${includeCompleted}`);
  return response.data.data;
}

/**
 * Obtiene un evento por ID
 */
export async function getEventById(id: number): Promise<Event> {
  const response = await api.get(`/api/events/${id}`);
  return response.data.data;
}

/**
 * Obtiene un evento por slug
 */
export async function getEventBySlug(slug: string): Promise<Event> {
  const response = await api.get(`/api/events/slug/${slug}`);
  return response.data.data;
}

/**
 * Crea un nuevo evento (solo admin)
 */
export async function createEvent(data: CreateEventData): Promise<Event> {
  const response = await api.post("/api/events", data);
  return response.data.data;
}

/**
 * Actualiza un evento (solo admin)
 */
export async function updateEvent(id: number, data: UpdateEventData): Promise<Event> {
  const response = await api.put(`/api/events/${id}`, data);
  return response.data.data;
}

/**
 * Elimina un evento (solo admin)
 */
export async function deleteEvent(id: number): Promise<void> {
  await api.delete(`/api/events/${id}`);
}

/**
 * Solicita unirse a un evento
 */
export async function joinEvent(eventId: number): Promise<EventRegistration> {
  const response = await api.post("/api/events/join", { eventId });
  return response.data.data;
}

/**
 * Obtiene el registro del usuario actual en un evento
 */
export async function getMyRegistration(eventId: number): Promise<EventRegistration | null> {
  const response = await api.get(`/api/events/${eventId}/my-registration`);
  return response.data.data;
}

/**
 * Obtiene todas las solicitudes de un evento (solo admin)
 */
export async function getEventRegistrations(
  eventId: number,
  status?: RegistrationStatus
): Promise<EventRegistration[]> {
  const url = status
    ? `/api/events/${eventId}/registrations?status=${status}`
    : `/api/events/${eventId}/registrations`;
  const response = await api.get(url);
  return response.data.data;
}

/**
 * Aprueba o rechaza una solicitud (solo admin)
 */
export async function manageRegistration(
  registrationId: number,
  action: "approve" | "reject"
): Promise<EventRegistration> {
  const response = await api.post("/api/events/registrations/manage", {
    registrationId,
    action,
  });
  return response.data.data;
}

/**
 * Añade un participante manualmente a un evento (solo admin)
 */
export async function addParticipantToEvent(
  eventId: number,
  userId: string
): Promise<EventRegistration> {
  const response = await api.post(`/api/events/${eventId}/participants`, {
    userId,
  });
  return response.data.data;
}

/**
 * Elimina un participante de un evento (solo admin)
 * Solo elimina del evento, NO del ranking de comunidad
 */
export async function removeParticipantFromEvent(
  eventId: number,
  userId: number
): Promise<void> {
  await api.delete(`/api/events/${eventId}/participants/${userId}`);
}

/**
 * Finaliza un evento (solo admin)
 * Marca el evento como COMPLETED y añade 2 puntos a cada participante aprobado
 */
export async function finishEvent(eventId: number): Promise<Event> {
  const response = await api.post(`/api/events/${eventId}/finish`);
  return response.data.data;
}
