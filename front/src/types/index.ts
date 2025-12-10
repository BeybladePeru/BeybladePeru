/**
 * Tipos para los datos del torneo
 */
export interface Tournament {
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
  icon: any; // LucideIcon type
  members: string;
  description: string;
  color: string;
}

/**
 * Tipos para actividad reciente
 */
export interface RecentActivity {
  user: string;
  action: string;
  time: string;
}

/**
 * Tipos para stats del hero
 */
export interface HeroStat {
  value: string;
  label: string;
  description: string;
}
