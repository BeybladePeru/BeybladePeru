/**
 * Hook reutilizable para manejar acciones asíncronas con estado de loading y manejo de errores
 * Principio DRY: Evita duplicar la lógica de loading/error en múltiples componentes
 */

import { useState } from "react";
import { notify } from "@/lib/services/notification.service";
import { toApiError, type ApiError } from "@/lib/utils/error-utils";

interface UseAsyncActionOptions {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: () => void | Promise<void>;
  onError?: (error: ApiError) => void;
}

export function useAsyncAction() {
  const [isLoading, setIsLoading] = useState(false);
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set());

  const execute = async <T,>(
    action: () => Promise<T>,
    options?: UseAsyncActionOptions
  ): Promise<T | null> => {
    setIsLoading(true);
    try {
      const result = await action();
      if (options?.successMessage) {
        notify.success(options.successMessage);
      }
      if (options?.onSuccess) {
        await options.onSuccess();
      }
      return result;
    } catch (caught) {
      const error = toApiError(caught);
      console.error("Error en acción asíncrona:", error);
      const errorMsg = error.response?.data?.error || options?.errorMessage || "Error al realizar la acción";
      notify.error(errorMsg);
      if (options?.onError) {
        options.onError(error);
      }
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const executeWithId = async <T,>(
    id: number,
    action: () => Promise<T>,
    options?: UseAsyncActionOptions
  ): Promise<T | null> => {
    setProcessingIds((prev) => new Set(prev).add(id));
    try {
      const result = await action();
      if (options?.successMessage) {
        notify.success(options.successMessage);
      }
      if (options?.onSuccess) {
        await options.onSuccess();
      }
      return result;
    } catch (caught) {
      const error = toApiError(caught);
      console.error("Error en acción asíncrona:", error);
      const errorMsg = error.response?.data?.error || options?.errorMessage || "Error al realizar la acción";
      notify.error(errorMsg);
      if (options?.onError) {
        options.onError(error);
      }
      return null;
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(id);
        return newSet;
      });
    }
  };

  const executeWithConfirmation = async <T,>(
    action: () => Promise<T>,
    confirmOptions: {
      title: string;
      message: string;
      confirmText?: string;
    },
    actionOptions?: UseAsyncActionOptions
  ): Promise<void> => {
    notify.confirm({
      ...confirmOptions,
      confirmText: confirmOptions.confirmText || "Confirmar",
      onConfirm: async () => {
        await execute(action, actionOptions);
      },
    });
  };

  return {
    isLoading,
    processingIds,
    execute,
    executeWithId,
    executeWithConfirmation,
  };
}
