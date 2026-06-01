/**
 * Utilidades para gestión de facciones
 * 
 * Principio: DRY - Centraliza lógica repetida de facciones
 * Patrón: Strategy Pattern para configuración de cada facción
 */

import { Shield, Sword, MapPin } from "lucide-react";
import type { FactionType } from "@/types/faction";

/**
 * Configuración completa de cada facción
 * Single Source of Truth para colores, iconos y metadatos
 */
export const FACTION_CONFIG = {
  NORTE: {
    name: "Norte",
    region: "Lima Norte",
    description: "Facción defensiva del norte de Lima",
    color: "#3B82F6", // blue-500
    bgGradient: "from-blue-500/20",
    bgColor: "bg-blue-500/20",
    textColor: "text-blue-400",
    borderColor: "border-blue-500/40",
    hoverColor: "hover:border-blue-500/60",
    icon: Shield,
  },
  CENTRO: {
    name: "Centro",
    region: "Lima Centro",
    description: "Facción equilibrada del centro de Lima",
    color: "#10B981", // green-500
    bgGradient: "from-green-500/20",
    bgColor: "bg-green-500/20",
    textColor: "text-green-400",
    borderColor: "border-green-500/40",
    hoverColor: "hover:border-green-500/60",
    icon: Sword,
  },
  SUR: {
    name: "Sur",
    region: "Lima Sur",
    description: "Facción ofensiva del sur de Lima",
    color: "#EF4444", // red-500
    bgGradient: "from-red-500/20",
    bgColor: "bg-red-500/20",
    textColor: "text-red-400",
    borderColor: "border-red-500/40",
    hoverColor: "hover:border-red-500/60",
    icon: MapPin,
  },
} as const;

/**
 * Obtiene la configuración completa de una facción
 */
export function getFactionConfig(type: FactionType) {
  return FACTION_CONFIG[type];
}

/**
 * Obtiene el color principal de una facción
 */
export function getFactionColor(type: FactionType): string {
  return FACTION_CONFIG[type].color;
}

/**
 * Obtiene el color de texto de una facción
 */
export function getFactionTextColor(type: FactionType): string {
  return FACTION_CONFIG[type].textColor;
}

/**
 * Obtiene el color de fondo de una facción
 */
export function getFactionBgColor(type: FactionType): string {
  return FACTION_CONFIG[type].bgColor;
}

/**
 * Obtiene el gradiente de fondo de una facción
 */
export function getFactionBgGradient(type: FactionType): string {
  return FACTION_CONFIG[type].bgGradient;
}

/**
 * Obtiene el color de borde de una facción
 */
export function getFactionBorderColor(type: FactionType): string {
  return FACTION_CONFIG[type].borderColor;
}

/**
 * Obtiene el nombre de una facción
 */
export function getFactionName(type: FactionType): string {
  return FACTION_CONFIG[type].name;
}

/**
 * Obtiene la región de una facción
 */
export function getFactionRegion(type: FactionType): string {
  return FACTION_CONFIG[type].region;
}

/**
 * Obtiene el icono de una facción
 */
export function getFactionIcon(type: FactionType) {
  return FACTION_CONFIG[type].icon;
}

/**
 * Verifica si un usuario puede cambiar de facción
 * Regla: Puede cambiar solo 1 vez al año (365 días)
 * 
 * @param lastChangeDate - Fecha del último cambio de facción (ISO string o Date)
 * @returns true si pueden cambiar, false si aún está en restricción
 */
export function canChangeFaction(lastChangeDate: string | Date | null | undefined): boolean {
  if (!lastChangeDate) {
    return true; // Primera vez, puede elegir libremente
  }

  const lastChange = typeof lastChangeDate === "string" 
    ? new Date(lastChangeDate) 
    : lastChangeDate;
  
  const now = new Date();
  const daysSinceChange = Math.floor((now.getTime() - lastChange.getTime()) / (1000 * 60 * 60 * 24));
  
  return daysSinceChange >= 365;
}

/**
 * Calcula los días restantes hasta poder cambiar de facción
 * 
 * @param lastChangeDate - Fecha del último cambio de facción
 * @returns Número de días restantes, o 0 si ya puede cambiar
 */
export function daysUntilCanChangeFaction(lastChangeDate: string | Date | null | undefined): number {
  if (!lastChangeDate) {
    return 0;
  }

  const lastChange = typeof lastChangeDate === "string" 
    ? new Date(lastChangeDate) 
    : lastChangeDate;
  
  const now = new Date();
  const daysSinceChange = Math.floor((now.getTime() - lastChange.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = 365 - daysSinceChange;
  
  return Math.max(0, daysRemaining);
}

/**
 * Formatea la fecha del último cambio de facción
 * 
 * @param date - Fecha a formatear
 * @returns String formateado (e.g., "15 de febrero, 2025")
 */
export function formatFactionChangeDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  const months = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  
  return `${d.getDate()} de ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

/**
 * Obtiene el ranking de facciones por puntos
 * 
 * @param factions - Array de facciones sin ordenar
 * @returns Array de facciones ordenadas por puntos (mayor a menor)
 */
export function getRankedFactions<T extends { points: number }>(factions: T[]): T[] {
  return [...factions].sort((a, b) => b.points - a.points);
}

/**
 * Calcula el porcentaje de puntos de una facción respecto al total
 * 
 * @param factionPoints - Puntos de la facción
 * @param totalPoints - Total de puntos de todas las facciones
 * @returns Porcentaje (0-100)
 */
export function getFactionPointsPercentage(factionPoints: number, totalPoints: number): number {
  if (totalPoints === 0) return 0;
  return Math.round((factionPoints / totalPoints) * 100);
}

/**
 * Obtiene el mensaje de restricción de cambio de facción
 * 
 * @param lastChangeDate - Fecha del último cambio
 * @returns Objeto con información de restricción
 */
export function getFactionChangeRestriction(lastChangeDate: string | Date | null | undefined) {
  const canChange = canChangeFaction(lastChangeDate);
  const daysRemaining = daysUntilCanChangeFaction(lastChangeDate);
  
  if (canChange) {
    return {
      canChange: true,
      message: "Puedes cambiar de facción ahora",
      daysRemaining: 0,
    };
  }
  
  const monthsRemaining = Math.ceil(daysRemaining / 30);
  
  return {
    canChange: false,
    message: `Podrás cambiar de facción en ${daysRemaining} días (aprox. ${monthsRemaining} ${monthsRemaining === 1 ? 'mes' : 'meses'})`,
    daysRemaining,
  };
}

/**
 * Tipo para estilos de facción
 */
export type FactionStyles = {
  color: string;
  bgGradient: string;
  bgColor: string;
  textColor: string;
  borderColor: string;
};

/**
 * Obtiene todos los estilos de una facción en un solo objeto
 */
export function getFactionStyles(type: FactionType): FactionStyles {
  const config = FACTION_CONFIG[type];
  return {
    color: config.color,
    bgGradient: config.bgGradient,
    bgColor: config.bgColor,
    textColor: config.textColor,
    borderColor: config.borderColor,
  };
}
