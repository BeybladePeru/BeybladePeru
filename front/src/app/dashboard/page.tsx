"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProfile, logout } from "@/lib/auth";
import { Loader2, LogOut, User, Trophy, Calendar, Award, Home, ArrowLeft } from "lucide-react";

interface UserProfile {
  id: number;
  bleyderId: string;
  email: string;
  nickname: string;
  firstName: string;
  lastName: string;
  role: string;
  emailVerified: boolean;
  avatarUrl: string | null;
  createdAt: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Carga el perfil del usuario al montar el componente
   * Si no está autenticado, redirige al home
   */
  useEffect(() => {
    async function loadProfile() {
      try {
        const token = localStorage.getItem("auth_token");
        
        if (!token) {
          router.push("/");
          return;
        }

        const response = await getProfile();
        
        if (response.success) {
          setProfile(response.data);
        } else {
          throw new Error("No se pudo cargar el perfil");
        }
      } catch (err: any) {
        setError(err.message || "Error al cargar el perfil");
        // Si el token es inválido, redirigir al home
        setTimeout(() => {
          logout();
        }, 2000);
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [router]);

  /**
   * Maneja el cierre de sesión
   */
  const handleLogout = () => {
    logout();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Cargando perfil...</p>
        </div>
      </div>
    );
  }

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

  if (!profile) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
      {/* Header */}
      <header className="bg-black/80 backdrop-blur-md border-b border-blue-600/20">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push("/")}
              className="flex items-center gap-2 text-gray-400 hover:text-blue-400 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="hidden sm:inline">Volver</span>
            </button>
            <div className="flex items-center gap-2">
              <Trophy className="w-8 h-8 text-blue-400" />
              <span className="text-white text-xl font-semibold">Mi Perfil</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 border border-red-500/50 rounded hover:bg-red-500/20 transition-colors text-red-400"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar Sesión</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* Profile Card */}
          <div className="bg-slate-900 rounded-sm border border-blue-600/30 p-8 mb-6">
            <div className="flex items-start gap-6">
              {/* Avatar */}
              <div className="w-24 h-24 bg-blue-500/10 rounded-full flex items-center justify-center border-2 border-blue-400">
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt={profile.nickname}
                    className="w-full h-full rounded-full object-cover"
                  />
                ) : (
                  <User className="w-12 h-12 text-blue-400" />
                )}
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-white text-3xl font-bold">{profile.nickname}</h1>
                  {profile.role === "ADMIN" && (
                    <span className="px-3 py-1 bg-purple-500/20 border border-purple-500/50 rounded text-purple-400 text-sm">
                      Admin
                    </span>
                  )}
                  {profile.emailVerified ? (
                    <span className="px-3 py-1 bg-green-500/20 border border-green-500/50 rounded text-green-400 text-sm">
                      Verificado
                    </span>
                  ) : (
                    <span className="px-3 py-1 bg-yellow-500/20 border border-yellow-500/50 rounded text-yellow-400 text-sm">
                      Sin verificar
                    </span>
                  )}
                </div>

                <p className="text-gray-400 mb-1">
                  {profile.firstName} {profile.lastName}
                </p>
                <p className="text-gray-500 text-sm mb-3">{profile.email}</p>

                <div className="flex items-center gap-2 text-blue-400">
                  <Award className="w-5 h-5" />
                  <span className="font-mono font-semibold">{profile.bleyderId}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-slate-900 rounded-sm border border-blue-600/30 p-6">
              <div className="flex items-center gap-3 mb-2">
                <Trophy className="w-6 h-6 text-yellow-400" />
                <h3 className="text-gray-400 text-sm">Torneos</h3>
              </div>
              <p className="text-white text-3xl font-bold">0</p>
              <p className="text-gray-500 text-sm mt-1">Participaciones</p>
            </div>

            <div className="bg-slate-900 rounded-sm border border-blue-600/30 p-6">
              <div className="flex items-center gap-3 mb-2">
                <Award className="w-6 h-6 text-blue-400" />
                <h3 className="text-gray-400 text-sm">Puntos</h3>
              </div>
              <p className="text-white text-3xl font-bold">0</p>
              <p className="text-gray-500 text-sm mt-1">Total acumulado</p>
            </div>

            <div className="bg-slate-900 rounded-sm border border-blue-600/30 p-6">
              <div className="flex items-center gap-3 mb-2">
                <Calendar className="w-6 h-6 text-green-400" />
                <h3 className="text-gray-400 text-sm">Miembro desde</h3>
              </div>
              <p className="text-white text-xl font-bold">
                {new Date(profile.createdAt).toLocaleDateString("es-ES", {
                  year: "numeric",
                  month: "long",
                })}
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-slate-900 rounded-sm border border-blue-600/30 p-6">
            <h2 className="text-white text-xl font-bold mb-4">Acciones Rápidas</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left">
                <h3 className="text-blue-400 font-semibold mb-1">Ver Torneos</h3>
                <p className="text-gray-400 text-sm">Explora los próximos torneos</p>
              </button>

              <button className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left">
                <h3 className="text-blue-400 font-semibold mb-1">Ranking</h3>
                <p className="text-gray-400 text-sm">Consulta tu posición</p>
              </button>

              <button className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left">
                <h3 className="text-blue-400 font-semibold mb-1">Mi Historial</h3>
                <p className="text-gray-400 text-sm">Revisa tus participaciones</p>
              </button>

              <button className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left">
                <h3 className="text-blue-400 font-semibold mb-1">Configuración</h3>
                <p className="text-gray-400 text-sm">Edita tu perfil</p>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
