/**
 * Utilidades para gestión de clanes
 * 
 * Principio: DRY - Centraliza lógica repetida de clanes
 * Patrón: Strategy Pattern para configuración de roles
 */

import { Crown, Star, Shield, User2 } from "lucide-react";
import type { ClanRole, ClanStatus } from "@/types/clan";

/**
 * Configuración completa de cada rol de clan
 * Single Source of Truth para roles, colores e iconos
 */
export const ROLE_CONFIG = {
  LIDER: {
    label: "Líder",
    icon: Crown,
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500/40",
    description: "Máxima autoridad del clan",
    priority: 0, // Para ordenamiento
  },
  SUBLIDER: {
    label: "Sublíder",
    icon: Star,
    color: "text-purple-400",
    bgColor: "bg-purple-500/20",
    borderColor: "border-purple-500/40",
    description: "Segunda autoridad del clan",
    priority: 1,
  },
  VETERANO: {
    label: "Veterano",
    icon: Shield,
    color: "text-blue-400",
    bgColor: "bg-blue-500/20",
    borderColor: "border-blue-500/40",
    description: "Miembro experimentado",
    priority: 2,
  },
  MIEMBRO: {
    label: "Miembro",
    icon: User2,
    color: "text-green-400",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500/40",
    description: "Miembro activo",
    priority: 3,
  },
  RECLUTA: {
    label: "Recluta",
    icon: User2,
    color: "text-gray-400",
    bgColor: "bg-gray-500/20",
    borderColor: "border-gray-500/40",
    description: "Nuevo miembro",
    priority: 4,
  },
} as const;

/**
 * Configuración de estados de clan
 */
export const STATUS_CONFIG = {
  PENDING: {
    label: "Pendiente",
    color: "text-yellow-400",
    bgColor: "bg-yellow-500/20",
    borderColor: "border-yellow-500/40",
  },
  APPROVED: {
    label: "Aprobado",
    color: "text-green-400",
    bgColor: "bg-green-500/20",
    borderColor: "border-green-500/40",
  },
  REJECTED: {
    label: "Rechazado",
    color: "text-red-400",
    bgColor: "bg-red-500/20",
    borderColor: "border-red-500/40",
  },
} as const;

/**
 * Constantes de restricciones de clan
 */
export const CLAN_RESTRICTIONS = {
  MAX_MEMBERS: 6,
  MIN_NAME_LENGTH: 3,
  MAX_NAME_LENGTH: 50,
  MIN_DESCRIPTION_LENGTH: 10,
  MAX_DESCRIPTION_LENGTH: 500,
  LEAVE_COOLDOWN_DAYS: 60, // 2 meses
  UNIQUE_ROLES: ["LIDER", "SUBLIDER"], // Solo puede haber uno de cada uno
} as const;

/**
 * Obtiene la configuración completa de un rol
 */
export function getRoleConfig(role: ClanRole) {
  return ROLE_CONFIG[role];
}

/**
 * Obtiene la configuración de un estado de clan
 */
export function getStatusConfig(status: ClanStatus) {
  return STATUS_CONFIG[status];
}

/**
 * Obtiene el color de un rol
 */
export function getRoleColor(role: ClanRole): string {
  return ROLE_CONFIG[role].color;
}

/**
 * Obtiene el label de un rol
 */
export function getRoleLabel(role: ClanRole): string {
  return ROLE_CONFIG[role].label;
}

/**
 * Obtiene el icono de un rol
 */
export function getRoleIcon(role: ClanRole) {
  return ROLE_CONFIG[role].icon;
}

/**
 * Obtiene el color de fondo de un rol
 */
export function getRoleBgColor(role: ClanRole): string {
  return ROLE_CONFIG[role].bgColor;
}

/**
 * Obtiene el color de borde de un rol
 */
export function getRoleBorderColor(role: ClanRole): string {
  return ROLE_CONFIG[role].borderColor;
}

/**
 * Obtiene el label de un estado
 */
export function getStatusLabel(status: ClanStatus): string {
  return STATUS_CONFIG[status].label;
}

/**
 * Verifica si un usuario puede abandonar el clan
 * Regla: Debe esperar 60 días (2 meses) desde que se unió
 * 
 * @param joinDate - Fecha en que se unió al clan (ISO string o Date)
 * @returns true si puede abandonar, false si está en restricción
 */
export function canLeaveClan(joinDate: string | Date | null | undefined): boolean {
  if (!joinDate) {
    return false; // Sin fecha de unión, no puede abandonar
  }

  const joined = typeof joinDate === "string" 
    ? new Date(joinDate) 
    : joinDate;
  
  const now = new Date();
  const daysSinceJoin = Math.floor((now.getTime() - joined.getTime()) / (1000 * 60 * 60 * 24));
  
  return daysSinceJoin >= CLAN_RESTRICTIONS.LEAVE_COOLDOWN_DAYS;
}

/**
 * Calcula los días restantes hasta poder abandonar el clan
 * 
 * @param joinDate - Fecha en que se unió al clan
 * @returns Número de días restantes, o 0 si ya puede abandonar
 */
export function daysUntilCanLeaveClan(joinDate: string | Date | null | undefined): number {
  if (!joinDate) {
    return CLAN_RESTRICTIONS.LEAVE_COOLDOWN_DAYS;
  }

  const joined = typeof joinDate === "string" 
    ? new Date(joinDate) 
    : joinDate;
  
  const now = new Date();
  const daysSinceJoin = Math.floor((now.getTime() - joined.getTime()) / (1000 * 60 * 60 * 24));
  const daysRemaining = CLAN_RESTRICTIONS.LEAVE_COOLDOWN_DAYS - daysSinceJoin;
  
  return Math.max(0, daysRemaining);
}

/**
 * Obtiene el mensaje de restricción para abandonar clan
 * 
 * @param joinDate - Fecha de unión al clan
 * @returns Objeto con información de restricción
 */
export function getClanLeaveRestriction(joinDate: string | Date | null | undefined) {
  const canLeave = canLeaveClan(joinDate);
  const daysRemaining = daysUntilCanLeaveClan(joinDate);
  
  if (canLeave) {
    return {
      canLeave: true,
      message: "Puedes abandonar el clan ahora",
      daysRemaining: 0,
    };
  }
  
  return {
    canLeave: false,
    message: `Debes esperar ${daysRemaining} días más para abandonar el clan (mínimo 2 meses desde que te uniste)`,
    daysRemaining,
  };
}

/**
 * Verifica si un clan puede aceptar más miembros
 * 
 * @param currentMembers - Número actual de miembros
 * @returns true si puede aceptar más, false si está lleno
 */
export function canAcceptMoreMembers(currentMembers: number): boolean {
  return currentMembers < CLAN_RESTRICTIONS.MAX_MEMBERS;
}

/**
 * Obtiene el número de espacios disponibles en un clan
 * 
 * @param currentMembers - Número actual de miembros
 * @returns Espacios disponibles
 */
export function getAvailableSlots(currentMembers: number): number {
  return Math.max(0, CLAN_RESTRICTIONS.MAX_MEMBERS - currentMembers);
}

/**
 * Genera un slug válido para nombre de clan
 * 
 * @param name - Nombre del clan
 * @returns Slug normalizado (lowercase, sin espacios, sin caracteres especiales)
 */
export function generateClanSlug(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[áàäâ]/g, "a")
    .replace(/[éèëê]/g, "e")
    .replace(/[íìïî]/g, "i")
    .replace(/[óòöô]/g, "o")
    .replace(/[úùüû]/g, "u")
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Valida el nombre de un clan
 * 
 * @param name - Nombre a validar
 * @returns Objeto con resultado de validación
 */
export function validateClanName(name: string): { valid: boolean; error?: string } {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: "El nombre es obligatorio" };
  }

  if (name.length < CLAN_RESTRICTIONS.MIN_NAME_LENGTH) {
    return { 
      valid: false, 
      error: `El nombre debe tener al menos ${CLAN_RESTRICTIONS.MIN_NAME_LENGTH} caracteres` 
    };
  }

  if (name.length > CLAN_RESTRICTIONS.MAX_NAME_LENGTH) {
    return { 
      valid: false, 
      error: `El nombre no puede exceder ${CLAN_RESTRICTIONS.MAX_NAME_LENGTH} caracteres` 
    };
  }

  // Validar que contenga al menos una letra
  if (!/[a-zA-Z]/.test(name)) {
    return { valid: false, error: "El nombre debe contener al menos una letra" };
  }

  return { valid: true };
}

/**
 * Valida la descripción de un clan
 * 
 * @param description - Descripción a validar
 * @returns Objeto con resultado de validación
 */
export function validateClanDescription(description: string): { valid: boolean; error?: string } {
  if (!description || description.trim().length === 0) {
    return { valid: false, error: "La descripción es obligatoria" };
  }

  if (description.length < CLAN_RESTRICTIONS.MIN_DESCRIPTION_LENGTH) {
    return { 
      valid: false, 
      error: `La descripción debe tener al menos ${CLAN_RESTRICTIONS.MIN_DESCRIPTION_LENGTH} caracteres` 
    };
  }

  if (description.length > CLAN_RESTRICTIONS.MAX_DESCRIPTION_LENGTH) {
    return { 
      valid: false, 
      error: `La descripción no puede exceder ${CLAN_RESTRICTIONS.MAX_DESCRIPTION_LENGTH} caracteres` 
    };
  }

  return { valid: true };
}

/**
 * Ordena miembros de clan por rol (LIDER primero)
 * 
 * @param members - Array de miembros con rol
 * @returns Array ordenado por jerarquía de roles
 */
export function sortMembersByRole<T extends { role: ClanRole }>(members: T[]): T[] {
  return [...members].sort((a, b) => {
    return ROLE_CONFIG[a.role].priority - ROLE_CONFIG[b.role].priority;
  });
}

/**
 * Verifica si un rol es único (solo puede haber uno en el clan)
 * 
 * @param role - Rol a verificar
 * @returns true si el rol debe ser único
 */
export function isUniqueRole(role: ClanRole): boolean {
  return role === "LIDER" || role === "SUBLIDER";
}

/**
 * Verifica si un rol tiene permisos de gestión
 * 
 * @param role - Rol a verificar
 * @returns true si el rol puede gestionar el clan
 */
export function canManageClan(role: ClanRole): boolean {
  return role === "LIDER" || role === "SUBLIDER";
}

/**
 * Verifica si un rol puede expulsar a otro rol
 * 
 * @param managerRole - Rol del que gestiona
 * @param targetRole - Rol del que será expulsado
 * @returns true si puede expulsar
 */
export function canExpelMember(managerRole: ClanRole, targetRole: ClanRole): boolean {
  // Solo el líder puede expulsar
  if (managerRole !== "LIDER") {
    return false;
  }
  
  // El líder no puede auto-expulsarse
  if (targetRole === "LIDER") {
    return false;
  }
  
  return true;
}

/**
 * Formatea la fecha de creación/unión al clan
 * 
 * @param date - Fecha a formatear
 * @returns String formateado (e.g., "15 de febrero, 2025")
 */
export function formatClanDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  
  const months = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  
  return `${d.getDate()} de ${months[d.getMonth()]}, ${d.getFullYear()}`;
}

/**
 * Formatea la fecha de forma relativa (hace X días/meses)
 * 
 * @param date - Fecha a formatear
 * @returns String relativo (e.g., "hace 3 días")
 */
export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return "hoy";
  if (diffDays === 1) return "hace 1 día";
  if (diffDays < 30) return `hace ${diffDays} días`;
  
  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths === 1) return "hace 1 mes";
  if (diffMonths < 12) return `hace ${diffMonths} meses`;
  
  const diffYears = Math.floor(diffMonths / 12);
  if (diffYears === 1) return "hace 1 año";
  return `hace ${diffYears} años`;
}

/**
 * Obtiene el porcentaje de ocupación de un clan
 * 
 * @param currentMembers - Número actual de miembros
 * @returns Porcentaje (0-100)
 */
export function getClanOccupancyPercentage(currentMembers: number): number {
  return Math.round((currentMembers / CLAN_RESTRICTIONS.MAX_MEMBERS) * 100);
}

/**
 * Tipo para estilos de rol
 */
export type RoleStyles = {
  color: string;
  bgColor: string;
  borderColor: string;
};

/**
 * Obtiene todos los estilos de un rol en un solo objeto
 */
export function getRoleStyles(role: ClanRole): RoleStyles {
  const config = ROLE_CONFIG[role];
  return {
    color: config.color,
    bgColor: config.bgColor,
    borderColor: config.borderColor,
  };
}
