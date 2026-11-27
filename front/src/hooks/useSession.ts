/**
 * Hook para gestionar la sesión del usuario
 * Principio: Single Responsibility - solo maneja estado de sesión
 * Reemplaza next-auth/react para el proyecto
 */

import { useState, useEffect, useCallback } from "react";
import { getProfile, logout as authLogout } from "@/lib/services/auth";

export interface User {
  id: number;
  bleyderId: string;
  email: string;
  nickname: string;
  firstName: string;
  lastName: string;
  role: string;
  emailVerified: boolean;
  avatarUrl?: string;
  factionId?: number;
  factionJoinedAt?: string;
  clanMembership?: { clanId: number } | null;
  createdAt: string;
}

export interface AuthSession {
  user: User;
  accessToken: string;
}

interface UseSessionReturn {
  data: AuthSession | null;
  status: "loading" | "authenticated" | "unauthenticated";
}

/**
 * Hook para gestionar la sesión del usuario autenticado
 * 
 * Principios de diseño:
 * - Single Responsibility: Solo maneja estado de sesión y autenticación
 * - Sustitución de next-auth: Implementación custom para control total
 * 
 * Funcionalidades:
 * - Carga automática de sesión desde localStorage al montar
 * - Sincronización con token JWT guardado
 * - Estados claros: loading, authenticated, unauthenticated
 * - Integración con API de perfil para datos del usuario
 * 
 * Estados del ciclo de vida:
 * 1. "loading": Verificando si hay sesión guardada
 * 2. "authenticated": Usuario autenticado con datos válidos
 * 3. "unauthenticated": No hay token o token inválido
 */
export function useSession(): UseSessionReturn {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading");

  /**
   * Carga la sesión desde localStorage y valida con el backend
   * Si el token es inválido o expiró, limpia el estado
   */
  const loadSession = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      
      if (!token) {
        setStatus("unauthenticated");
        return;
      }

      // Validar token obteniendo perfil del usuario
      const user = await getProfile();
      setSession({
        user,
        accessToken: token,
      });
      setStatus("authenticated");
    } catch (error) {
      console.error("Error loading session:", error);
      setStatus("unauthenticated");
      setSession(null);
      // Limpiar token inválido
      localStorage.removeItem("auth_token");
    }
  };

  useEffect(() => {
    // Diferido a una microtarea: los setState de loadSession ocurren fuera del cuerpo del efecto
    void Promise.resolve().then(loadSession);
  }, []);

  return { data: session, status };
}

/**
 * Función para cerrar sesión del usuario
 * Limpia el token de localStorage y opcionalmente redirige
 */
interface SignOutOptions {
  callbackUrl?: string; // URL a la que redirigir después del logout
}

export function signOut(options?: SignOutOptions) {
  authLogout(); // Limpia localStorage y estado
  if (options?.callbackUrl) {
    window.location.href = options.callbackUrl;
  }
}

/**
 * Hook para proteger rutas que requieren autenticación
 * Redirige automáticamente a login si el usuario no está autenticado
 * 
 * Uso típico:
 * ```tsx
 * const { session, status } = useRequireAuth();
 * if (status === "loading") return <LoadingSpinner />;
 * // Aquí el usuario ya está autenticado
 * ```
 */
export function useRequireAuth(redirectUrl = "/login") {
  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "unauthenticated") {
      window.location.href = redirectUrl;
    }
  }, [status, redirectUrl]);

  return { session, status };
}

/**
 * Hook para proteger rutas que requieren un rol específico
 * Primero valida autenticación, luego valida rol
 * 
 * Útil para:
 * - Rutas de administrador (role: "ADMIN")
 * - Rutas de moderador (role: "MODERATOR")
 * 
 * Flujo:
 * 1. Si no autenticado → redirige a login
 * 2. Si autenticado pero rol incorrecto → redirige a redirectUrl
 */
export function useRequireRole(requiredRole: string, redirectUrl = "/") {
  const { session, status } = useRequireAuth();

  useEffect(() => {
    if (status === "authenticated" && session?.user.role !== requiredRole) {
      window.location.href = redirectUrl;
    }
  }, [session, status, requiredRole, redirectUrl]);

  return { session, status };
}
