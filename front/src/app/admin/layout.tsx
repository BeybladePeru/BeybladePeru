"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getProfile, isAuthenticated } from "@/lib/services/auth";
import { Loader2 } from "lucide-react";
import { toApiError } from "@/lib/utils/error-utils";

interface UserProfile {
  nickname: string;
  email: string;
  avatarUrl?: string;
  role: string;
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    async function checkAdminAccess() {
      try {
        // Verificar autenticación
        if (!isAuthenticated()) {
          router.push("/");
          return;
        }

        // Obtener perfil del usuario
        const profile = await getProfile();

        // Verificar si el usuario es admin
        if (profile.role !== "ADMIN") {
          setError("No tienes permisos de administrador");
          setTimeout(() => {
            router.push("/");
          }, 2000);
          return;
        }

        setUser({
          nickname: profile.nickname,
          email: profile.email,
          avatarUrl: profile.avatarUrl,
          role: profile.role,
        });
      } catch (caught) {
        const err = toApiError(caught);
        setError("Error al verificar permisos");
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } finally {
        setIsLoading(false);
      }
    }

    checkAdminAccess();
  }, [router]);

  // Estado de carga
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Verificando permisos...</p>
        </div>
      </div>
    );
  }

  // Error de acceso
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error}</p>
          <p className="text-gray-400">Redirigiendo...</p>
        </div>
      </div>
    );
  }

  // Sin usuario (no debería llegar aquí)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 border border-blue-600/30 rounded text-white hover:bg-slate-800 transition-colors"
        aria-label="Toggle sidebar"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-6 h-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </button>

      {/* Backdrop para mobile */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/70 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar - Desktop: siempre visible, Mobile: overlay con toggle */}
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-40 transition-transform duration-300`}>
        <AdminSidebar user={user} onCloseMobile={() => setIsSidebarOpen(false)} />
      </div>

      {/* Contenido principal - Con padding en móvil para el botón hamburguesa */}
      <main className="flex-1 w-full min-h-screen overflow-x-hidden overflow-y-auto">
        <div className="pt-16 lg:pt-0">
          {children}
        </div>
      </main>
    </div>
  );
}
