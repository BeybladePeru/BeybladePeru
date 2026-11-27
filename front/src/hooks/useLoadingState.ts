/**
 * Hook useLoadingState - Gestiona estado de carga
 * Principio DRY: Centraliza lógica de loading repetida
 * Simplifica componentes que manejan estados asíncronos
 */

import { useState, useCallback } from "react";
import { toApiError } from "@/lib/utils/error-utils";

interface UseLoadingStateReturn<T> {
  isLoading: boolean;
  error: string | null;
  data: T | null;
  setData: (data: T | null) => void;
  setError: (error: string | null) => void;
  startLoading: () => void;
  stopLoading: () => void;
  executeAsync: (fn: () => Promise<T>) => Promise<T | null>;
}

/**
 * Hook para gestionar estados de carga, error y datos
 */
export function useLoadingState<T = unknown>(initialData: T | null = null): UseLoadingStateReturn<T> {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T | null>(initialData);

  const startLoading = useCallback(() => {
    setIsLoading(true);
    setError(null);
  }, []);

  const stopLoading = useCallback(() => {
    setIsLoading(false);
  }, []);

  /**
   * Ejecuta una función asíncrona gestionando automáticamente loading y errores
   */
  const executeAsync = useCallback(async (fn: () => Promise<T>): Promise<T | null> => {
    startLoading();
    try {
      const result = await fn();
      setData(result);
      setError(null);
      return result;
    } catch (caught) {
      const err = toApiError(caught);
      const errorMessage = err.response?.data?.error || err.message || "Error al cargar datos";
      setError(errorMessage);
      console.error("Error en useLoadingState:", err);
      return null;
    } finally {
      stopLoading();
    }
  }, [startLoading, stopLoading]);

  return {
    isLoading,
    error,
    data,
    setData,
    setError,
    startLoading,
    stopLoading,
    executeAsync,
  };
}
