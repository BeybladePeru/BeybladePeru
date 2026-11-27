/**
 * Hook personalizado para manejo de autenticación
 * Centraliza la lógica de login, registro y verificación
 */

import { useState } from "react";
import { login as loginService, register as registerService } from "@/lib/services/auth";
import type { LoginData, RegisterData, AuthResponse } from "@/lib/services/auth";
import { toApiError, type ApiError } from "@/lib/utils/error-utils";

interface UseAuthResult {
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
}

export function useAuth(): UseAuthResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * Maneja el proceso de login
   * En caso de éxito, el token se guarda automáticamente en localStorage
   */
  const login = async (data: LoginData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response: AuthResponse = await loginService(data);

      if (!response.success) {
        throw new Error(response.message || "Error en el login");
      }

      // No recargar la página - dejar que el componente maneje el cierre
      // El token ya está guardado en localStorage por loginService
    } catch (caught) {
      const err = toApiError(caught);
      // Si el error es 403 y requiere verificación, lanzar con info adicional
      if (err.response?.status === 403 && err.response?.data?.requiresVerification) {
        const errorMessage = err.response?.data?.error || "Debes verificar tu email antes de iniciar sesión";
        setError(errorMessage);
        const verificationError: ApiError = new Error("Email no verificado");
        verificationError.requiresVerification = true;
        verificationError.userId = err.response.data.userId;
        throw verificationError;
      }
      
      const errorMessage = err.response?.data?.error || err.message || "Error al iniciar sesión";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Maneja el proceso de registro
   * Redirige a página de verificación después de registro exitoso
   */
  const register = async (data: RegisterData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response: AuthResponse = await registerService(data);

      if (!response.success) {
        throw new Error(response.message || "Error en el registro");
      }

      // Redirigir a verificación de email
      const userId = response.data.user.id;
      window.location.href = `/verify-email?userId=${userId}`;
    } catch (caught) {
      const err = toApiError(caught);
      const errorMessage = err.response?.data?.error || err.message || "Error al registrarse";
      setError(errorMessage);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Limpia el error actual
   */
  const clearError = () => {
    setError(null);
  };

  return {
    login,
    register,
    isLoading,
    error,
    clearError,
  };
}
