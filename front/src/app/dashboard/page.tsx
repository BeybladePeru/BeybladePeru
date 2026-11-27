"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getProfile, logout, updateProfile } from "@/lib/services/auth";
import { Loader2, LogOut, User, Trophy, Calendar, Award, Home, ArrowLeft, Shield } from "lucide-react";
import { AvatarUpload } from "@/components/profile/avatar-upload";
import { Modal } from "@/components/ui";
import { getRankByPoints } from "@/lib/utils/rank-utils";
import { toApiError } from "@/lib/utils/error-utils";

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
  accumulatedGlobalPoints: number;
  bonusPoints: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState({ nickname: "", firstName: "", lastName: "", email: "" });
  const [saving, setSaving] = useState(false);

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

        const userData = await getProfile();
        setProfile(userData);
      } catch (caught) {
        const err = toApiError(caught);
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

  const openEdit = () => {
    if (!profile) return;
    setFormState({ nickname: profile.nickname, firstName: profile.firstName, lastName: profile.lastName, email: profile.email });
    setIsEditing(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormState(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const updated = await updateProfile(formState);
      setProfile(updated);
      setIsEditing(false);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al actualizar perfil");
    } finally {
      setSaving(false);
    }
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
              {/* Avatar with upload */}
              <AvatarUpload 
                currentAvatarUrl={profile.avatarUrl}
                nickname={profile.nickname}
                onAvatarChange={handleAvatarChange}
                size="md"
              />

              {/* User Info */}
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-2">
                  <h1 className="text-white text-2xl md:text-3xl font-bold">{profile.nickname}</h1>
                  {profile.role === "ADMIN" && (
                    <span className="px-2 md:px-3 py-1 bg-purple-500/20 border border-purple-500/50 rounded text-purple-400 text-xs md:text-sm whitespace-nowrap">
                      Admin
                    </span>
                  )}
                </div>

                <p className="text-gray-400 mb-1">
                  {profile.firstName} {profile.lastName}
                </p>
                <p className="text-gray-500 text-sm mb-3">{profile.email}</p>

                {/* Rango calculado a partir de los puntos acumulados */}
                {(() => {
                  const rank = getRankByPoints(
                    (profile.accumulatedGlobalPoints || 0) + (profile.bonusPoints || 0)
                  );
                  return (
                    <span
                      className={`inline-flex items-center gap-1 text-sm px-3 py-1 rounded border mb-3 ${rank.bgColor} ${rank.borderColor} ${rank.textColor}`}
                    >
                      <Shield className="w-4 h-4 shrink-0" />
                      {rank.name}
                    </span>
                  );
                })()}

                <div className="flex items-center gap-2 text-blue-400">
                  {/* Bleyder ID eliminado del perfil visual */}
                </div>
                  <div className="mt-4">
                    <button
                      onClick={openEdit}
                      className="px-3 py-2 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 text-blue-400"
                    >
                      Editar perfil
                    </button>
                  </div>
                  </div>
            </div>
          </div>

          {/* Stats: mostrar sólo 'Miembro desde' (contadores removidos) */}
          <div className="grid grid-cols-1 md:grid-cols-1 gap-4 mb-6">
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
              <button
                onClick={() => router.push('/events')}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h3 className="text-blue-400 font-semibold mb-1">Ver Torneos</h3>
                <p className="text-gray-400 text-sm">Explora los próximos torneos</p>
              </button>

              <button
                onClick={() => router.push('/ranking')}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h3 className="text-blue-400 font-semibold mb-1">Ranking</h3>
                <p className="text-gray-400 text-sm">Consulta tu posición</p>
              </button>

              <button
                onClick={openEdit}
                className="p-4 bg-blue-500/10 border border-blue-500/50 rounded hover:bg-blue-500/20 transition-colors text-left"
              >
                <h3 className="text-blue-400 font-semibold mb-1">Configuración</h3>
                <p className="text-gray-400 text-sm">Edita tu perfil</p>
              </button>
            </div>
          </div>
        </div>
      </main>

      <Modal isOpen={isEditing} onClose={() => setIsEditing(false)} title="Editar perfil" maxWidth="md">
        {error && <p className="text-red-400 mb-2">{error}</p>}
        <form className="grid grid-cols-1 gap-4" onSubmit={async (e) => { e.preventDefault(); await handleSave(); }}>
          <div>
            <label className="block text-gray-400 text-sm mb-1">Nickname</label>
            <input name="nickname" value={formState.nickname} onChange={handleFormChange} className="w-full p-2 bg-slate-800 border border-blue-600/20 rounded text-white" required minLength={3} />
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-1">Nombre</label>
            <input name="firstName" value={formState.firstName} onChange={handleFormChange} className="w-full p-2 bg-slate-800 border border-blue-600/20 rounded text-white" required minLength={2} />
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-1">Apellido</label>
            <input name="lastName" value={formState.lastName} onChange={handleFormChange} className="w-full p-2 bg-slate-800 border border-blue-600/20 rounded text-white" required minLength={2} />
          </div>

          <div>
            <label className="block text-gray-400 text-sm mb-1">Correo electrónico</label>
            <input name="email" type="email" value={formState.email} onChange={handleFormChange} className="w-full p-2 bg-slate-800 border border-blue-600/20 rounded text-white" required />
          </div>

          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setIsEditing(false)} className="px-3 py-2 bg-gray-800 border rounded text-gray-300">Cancelar</button>
            <button type="submit" disabled={saving} className="px-3 py-2 bg-blue-500 text-white rounded">{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
