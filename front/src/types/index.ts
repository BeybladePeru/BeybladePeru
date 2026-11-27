import type { LucideIcon } from "lucide-react";

/**
 * Exportaciones centralizadas de tipos
 */

// Eventos
export * from "./event";

// Facciones y Clanes
export * from "./faction";
export * from "./clan";

/**
 * Tipos para los datos del evento
 */
export interface Event {
  id: number;
  name: string;
  date: string;
  location: string;
  participants: number;
  prize: string;
  status: "Inscripciones Abiertas" | "Próximamente" | "Finalizado";
}

/**
 * Tipos para las redes sociales
 */
export interface SocialPlatform {
  name: string;
  icon: LucideIcon;
  description: string;
  url?: string;
}

/**
 * Tipos para colaboradores
 */
export interface Collaborator {
  name: string;
  photoUrl: string;
  profileUrl: string;
  platform: string;
}

/**
 * Tipos para stats del hero
 */
export interface HeroStat {
  value: string;
  label: string;
  description: string;
}
