"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getProfile, isAuthenticated } from "@/lib/services/auth";
import { Loader2 } from "lucide-react";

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
      } catch (err: any) {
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
      {/* Sidebar */}
      <AdminSidebar user={user} />

      {/* Contenido principal */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
