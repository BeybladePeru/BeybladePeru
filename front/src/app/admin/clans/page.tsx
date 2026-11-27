/**
 * Admin - Gestión de Clanes
 * 
 * Permite a los admins aprobar/rechazar solicitudes de clanes
 * y gestionar clanes existentes
 */

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { ClanCard } from "@/components/clans/ClanCard";
import { clanService } from "@/lib/services/clan.service";
import { notify } from "@/lib/services/notification.service";
import type { Clan } from "@/types/clan";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Shield, Check, X, Trash2, Clock, Users } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toApiError } from "@/lib/utils/error-utils";

export default function AdminClansPage() {
  const router = useRouter();
  const [pendingClans, setPendingClans] = useState<Clan[]>([]);
  const [approvedClans, setApprovedClans] = useState<Clan[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<"pending" | "approved">("pending");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("No estás autenticado");

      const [pending, approved] = await Promise.all([
        clanService.getClanRequests(token),
        clanService.getAllClans(),
      ]);

      setPendingClans(pending);
      setApprovedClans(approved);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al cargar clanes");
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveClan = async (clanId: number) => {
    notify.confirm({
      title: "Aprobar clan",
      message: "¿Aprobar este clan? El creador se convertirá en líder.",
      confirmText: "Aprobar",
      onConfirm: async () => {
        try {
          setIsProcessing(true);
          const token = localStorage.getItem("auth_token");
          if (!token) {
            notify.warning("Debes iniciar sesión");
            return;
          }

          await clanService.approveClan(clanId, token);
          await loadData();
          notify.success("Clan aprobado exitosamente");
        } catch (caught) {
          const err = toApiError(caught);
          notify.error(
            err.response?.data?.error || "Error al aprobar clan"
          );
        } finally {
          setIsProcessing(false);
        }
      },
    });
  };

  const handleRejectClan = async (clanId: number) => {
    notify.confirm({
      title: "Rechazar clan",
      message: "¿Rechazar este clan? Esta acción no se puede deshacer.",
      confirmText: "Rechazar",
      onConfirm: async () => {
        try {
          setIsProcessing(true);
          const token = localStorage.getItem("auth_token");
          if (!token) {
            notify.warning("Debes iniciar sesión");
            return;
          }

          await clanService.rejectClan(clanId, token);
          await loadData();
          notify.warning("Clan rechazado");
        } catch (caught) {
          const err = toApiError(caught);
          notify.error(
            err.response?.data?.error || "Error al rechazar clan"
          );
        } finally {
          setIsProcessing(false);
        }
      },
    });
  };

  const handleDeleteClan = async (clanId: number) => {
    notify.confirm({
      title: "ELIMINAR CLAN",
      message: "¿Estás COMPLETAMENTE seguro? Se eliminarán todos los miembros y datos. Esta acción es IRREVERSIBLE.",
      confirmText: "Sí, eliminar",
      onConfirm: async () => {
        try {
          setIsProcessing(true);
          const token = localStorage.getItem("auth_token");
          if (!token) {
            notify.warning("Debes iniciar sesión");
            return;
          }

          await clanService.deleteClan(clanId, token);
          await loadData();
          notify.success("Clan eliminado");
        } catch (caught) {
          const err = toApiError(caught);
          notify.error(
            err.response?.data?.error || "Error al eliminar clan"
          );
        } finally {
          setIsProcessing(false);
        }
      },
    });
  };

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold text-white">Gestión de Clanes</h1>
        </div>
        <p className={THEME_CLASSES.TEXT_TERTIARY}>
          Aprueba solicitudes de nuevos clanes y gestiona clanes existentes
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
          <div className="flex items-center gap-3 mb-2">
            <Clock className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-gray-400">Solicitudes Pendientes</span>
          </div>
          <p className="text-3xl font-bold text-white">{pendingClans.length}</p>
        </div>

        <div className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
          <div className="flex items-center gap-3 mb-2">
            <Check className="w-5 h-5 text-green-400" />
            <span className="text-sm text-gray-400">Clanes Aprobados</span>
          </div>
          <p className="text-3xl font-bold text-white">{approvedClans.length}</p>
        </div>

        <div className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
          <div className="flex items-center gap-3 mb-2">
            <Users className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-gray-400">Total Miembros</span>
          </div>
          <p className="text-3xl font-bold text-white">
            {approvedClans.reduce(
              (sum, c) => sum + (c._count?.members ?? c.members?.length ?? 0),
              0
            )}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <button
          onClick={() => setActiveTab("pending")}
          className={cn(
            "px-6 py-3 rounded-lg font-medium transition-all",
            activeTab === "pending"
              ? THEME_CLASSES.BUTTON_TAB_ACTIVE
              : THEME_CLASSES.BUTTON_TAB_INACTIVE
          )}
        >
          <Clock className="w-4 h-4 inline mr-2" />
          Solicitudes Pendientes
          {pendingClans.length > 0 && (
            <span className="ml-2 px-2 py-0.5 bg-yellow-500/20 border border-yellow-500/40 rounded-full text-xs">
              {pendingClans.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveTab("approved")}
          className={cn(
            "px-6 py-3 rounded-lg font-medium transition-all",
            activeTab === "approved"
              ? THEME_CLASSES.BUTTON_TAB_ACTIVE
              : THEME_CLASSES.BUTTON_TAB_INACTIVE
          )}
        >
          <Check className="w-4 h-4 inline mr-2" />
          Clanes Aprobados ({approvedClans.length})
        </button>
      </div>

      {/* Loading/Error */}
      {isLoading && (
        <div className="text-center py-12">
          <Shield className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className={THEME_CLASSES.TEXT_TERTIARY}>Cargando clanes...</p>
        </div>
      )}

      {error && (
        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg mb-6">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Contenido */}
      {!isLoading && !error && (
        <>
          {/* Solicitudes pendientes */}
          {activeTab === "pending" && (
            <div className="space-y-6">
              {pendingClans.length === 0 ? (
                <div className={cn(THEME_CLASSES.CARD_BASE, "p-12 text-center")}>
                  <Clock className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-xl font-semibold text-white mb-2">
                    No hay solicitudes pendientes
                  </p>
                  <p className={THEME_CLASSES.TEXT_TERTIARY}>
                    Todas las solicitudes han sido procesadas
                  </p>
                </div>
              ) : (
                pendingClans.map((clan) => {
                  const creator = clan.members?.[0];
                  return (
                    <div key={clan.id} className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
                      <div className="flex gap-6">
                        {/* Logo */}
                        <div className="flex-shrink-0">
                          {clan.logoUrl ? (
                            <Image
                              src={clan.logoUrl}
                              alt={clan.name}
                              width={80}
                              height={80}
                              className="rounded-lg border-2 border-blue-500/40"
                            />
                          ) : (
                            <div className="w-20 h-20 rounded-lg border-2 border-blue-500/40 bg-blue-500/20 flex items-center justify-center">
                              <Shield className="w-10 h-10 text-blue-400" />
                            </div>
                          )}
                        </div>

                        {/* Info */}
                        <div className="flex-1">
                          <h3 className="text-2xl font-bold text-white mb-2">{clan.name}</h3>
                          {clan.description && (
                            <p className="text-gray-300 mb-3">{clan.description}</p>
                          )}
                          
                          {creator && (
                            <div className="mb-4 p-3 bg-black/20 rounded-lg border border-white/10">
                              <p className="text-sm text-gray-400 mb-1">Solicitado por:</p>
                              <div className="flex items-center gap-2">
                                {creator.user?.avatarUrl && (
                                  <Image
                                    src={creator.user.avatarUrl}
                                    alt={creator.user.nickname}
                                    width={32}
                                    height={32}
                                    className="rounded-full"
                                  />
                                )}
                                <div>
                                  <p className="text-white font-medium">{creator.user?.nickname}</p>
                                  <p className="text-xs text-gray-500">{creator.user?.email}</p>
                                </div>
                              </div>
                            </div>
                          )}

                          <p className="text-xs text-gray-500 mb-4">
                            Solicitado: {new Date(clan.createdAt).toLocaleDateString()}
                          </p>

                          {/* Botones de acción */}
                          <div className="flex gap-3">
                            <Button
                              variant="success"
                              icon={Check}
                              onClick={() => handleApproveClan(clan.id)}
                              disabled={isProcessing}
                            >
                              Aprobar Clan
                            </Button>
                            <Button
                              variant="danger"
                              icon={X}
                              onClick={() => handleRejectClan(clan.id)}
                              disabled={isProcessing}
                            >
                              Rechazar
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Clanes aprobados */}
          {activeTab === "approved" && (
            <div className="space-y-6">
              {approvedClans.length === 0 ? (
                <div className={cn(THEME_CLASSES.CARD_BASE, "p-12 text-center")}>
                  <Shield className="w-16 h-16 text-gray-600 mx-auto mb-4" />
                  <p className="text-xl font-semibold text-white mb-2">No hay clanes aprobados</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {approvedClans.map((clan, index) => (
                    <div key={clan.id} className="relative">
                      <ClanCard
                        clan={clan}
                        rank={index + 1}
                        showStats={true}
                        onClick={() => router.push(`/clans/${clan.slug}`)}
                      />
                      {/* Botón eliminar - Posicionado arriba a la izquierda */}
                      <div className="absolute top-4 left-4 z-10">
                        <Button
                          variant="danger"
                          size="sm"
                          icon={Trash2}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteClan(clan.id);
                          }}
                          disabled={isProcessing}
                        >
                          Eliminar
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
