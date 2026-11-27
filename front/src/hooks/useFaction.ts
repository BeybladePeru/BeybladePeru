/**
 * useFaction - Hook para gestionar la facción del usuario
 * 
 * Principio: Single Responsibility - Solo gestiona facción del usuario actual
 * Patrón: Custom Hook Pattern con encapsulación de lógica de estado
 */

import { useState, useEffect, useCallback } from "react";
import { useSession } from "./useSession";
import { factionService } from "@/lib/services/faction.service";
import type { Faction, FactionStats, FactionType } from "@/types/faction";
import { canChangeFaction as canChangeFactionUtil, daysUntilCanChangeFaction } from "@/lib/utils/faction-utils";
import { toApiError } from "@/lib/utils/error-utils";

interface UseFactionReturn {
  // Estado de la facción del usuario
  userFaction: Faction | null;
  userFactionStats: FactionStats | null;
  
  // Estado de carga
  isLoading: boolean;
  error: string | null;
  
  // Información de restricciones
  canChangeFaction: boolean;
  daysUntilChange: number;
  
  // Acciones
  joinFaction: (factionType: FactionType) => Promise<void>;
  changeFaction: (newFactionType: FactionType) => Promise<void>;
  refreshFaction: () => Promise<void>;
  
  // Flags de estado
  hasJoined: boolean;
  isProcessing: boolean;
}

/**
 * Hook para gestionar facción del usuario actual
 * 
 * Uso:
 * ```tsx
 * const { userFaction, canChangeFaction, joinFaction } = useFaction();
 * 
 * if (!userFaction) {
 *   return <FactionSelectionModal onSelect={joinFaction} />;
 * }
 * ```
 */
export function useFaction(): UseFactionReturn {
  const { data: session, status } = useSession();
  
  const [userFaction, setUserFaction] = useState<Faction | null>(null);
  const [userFactionStats, setUserFactionStats] = useState<FactionStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Verificar si el usuario tiene facción
  const hasJoined = !!session?.user?.factionId;
  
  // Verificar restricciones de cambio de facción (basado en factionJoinedAt, no en createdAt)
  const canChangeFaction = canChangeFactionUtil(session?.user?.factionJoinedAt || null);
  const daysUntilChange = daysUntilCanChangeFaction(session?.user?.factionJoinedAt || null);

  /**
   * Carga la facción del usuario actual
   */
  const loadUserFaction = useCallback(async () => {
    if (!session?.user?.factionId) {
      setUserFaction(null);
      setUserFactionStats(null);
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      
      const [factionData, statsData] = await Promise.all([
        factionService.getFactionById(session.user.factionId),
        factionService.getFactionStats(session.user.factionId).catch(() => null),
      ]);
      
      setUserFaction(factionData);
      setUserFactionStats(statsData);
    } catch (caught) {
      const err = toApiError(caught);
      console.error("Error cargando facción:", err);
      setError(err.message || "Error al cargar facción");
      setUserFaction(null);
      setUserFactionStats(null);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.factionId]);

  /**
   * Unirse a una facción (primera vez)
   */
  const joinFaction = useCallback(async (factionType: FactionType) => {
    if (!session?.user) {
      throw new Error("Debes iniciar sesión primero");
    }

    if (hasJoined) {
      throw new Error("Ya perteneces a una facción. Usa changeFaction() para cambiar.");
    }

    try {
      setIsProcessing(true);
      setError(null);
      
      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No se encontró token de autenticación");
      }

      await factionService.joinFaction({ factionType }, token);
      
      // Recargar sesión para actualizar factionId
      // El componente padre debe recargar la sesión o el usuario
      window.location.reload();
    } catch (caught) {
      const err = toApiError(caught);
      const errorMsg = err.response?.data?.error || err.message || "Error al unirse a facción";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [session?.user, hasJoined]);

  /**
   * Cambiar de facción (después de 1 año)
   */
  const changeFaction = useCallback(async (newFactionType: FactionType) => {
    if (!session?.user) {
      throw new Error("Debes iniciar sesión primero");
    }

    if (!hasJoined) {
      throw new Error("Primero debes unirte a una facción. Usa joinFaction().");
    }

    if (!canChangeFaction) {
      throw new Error(
        `Debes esperar ${daysUntilChange} días más para cambiar de facción (1 año desde el último cambio)`
      );
    }

    if (userFaction?.type === newFactionType) {
      throw new Error("Ya perteneces a esta facción");
    }

    try {
      setIsProcessing(true);
      setError(null);
      
      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No se encontró token de autenticación");
      }

      await factionService.changeFaction({ factionType: newFactionType }, token);
      
      // Recargar para actualizar datos
      window.location.reload();
    } catch (caught) {
      const err = toApiError(caught);
      const errorMsg = err.response?.data?.error || err.message || "Error al cambiar de facción";
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsProcessing(false);
    }
  }, [session?.user, hasJoined, canChangeFaction, daysUntilChange, userFaction?.type]);

  /**
   * Recargar datos de facción
   */
  const refreshFaction = useCallback(async () => {
    await loadUserFaction();
  }, [loadUserFaction]);

  // Cargar facción cuando el usuario cambia
  useEffect(() => {
    if (status === "authenticated") {
      loadUserFaction();
    } else if (status === "unauthenticated") {
      setUserFaction(null);
      setUserFactionStats(null);
      setIsLoading(false);
    }
  }, [status, loadUserFaction]);

  return {
    // Estado
    userFaction,
    userFactionStats,
    isLoading,
    error,
    
    // Restricciones
    canChangeFaction,
    daysUntilChange,
    
    // Acciones
    joinFaction,
    changeFaction,
    refreshFaction,
    
    // Flags
    hasJoined,
    isProcessing,
  };
}
