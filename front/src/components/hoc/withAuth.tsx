/**
 * withAuth - Higher Order Component para protección de rutas
 * Principio DRY: Centraliza lógica de autenticación en rutas
 * Principio Open/Closed: Wrapper reutilizable sin modificar componentes
 */

"use client";

import { useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { LoadingState } from "@/components/ranking/LoadingState";

interface WithAuthOptions {
  redirectUrl?: string;
  requireAdmin?: boolean;
}

/**
 * HOC que protege componentes requiriendo autenticación
 * @param Component - Componente a proteger
 * @param options - Opciones de configuración
 */
export function withAuth<P extends object>(
  Component: React.ComponentType<P>,
  options: WithAuthOptions = {}
) {
  const {
    redirectUrl = "/",
    requireAdmin = false,
  } = options;

  return function WithAuthComponent(props: P) {
    const { data: session, status } = useSession();

    useEffect(() => {
      if (status === "unauthenticated") {
        window.location.href = redirectUrl;
      } else if (
        status === "authenticated" &&
        requireAdmin &&
        session?.user?.role !== "ADMIN"
      ) {
        window.location.href = "/"; // No autorizado
      }
    }, [status, session]);

    // Mientras carga la sesión
    if (status === "loading") {
      return (
        <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
          <LoadingState message="Verificando autenticación..." />
        </div>
      );
    }

    // Si no está autenticado, mostrar loading mientras redirige
    if (status === "unauthenticated") {
      return (
        <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
          <LoadingState message="Redirigiendo..." />
        </div>
      );
    }

    // Si requiere admin y no lo es, mostrar loading mientras redirige
    if (requireAdmin && session?.user?.role !== "ADMIN") {
      return (
        <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
          <LoadingState message="Acceso no autorizado. Redirigiendo..." />
        </div>
      );
    }

    // Renderizar componente protegido
    return <Component {...props} />;
  };
}
