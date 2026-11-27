/**
 * Admin - Detalle de Facción
 * 
 * Muestra el listado de usuarios de una facción específica
 * Permite eliminar usuarios de la facción
 */

"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Shield, Users, ArrowLeft, Trash2, Mail, Calendar } from "lucide-react";
import { userService, type User } from "@/lib/services/user.service";
import { factionService } from "@/lib/services/faction.service";
import type { Faction } from "@/types/faction";
import { Button } from "@/components/ui/Button";
import { notify } from "@/lib/services/notification.service";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { getFactionConfig } from "@/lib/utils/faction-utils";
import { toApiError } from "@/lib/utils/error-utils";

export default function FactionDetailPage() {
  const router = useRouter();
  const params = useParams();
  const factionId = Number(params.id);

  const [faction, setFaction] = useState<Faction | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, [factionId]);

  const loadData = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      router.push("/auth/login");
      return;
    }

    setIsLoading(true);
    try {
      const [factionData, usersData] = await Promise.all([
        factionService.getFactionById(factionId),
        userService.getUsersByFaction(factionId, token),
      ]);

      setFaction(factionData);
      setUsers(usersData);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al cargar datos");
      notify.error("Error al cargar datos de la facción");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveFromFaction = async (userId: number, nickname: string) => {
    notify.confirm({
      title: "Eliminar de facción",
      message: `¿Estás seguro de remover a "${nickname}" de la facción ${faction?.name}? El usuario quedará sin facción.`,
      confirmText: "Eliminar",
      onConfirm: async () => {
        const token = localStorage.getItem("auth_token");
        if (!token) return;

        try {
          await userService.removeFromFaction(userId, token);
          notify.success("Usuario removido de la facción correctamente");
          loadData();
        } catch (error) {
          console.error("Error al remover usuario:", error);
          notify.error("Error al remover usuario de la facción");
        }
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando...</p>
        </div>
      </div>
    );
  }

  if (error || !faction) {
    return (
      <div className="p-4 md:p-8">
        <Button
          variant="ghost"
          icon={ArrowLeft}
          onClick={() => router.back()}
          className="mb-6"
        >
          Volver
        </Button>
        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400">{error || "Facción no encontrada"}</p>
        </div>
      </div>
    );
  }

  const config = getFactionConfig(faction.type);
  const colors = { main: config.color, border: config.borderColor };

  return (
    <div className="p-4 md:p-8">
      {/* Botón de volver */}
      <Button
        variant="ghost"
        icon={ArrowLeft}
        onClick={() => router.back()}
        className="mb-6"
      >
        Volver
      </Button>

      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div
            className="p-3 rounded-lg border-2"
            style={{
              backgroundColor: `${colors.main}20`,
              borderColor: colors.main,
            }}
          >
            <Shield className="w-8 h-8" style={{ color: colors.main }} />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-white">{faction.name}</h1>
            <p className="text-gray-400">Gestión de miembros de la facción</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className={cn(THEME_CLASSES.CARD_BASE, "p-4")}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Miembros Totales</p>
                <p className="text-2xl font-bold text-white">
                  {faction._count?.members ?? users.length}
                </p>
              </div>
              <Users className="w-10 h-10 text-blue-400/50" />
            </div>
          </div>

          <div className={cn(THEME_CLASSES.CARD_BASE, "p-4")}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Puntos Acumulados</p>
                <p className="text-2xl font-bold" style={{ color: colors.main }}>
                  {faction.accumulatedPoints.toLocaleString()}
                </p>
              </div>
              <Shield className="w-10 h-10" style={{ color: `${colors.main}50` }} />
            </div>
          </div>

          <div className={cn(THEME_CLASSES.CARD_BASE, "p-4")}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Temporada Inicio</p>
                <p className="text-lg font-medium text-white">
                  {new Date(faction.seasonStartDate).toLocaleDateString("es-PE")}
                </p>
              </div>
              <Calendar className="w-10 h-10 text-green-400/50" />
            </div>
          </div>
        </div>
      </div>

      {/* Tabla de usuarios */}
      <div className={cn(THEME_CLASSES.CARD_BASE, "overflow-hidden")}>
        <div className="p-6 border-b border-blue-600/20">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Users className="w-5 h-5" />
            Miembros de la Facción
          </h2>
        </div>

        {users.length === 0 ? (
          <div className="p-12 text-center">
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No hay usuarios en esta facción</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            {/* Header */}
            <div className="grid grid-cols-10 gap-4 px-6 py-4 bg-slate-800/50 border-b border-blue-600/20 text-sm font-semibold text-gray-300 min-w-[700px]">
              <div className="col-span-3">Usuario</div>
              <div className="col-span-4">Email</div>
              <div className="col-span-1">Puntos</div>
              <div className="col-span-2">Acciones</div>
            </div>

            {/* Filas */}
            <div className="divide-y divide-blue-600/10">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="grid grid-cols-10 gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors min-w-[700px]"
                >
                  {/* Usuario */}
                  <div className="col-span-3 flex items-center gap-3">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.nickname}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    ) : (
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-sm"
                        style={{
                          background: `linear-gradient(135deg, ${colors.main}, ${colors.border})`,
                        }}
                      >
                        {user.nickname.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-white font-medium truncate">{user.nickname}</p>
                    </div>
                  </div>

                  {/* Email */}
                  <div className="col-span-4 flex items-center">
                    <div className="flex items-center gap-2 text-gray-300 min-w-0">
                      <Mail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <span className="truncate">{user.email}</span>
                    </div>
                  </div>

                  {/* Puntos */}
                  <div className="col-span-1 flex items-center">
                    <span className="text-white font-semibold">{user.points}</span>
                  </div>

                  {/* Acciones */}
                  <div className="col-span-2 flex items-center gap-2">
                    <button
                      onClick={() => handleRemoveFromFaction(user.id, user.nickname)}
                      className="p-2 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
                      title="Remover de facción"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
