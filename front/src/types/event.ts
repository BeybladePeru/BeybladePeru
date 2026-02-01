/**
 * Tipos TypeScript para el sistema de eventos
 */

export type EventCategory = "STANDARD" | "NO_META" | "TEAMS" | "FULL_ATTACK";
export type EventStatus = "UPCOMING" | "ONGOING" | "COMPLETED";
export type RegistrationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface Event {
  id: number;
  name: string;
  slug: string;
  description?: string;
  date: string;
  location?: string;
  category: EventCategory;
  imageUrl?: string;
  status: EventStatus | null; // null = automático (calculado por fecha)
  contactUrl?: string | null; // URL de contacto para eventos anclados a rankings
  customRankingId?: number | null; // Ranking de comunidad asociado
  customRanking?: {
    id: number;
    name: string;
    slug: string;
  } | null;
  _count?: {
    registrations: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface EventRegistration {
  id: number;
  userId: number;
  eventId: number;
  status: RegistrationStatus;
  user?: {
    id: number;
    bleyderId: string;
    nickname: string;
    email: string;
    firstName: string;
    lastName: string;
    avatarUrl?: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventData {
  name: string;
  description?: string;
  date: string;
  location?: string;
  category: EventCategory;
  imageUrl?: string;
  customRankingId?: number; // Opcional: asociar a ranking de comunidad
  contactUrl?: string; // URL de contacto para eventos de ranking
}

export interface UpdateEventData {
  name?: string;
  description?: string;
  date?: string;
  location?: string;
  category?: EventCategory;
  imageUrl?: string;
  status?: EventStatus;
  customRankingId?: number | null; // Permitir asociar/desasociar de comunidad
  contactUrl?: string | null; // URL de contacto para eventos de ranking
}

// Mapeo de categorías a texto legible
export const categoryLabels: Record<EventCategory, string> = {
  STANDARD: "Estándar",
  NO_META: "No Meta",
  TEAMS: "Equipos",
  FULL_ATTACK: "Full Attack",
};

// Mapeo de estados a texto legible
export const statusLabels: Record<EventStatus, string> = {
  UPCOMING: "Próximo",
  ONGOING: "En Curso",
  COMPLETED: "Finalizado",
};

// Mapeo de estados de registro a texto legible
export const registrationStatusLabels: Record<RegistrationStatus, string> = {
  PENDING: "Pendiente",
  APPROVED: "Aprobado",
  REJECTED: "Rechazado",
};
