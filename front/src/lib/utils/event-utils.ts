/**
 * Utilidades reutilizables para eventos
 * Centraliza lógica común para evitar duplicación de código
 */

import type { Event, EventStatus } from "@/types/event";

/**
 * Calcula el estado del evento según la fecha actual
 * Se usa cuando el status es null (automático)
 */
export function calculateEventStatus(eventDate: string | Date): EventStatus {
  const now = new Date();
  const eventTime = new Date(eventDate).getTime();
  const nowTime = now.getTime();
  
  // Si la fecha es futura
  if (eventTime > nowTime) {
    return "UPCOMING";
  }
  
  // Si la fecha es hoy
  const eventDay = new Date(eventDate).setHours(0, 0, 0, 0);
  const today = new Date().setHours(0, 0, 0, 0);
  
  if (eventDay === today) {
    return "ONGOING";
  }
  
  // Si la fecha ya pasó
  return "COMPLETED";
}

/**
 * Obtiene el status actual del evento (calculado si es null)
 */
export function getEventStatus(event: Event): EventStatus {
  // Si tiene status manual, usarlo
  if (event.status) {
    return event.status;
  }
  // Si es null (automático), calcular según la fecha
  return calculateEventStatus(event.date);
}

/**
 * Formatea una fecha al formato español legible
 * Usado en múltiples componentes de eventos
 * 
 * @param dateString - Fecha en formato ISO string
 * @returns Fecha formateada en español (ej: "sábado, 15 de diciembre de 2025, 10:00")
 */
export function formatEventDate(dateString: string): string {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat("es-PE", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Retorna las clases CSS de Tailwind para el badge de estado del evento
 * Mantiene consistencia visual en toda la aplicación
 * 
 * @param status - Estado del evento (UPCOMING, ONGOING, COMPLETED)
 * @returns String con clases CSS de Tailwind
 */
export function getEventStatusColor(status: EventStatus): string {
  switch (status) {
    case "UPCOMING":
      return "bg-blue-500/20 text-blue-300 border-blue-500/30";
    case "ONGOING":
      return "bg-green-500/20 text-green-300 border-green-500/30";
    case "COMPLETED":
      return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    default:
      return "bg-gray-500/20 text-gray-300 border-gray-500/30";
  }
}

/**
 * Filtra y ordena eventos para obtener los más próximos
 * 
 * @param events - Array de eventos
 * @param limit - Número máximo de eventos a retornar (default: 3)
 * @param includeCompleted - Si incluir eventos completados (default: false)
 * @returns Array de eventos ordenados por fecha ascendente
 */
export function getUpcomingEvents(
  events: Event[],
  limit: number = 3,
  includeCompleted: boolean = false
): Event[] {
  // Filtrar eventos activos si no se incluyen completados
  const filtered = includeCompleted
    ? events
    : events.filter((event) => event.status === "UPCOMING" || event.status === "ONGOING");

  // Ordenar por fecha ascendente (más próximos primero)
  return filtered
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, limit);
}
