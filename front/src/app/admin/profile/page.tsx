"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProfile } from "@/lib/services/auth";
import { Loader2, User as UserIcon, Mail, Award, Calendar, Shield } from "lucide-react";
import { AvatarUpload } from "@/components/profile/avatar-upload";
import { toApiError } from "@/lib/utils/error-utils";

interface UserProfile {
  id: number;
  bleyderId: string;
  email: string;
  nickname: string;
  firstName: string;
  lastName: string;
  role: string;
  avatarUrl: string | null;
  createdAt: string;
}

export default function AdminProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const userData = await getProfile();
        setProfile(userData);
      } catch (caught) {
        const err = toApiError(caught);
        setError(err.message || "Error al cargar el perfil");
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, []);

  /**
   * Maneja el cambio de avatar
   */
  const handleAvatarChange = async (newAvatarUrl: string | null) => {
    // Actualizar el estado local inmediatamente para feedback visual
    setProfile(prev => prev ? { ...prev, avatarUrl: newAvatarUrl ?? null } : null);
    
    // Recargar el perfil completo desde el servidor
    try {
      const userData = await getProfile();
      setProfile(userData);
    } catch (error) {
      console.error('Error al recargar perfil:', error);
    }
  };

  if (isLoading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className="text-gray-400">Cargando perfil...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[calc(100vh-4rem)]">
        <div className="text-center">
          <p className="text-red-400 mb-4">{error || "Error al cargar el perfil"}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <UserIcon className="w-8 h-8 text-blue-400" />
          Mi Perfil de Administrador
        </h1>
        <p className="text-gray-400">
          Gestiona tu información personal y configuración
        </p>
      </div>

      {/* Profile Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Columna izquierda - Avatar y datos básicos */}
        <div className="lg:col-span-1">
          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6">
            <div className="flex flex-col items-center text-center">
              {/* Avatar */}
              <AvatarUpload 
                currentAvatarUrl={profile.avatarUrl}
                nickname={profile.nickname}
                onAvatarChange={handleAvatarChange}
                size="lg"
              />

              {/* Nombre y nickname */}
              <h2 className="text-white text-2xl font-bold mt-4">{profile.nickname}</h2>
              <p className="text-gray-400 text-sm mt-1">
                {profile.firstName} {profile.lastName}
              </p>

              {/* Badge de rol */}
              <div className="flex items-center gap-2 mt-4">
                <span className="px-4 py-2 bg-purple-500/20 border border-purple-500/50 rounded-full text-purple-400 text-sm font-medium flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Administrador
                </span>
              </div>

              {/* Bleyber ID */}
              <div className="flex items-center gap-2 text-blue-400 mt-4">
                <Award className="w-5 h-5" />
                <span className="font-mono font-semibold">{profile.bleyderId}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Columna derecha - Información detallada */}
        <div className="lg:col-span-2 space-y-6">
          {/* Información de contacto */}
          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6">
            <h3 className="text-white text-xl font-bold mb-4">Información de Contacto</h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-gray-400 text-sm">Email</p>
                  <p className="text-white">{profile.email}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Estadísticas */}
          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6">
            <h3 className="text-white text-xl font-bold mb-4">Estadísticas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-slate-800/50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Calendar className="w-6 h-6 text-green-400" />
                  <h4 className="text-gray-400 text-sm">Miembro desde</h4>
                </div>
                <p className="text-white text-xl font-bold">
                  {new Date(profile.createdAt).toLocaleDateString("es-ES", {
                    year: "numeric",
                    month: "long",
                    day: "numeric"
                  })}
                </p>
              </div>

              <div className="bg-slate-800/50 rounded-lg p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Shield className="w-6 h-6 text-purple-400" />
                  <h4 className="text-gray-400 text-sm">Nivel de acceso</h4>
                </div>
                <p className="text-white text-xl font-bold">Administrador Total</p>
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6">
            <h3 className="text-white text-xl font-bold mb-4">Acciones Rápidas</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button
                onClick={() => router.push('/events')}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h4 className="text-blue-400 font-semibold mb-1">Ver Torneos</h4>
                <p className="text-gray-400 text-sm">Explora los próximos torneos</p>
              </button>

              <button
                onClick={() => router.push('/ranking')}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h4 className="text-blue-400 font-semibold mb-1">Ranking</h4>
                <p className="text-gray-400 text-sm">Consulta tu posición</p>
              </button>

              <button 
                onClick={() => router.push("/admin/events")}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h4 className="text-blue-400 font-semibold mb-1">Gestionar Eventos</h4>
                <p className="text-gray-400 text-sm">Crear y administrar eventos</p>
              </button>

              <button 
                onClick={() => router.push("/admin/users")}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h4 className="text-blue-400 font-semibold mb-1">Gestionar Usuarios</h4>
                <p className="text-gray-400 text-sm">Administrar usuarios y roles</p>
              </button>

              <button
                onClick={() => router.push("/admin/rankings")}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h4 className="text-blue-400 font-semibold mb-1">Rankings Personalizados</h4>
                <p className="text-gray-400 text-sm">Administrar rankings custom</p>
              </button>

              {/* Configuración quick action removed as requested */}
              
            </div>
          </div>
        </div>
      </div>

      {/* Información adicional (oculta) */}
    </div>
  );
}
