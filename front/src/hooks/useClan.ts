/**
 * useClan - Hook para gestionar el clan del usuario
 * 
 * Principio: Single Responsibility - Proporciona utilidades para gestión de clan
 * Patrón: Custom Hook Pattern con métodos de acción
 * 
 * Nota: Este hook NO carga automáticamente los datos del clan.
 * Los componentes deben usar clanService.getClanBySlug() para cargar datos completos.
 */

import { useState, useCallback } from "react";
import { useSession } from "./useSession";
import { clanService } from "@/lib/services/clan.service";
import type { ClanRole } from "@/types/clan";
import { 
  canManageClan as canManageClanUtil,
  canExpelMember as canExpelMemberUtil,
} from "@/lib/utils/clan-utils";
import { toApiError } from "@/lib/utils/error-utils";

interface UseClanReturn {
  // Estado de procesamiento
  isProcessing: boolean;
  error: string | null;
  
  // Acciones
  leaveClan: () => Promise<void>;
  createJoinRequest: (clanSlug: string, message?: string) => Promise<void>;
}

/**
 * Hook para gestionar acciones de clan del usuario actual
 * 
 * Uso:
 * ```tsx
 * const { leaveClan, createJoinRequest, isProcessing } = useClan();
 * 
 * // Para verificar permisos, usa las utilidades:
 * import { canManageClan, canLeaveClan } from '@/lib/utils/clan-utils';
 * const canManage = canManageClan(userRole);
 * const canLeave = canLeaveClan(joinDate);
 * ```
 */
export function useClan(): UseClanReturn {
  const { data: session } = useSession();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Abandonar el clan actual
   */
  const leaveClan = useCallback(async () => {
    if (!session?.user) {
      throw new Error("Debes iniciar sesión primero");
    }

    try {
      setIsProcessing(true);
      setError(null);
      
      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No se encontró token de autenticación");
      }

      await clanService.leaveClan(token);
      
      // Recargar página para actualizar todo
      window.location.reload();
    } catch (caught) {
      const err = toApiError(caught);
      const errorMsg = err.response?.data?.error || err.message || "Error al abandonar clan";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [session?.user]);

  /**
   * Crear solicitud para unirse a un clan
   */
  const createJoinRequest = useCallback(async (clanSlug: string, message?: string) => {
    if (!session?.user) {
      throw new Error("Debes iniciar sesión primero");
    }

    try {
      setIsProcessing(true);
      setError(null);
      
      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No se encontró token de autenticación");
      }

      await clanService.createJoinRequest(
        clanSlug, 
        { message: message || undefined }, 
        token
      );
    } catch (caught) {
      const err = toApiError(caught);
      const errorMsg = err.response?.data?.error || err.message || "Error al enviar solicitud";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [session?.user]);

  return {
    isProcessing,
    error,
    leaveClan,
    createJoinRequest,
  };
}

/**
 * Helper: Verifica si un usuario puede gestionar el clan
 */
export function useCanManageClan(role: ClanRole | undefined): boolean {
  if (!role) return false;
  return canManageClanUtil(role);
}

/**
 * Helper: Verifica si un usuario puede expulsar a otro miembro
 */
export function useCanExpelMember(
  currentUserRole: ClanRole | undefined, 
  targetMemberRole: ClanRole
): boolean {
  if (!currentUserRole) return false;
  return canExpelMemberUtil(currentUserRole, targetMemberRole);
}
