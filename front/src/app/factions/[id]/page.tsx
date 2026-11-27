/**
 * Página de detalle de facción
 * 
 * Muestra información detallada, estadísticas y actividad de una facción
 */

"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { PageLayout } from "@/components/layouts/PageLayout";
import { FactionActivityFeed } from "@/components/factions/FactionActivityFeed";
import { LoadingState } from "@/components/ranking/LoadingState";
import { Button } from "@/components/ui/Button";
import { factionService } from "@/lib/services/faction.service";
import type { Faction, FactionStats } from "@/types/faction";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { getFactionConfig } from "@/lib/utils/faction-utils";
import { Shield, Users, Trophy, ArrowLeft, Calendar, TrendingUp } from "lucide-react";
import Image from "next/image";
import { toApiError } from "@/lib/utils/error-utils";

export default function FactionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const factionId = parseInt(params.id as string);

  const [faction, setFaction] = useState<Faction | null>(null);
  const [stats, setStats] = useState<FactionStats | null>(null);
  const [activeTab, setActiveTab] = useState<"activity" | "stats">("activity");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (factionId) {
      loadFactionData();
    }
  }, [factionId]);

  const loadFactionData = async () => {
    try {
      setIsLoading(true);
      const [factionData, statsData] = await Promise.all([
        factionService.getFactionById(factionId),
        factionService.getFactionStats(factionId),
      ]);
      setFaction(factionData);
      setStats(statsData);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al cargar facción");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="min-h-screen py-20 flex items-center justify-center">
          <LoadingState />
        </div>
      </PageLayout>
    );
  }

  if (error || !faction) {
    return (
      <PageLayout>
        <div className="min-h-screen py-20 px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg mb-6">
              <p className="text-red-400">{error || "Facción no encontrada"}</p>
            </div>
            <Button variant="secondary" onClick={() => router.push("/factions")}>
              Volver a Facciones
            </Button>
          </div>
        </div>
      </PageLayout>
    );
  }

  const config = getFactionConfig(faction.type);
  const colors = { main: config.color, bg: config.bgGradient };
  const FactionIcon = config.icon;

  return (
    <PageLayout>
      <div className="min-h-screen py-20 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Botón volver */}
          <Button
            variant="ghost"
            icon={ArrowLeft}
            onClick={() => router.push("/factions")}
            className="mb-6"
          >
            Volver a Facciones
          </Button>

          {/* Header con info de facción */}
          <div
            className={cn(THEME_CLASSES.CARD_BASE, "p-8 mb-8")}
            style={{ boxShadow: `0 0 30px ${colors.main}20` }}
          >
            <div className={cn("absolute inset-0 bg-gradient-to-br to-transparent opacity-30", colors.bg)} />
            
            <div className="relative z-10">
              <div className="flex items-center gap-6 mb-6">
                <div
                  className="p-6 rounded-lg border-2"
                  style={{
                    backgroundColor: `${colors.main}20`,
                    borderColor: colors.main,
                  }}
                >
                  <FactionIcon className="w-16 h-16" style={{ color: colors.main }} />
                </div>
                <div className="flex-1">
                  <h1 className="text-4xl font-bold text-white mb-2">{faction.name}</h1>
                  <p className={THEME_CLASSES.TEXT_TERTIARY}>{faction.type}</p>
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Trophy className="w-5 h-5 text-yellow-400" />
                    <span className="text-sm text-gray-400">Puntos Totales</span>
                  </div>
                  <p className="text-3xl font-bold text-white">
                    {stats?.stats.totalPoints.toLocaleString() ?? 0}
                  </p>
                </div>

                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-gray-400">Miembros</span>
                  </div>
                  <p className="text-3xl font-bold text-white">
                    {stats?.stats.totalMembers ?? 0}
                  </p>
                </div>

                <div className="bg-black/20 p-4 rounded-lg border border-white/10">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-5 h-5 text-green-400" />
                    <span className="text-sm text-gray-400">Eventos</span>
                  </div>
                  <p className="text-3xl font-bold text-white">
                    {stats?.stats.totalEvents ?? 0}
                  </p>
                </div>
              </div>

              {/* Temporada */}
              <div className="mt-6 pt-6 border-t border-white/10 flex items-center gap-2 text-sm text-gray-400">
                <Calendar className="w-4 h-4" />
                <span>Temporada actual desde: {new Date(faction.seasonStartDate).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-6">
            <button
              onClick={() => setActiveTab("activity")}
              className={cn(
                "px-6 py-3 rounded-lg font-medium transition-all",
                activeTab === "activity"
                  ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                  : THEME_CLASSES.BUTTON_TAB_INACTIVE
              )}
            >
              Actividad Reciente
            </button>
            <button
              onClick={() => setActiveTab("stats")}
              className={cn(
                "px-6 py-3 rounded-lg font-medium transition-all",
                activeTab === "stats"
                  ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                  : THEME_CLASSES.BUTTON_TAB_INACTIVE
              )}
            >
              Top Contribuidores
            </button>
          </div>

          {/* Contenido de tabs */}
          {activeTab === "activity" ? (
            <FactionActivityFeed factionId={factionId} limit={30} />
          ) : (
            <div className="space-y-3">
              {stats?.topContributors && stats.topContributors.length > 0 ? (
                stats.topContributors.map((contributor, index) => (
                  <div key={contributor.user?.id ?? index} className={cn(THEME_CLASSES.CARD_BASE, "p-4")}>
                    <div className="flex items-center gap-4">
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2"
                        style={{
                          backgroundColor: `${colors.main}20`,
                          borderColor: colors.main,
                          color: colors.main,
                        }}
                      >
                        #{index + 1}
                      </div>

                      {contributor.user?.avatarUrl ? (
                        <Image
                          src={contributor.user.avatarUrl}
                          alt={contributor.user.nickname}
                          width={48}
                          height={48}
                          className="rounded-full"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                          <Users className="w-6 h-6 text-gray-500" />
                        </div>
                      )}

                      <div className="flex-1">
                        <h4 className="font-semibold text-white">{contributor.user?.nickname}</h4>
                        <p className="text-sm text-gray-400">ID: {contributor.user?.bleyderId}</p>
                      </div>

                      <div className="text-right">
                        <p className="text-2xl font-bold text-yellow-400">{contributor.totalPoints}</p>
                        <p className="text-xs text-gray-500">puntos</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className={cn(THEME_CLASSES.CARD_BASE, "p-8 text-center")}>
                  <Trophy className="w-12 h-12 text-gray-600 mx-auto mb-3" />
                  <p className={THEME_CLASSES.TEXT_TERTIARY}>
                    No hay contribuidores aún
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
