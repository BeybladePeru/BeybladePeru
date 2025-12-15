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
 * Hook para gestionar la sesión del usuario
 */
export function useSession(): UseSessionReturn {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [status, setStatus] = useState<"loading" | "authenticated" | "unauthenticated">("loading");

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      
      if (!token) {
        setStatus("unauthenticated");
        return;
      }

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
    }
  };

  return { data: session, status };
}

/**
 * Función para cerrar sesión
 */
interface SignOutOptions {
  callbackUrl?: string;
}

export function signOut(options?: SignOutOptions) {
  authLogout();
  if (options?.callbackUrl) {
    window.location.href = options.callbackUrl;
  }
}

/**
 * Hook para proteger rutas que requieren autenticación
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
 * Hook para verificar si el usuario tiene un rol específico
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
