/**
 * Página de Facciones - Ranking de facciones
 * 
 * Muestra las 3 facciones con su ranking de puntos
 * Permite ver detalles y actividad de cada facción
 */

"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { PageLayout } from "@/components/layouts/PageLayout";
import { FactionSelectionModal } from "@/components/factions/FactionSelectionModal";
import { LoadingState } from "@/components/ranking/LoadingState";
import { factionService } from "@/lib/services/faction.service";
import type { Faction, FactionStats } from "@/types/faction";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Shield, Trophy, Info, Users } from "lucide-react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { toApiError } from "@/lib/utils/error-utils";

export default function FactionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [factions, setFactions] = useState<Faction[]>([]);
  const [factionsStats, setFactionsStats] = useState<Record<number, FactionStats>>({});
  const [hoveredFactionId, setHoveredFactionId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showFactionModal, setShowFactionModal] = useState(false);

  useEffect(() => {
    loadFactions();
  }, []);

  useEffect(() => {
    // Mostrar modal de selección si el usuario está autenticado pero no tiene facción
    if (status === "authenticated" && session?.user && !session.user.factionId) {
      setShowFactionModal(true);
    }
  }, [status, session]);

  const loadFactions = async () => {
    try {
      setIsLoading(true);
      const data = await factionService.getFactionRanking();
      setFactions(data);
      
      // Cargar estadísticas de cada facción en paralelo
      const statsPromises = data.map(faction => 
        factionService.getFactionStats(faction.id)
          .catch(() => null)
      );
      const statsResults = await Promise.all(statsPromises);
      
      // Crear mapa de stats por ID
      const statsMap: Record<number, FactionStats> = {};
      data.forEach((faction, index) => {
        if (statsResults[index]) {
          statsMap[faction.id] = statsResults[index]!;
        }
      });
      setFactionsStats(statsMap);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al cargar facciones");
    } finally {
      setIsLoading(false);
    }
  };

  const handleFactionSuccess = () => {
    setShowFactionModal(false);
    // Recargar la página para actualizar la sesión
    window.location.reload();
  };

  return (
    <PageLayout>
      {/* Modal de selección de facción */}
      <FactionSelectionModal
        isOpen={showFactionModal}
        onSuccess={handleFactionSuccess}
      />

      <div className="min-h-screen py-20 px-4">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 text-transparent bg-clip-text">
                Facciones
              </span>
            </h1>
            <p className={cn("text-xl max-w-2xl mx-auto", THEME_CLASSES.TEXT_TERTIARY)}>
              Tres facciones representativas del país. Únete a una y compite por la gloria.
            </p>
          </div>

          {/* Info importante */}
          <div className="mb-12 p-6 bg-blue-500/10 border border-blue-500/30 rounded-lg max-w-3xl mx-auto">
            <div className="flex gap-4">
              <Info className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
              <div className="text-sm text-gray-300 space-y-2">
                <p className="font-medium text-blue-300">¿Cómo funcionan las facciones?</p>
                <ul className="space-y-1 list-disc list-inside text-gray-400">
                  <li>Cada usuario debe pertenecer a una facción</li>
                  <li>Las facciones acumulan los puntos de todos sus miembros ganados en eventos</li>
                  <li>Puedes cambiar de facción solo después de 1 año</li>
                  <li>Los puntos se resetean anualmente en una nueva temporada</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Loading state */}
          {isLoading && (
            <div className="text-center py-20">
              <LoadingState />
            </div>
          )}

          {/* Error state */}
          {error && (
            <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg max-w-2xl mx-auto">
              <p className="text-red-400 text-center">{error}</p>
            </div>
          )}

          {/* Ranking de facciones */}
          {!isLoading && !error && (
            <>
              {/* Título de ranking */}
              <div className="flex items-center justify-center gap-3 mb-16">
                <Trophy className="w-8 h-8 text-yellow-400" />
                <h2 className="text-3xl font-bold text-white">Ranking de Facciones</h2>
              </div>

              {/* Verificar si hay puntos acumulados */}
              {(() => {
                const hasPointsAccumulated = factions.some(f => f.accumulatedPoints > 0);
                const maxPoints = Math.max(...factions.map(f => f.accumulatedPoints), 1);

                // Reordenar para mostrar: 2do, 1ro (centro), 3ro
                const orderedFactions = factions.length >= 3 
                  ? [factions[1], factions[0], factions[2]]
                  : factions;

                return (
                  <>
                    {/* Podium visual con barras verticales */}
                    <div className="max-w-6xl mx-auto mb-16 px-4">
                      <div className="flex items-end justify-center gap-12 min-h-[500px]">
                        {orderedFactions.map((faction, displayIndex) => {
                          const actualIndex = factions.findIndex(f => f.id === faction.id);
                          const rank = actualIndex + 1;
                          
                          const config = {
                            NORTE: { 
                              color: "#60a5fa", 
                              borderColor: "#3b82f6",
                              gradient: "from-blue-500/70 via-blue-600/60 to-blue-700/70",
                              glow: "rgba(59, 130, 246, 0.3)"
                            },
                            CENTRO: { 
                              color: "#34d399", 
                              borderColor: "#10b981",
                              gradient: "from-emerald-500/70 via-emerald-600/60 to-emerald-700/70",
                              glow: "rgba(16, 185, 129, 0.3)"
                            },
                            SUR: { 
                              color: "#f87171", 
                              borderColor: "#ef4444",
                              gradient: "from-rose-500/70 via-rose-600/60 to-rose-700/70",
                              glow: "rgba(239, 68, 68, 0.3)"
                            },
                          }[faction.type] || { 
                            color: "#9ca3af", 
                            borderColor: "#6b7280",
                            gradient: "from-gray-500/70 to-gray-700/70",
                            glow: "rgba(107, 114, 128, 0.3)"
                          };

                          // Calcular altura de la barra
                          const percentage = hasPointsAccumulated 
                            ? (faction.accumulatedPoints / maxPoints) * 100 
                            : 0;
                          
                          // Alturas base: 1ro más alto, 2do y 3ro más bajos
                          const baseHeight = rank === 1 ? 400 : rank === 2 ? 320 : 280;
                          const barHeight = hasPointsAccumulated 
                            ? Math.max((percentage / 100) * baseHeight, 80)
                            : 0;

                          const isWinner = rank === 1 && hasPointsAccumulated && faction.accumulatedPoints > 0;

                          return (
                            <div 
                              key={faction.id}
                              className="flex flex-col items-center gap-4 cursor-pointer relative"
                              onMouseEnter={() => setHoveredFactionId(faction.id)}
                              onMouseLeave={() => setHoveredFactionId(null)}
                              style={{ flex: displayIndex === 1 ? '0 0 180px' : '0 0 150px' }}
                            >
                              <div 
                                className="group"
                                onClick={() => router.push(`/factions/${faction.id}`)}
                              >
                              {/* Icono de escudo flotante arriba */}
                              <div 
                                className={`relative w-16 h-16 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110 border-3 ${
                                  isWinner ? 'animate-pulse-glow' : ''
                                }`}
                                style={{
                                  backgroundColor: `${config.color}15`,
                                  borderColor: config.borderColor,
                                  borderWidth: '3px',
                                  boxShadow: `0 4px 20px ${config.glow}`,
                                }}
                              >
                                <Shield 
                                  className="w-7 h-7" 
                                  style={{ color: config.borderColor }}
                                />
                                
                                {/* Badge de ranking superpuesto */}
                                {hasPointsAccumulated && (
                                  <div 
                                    className="absolute -top-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm border-2 bg-slate-900"
                                    style={{
                                      borderColor: config.borderColor,
                                      color: config.borderColor,
                                    }}
                                  >
                                    #{rank}
                                  </div>
                                )}
                              </div>

                              {/* Barra vertical animada */}
                              <div 
                                className={`relative w-full rounded-t-2xl overflow-hidden transition-all duration-1000 ease-out group-hover:scale-105 ${
                                  barHeight === 0 ? 'opacity-30' : 'opacity-100'
                                }`}
                                style={{ 
                                  height: barHeight === 0 ? '60px' : `${barHeight}px`,
                                  minHeight: barHeight === 0 ? '60px' : '80px',
                                  border: `2px solid ${config.borderColor}40`,
                                }}
                              >
                                {/* Gradiente de fondo elegante */}
                                <div 
                                  className={`absolute inset-0 bg-gradient-to-t ${config.gradient}`}
                                  style={{
                                    boxShadow: barHeight > 0 
                                      ? `0 -10px 40px ${config.glow}, inset 0 0 40px ${config.glow}`
                                      : 'none',
                                  }}
                                />

                                {/* Efecto de brillo vertical sutil */}
                                {barHeight > 0 && (
                                  <div 
                                    className="absolute inset-0 opacity-20"
                                    style={{
                                      background: `linear-gradient(180deg, transparent, ${config.color}, transparent)`,
                                      animation: 'shimmer-vertical 4s infinite',
                                    }}
                                  />
                                )}

                                {/* Puntos grandes en el centro */}
                                {barHeight > 0 && (
                                  <div className="absolute inset-0 flex flex-col items-center justify-center p-4">
                                    <p className={`font-black text-white drop-shadow-lg ${
                                      isWinner ? 'text-5xl' : 'text-3xl'
                                    }`}>
                                      {faction.accumulatedPoints.toLocaleString()}
                                    </p>
                                    <p className="text-xs text-white/80 font-medium mt-1">pts</p>
                                  </div>
                                )}

                                {/* Mensaje cuando no hay puntos */}
                                {barHeight === 0 && (
                                  <div className="absolute inset-0 flex items-center justify-center">
                                    <p className="text-xs text-gray-500 font-medium">Sin puntos</p>
                                  </div>
                                )}

                                {/* Efecto de partículas para el ganador */}
                                {isWinner && (
                                  <>
                                    <div className="absolute top-4 left-4 w-1.5 h-1.5 bg-yellow-400/60 rounded-full animate-ping" />
                                    <div className="absolute top-8 right-6 w-1.5 h-1.5 bg-yellow-300/60 rounded-full animate-ping" style={{ animationDelay: '0.5s' }} />
                                    <div className="absolute bottom-12 left-6 w-1.5 h-1.5 bg-yellow-400/60 rounded-full animate-ping" style={{ animationDelay: '1s' }} />
                                  </>
                                )}
                              </div>

                              {/* Info de la facción debajo */}
                              <div className="text-center space-y-2 mt-2">
                                <h3 className="text-xl font-bold text-white group-hover:text-blue-300 transition-colors">
                                  {faction.name}
                                </h3>
                                <div className="flex items-center justify-center gap-2 text-gray-400">
                                  <Users className="w-4 h-4" />
                                  <span className="text-sm">
                                    {faction.memberCount ?? faction._count?.members ?? 0} miembros
                                  </span>
                                </div>

                                {/* Badge especial para el ganador */}
                                {isWinner && (
                                  <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 rounded-full border border-yellow-500/40">
                                    <Trophy className="w-3 h-3 text-yellow-400" />
                                    <span className="text-yellow-400 font-bold text-xs">
                                      Facción Líder
                                    </span>
                                  </div>
                                )}
                              </div>
                              </div>

                              {/* Sección expandible de Top 3 Contribuidores */}
                              <div 
                                className={`overflow-hidden transition-all duration-500 ease-out ${
                                  hoveredFactionId === faction.id ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                                }`}
                              >
                                {factionsStats[faction.id]?.topContributors?.length > 0 && (
                                  <div 
                                    className="mt-6 p-6 rounded-xl border-2 backdrop-blur-sm"
                                    style={{
                                      backgroundColor: `${config.color}15`,
                                      borderColor: `${config.color}40`,
                                      boxShadow: `0 8px 32px ${config.glow}`
                                    }}
                                  >
                                    <div className="flex items-center gap-2 mb-5">
                                      <Trophy className="w-5 h-5" style={{ color: config.borderColor }} />
                                      <h4 className="font-bold text-white text-base">Top Contribuidores</h4>
                                    </div>
                                    
                                    <div className="space-y-3">
                                      {factionsStats[faction.id].topContributors.slice(0, 3).map((contributor, idx) => (
                                        <div 
                                          key={contributor.user.id}
                                          className="flex items-center gap-4 p-3 rounded-lg transition-transform hover:scale-105"
                                          style={{
                                            backgroundColor: `${config.color}20`,
                                            border: `1px solid ${config.color}30`
                                          }}
                                        >
                                          {/* Posición */}
                                          <div 
                                            className="w-8 h-8 rounded-full flex items-center justify-center font-black text-sm flex-shrink-0"
                                            style={{ 
                                              backgroundColor: config.color,
                                              color: 'white',
                                              boxShadow: `0 4px 12px ${config.glow}`
                                            }}
                                          >
                                            #{idx + 1}
                                          </div>

                                          {/* Avatar */}
                                          <div 
                                            className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 ring-2"
                                            style={{ borderColor: config.borderColor }}
                                          >
                                            {contributor.user.avatarUrl ? (
                                              <Image 
                                                src={contributor.user.avatarUrl} 
                                                alt={contributor.user.nickname}
                                                fill
                                                className="object-cover"
                                                sizes="40px"
                                              />
                                            ) : (
                                              <div 
                                                className="w-full h-full flex items-center justify-center text-base font-bold"
                                                style={{ 
                                                  backgroundColor: config.color,
                                                  color: 'white'
                                                }}
                                              >
                                                {contributor.user.nickname.substring(0, 1).toUpperCase()}
                                              </div>
                                            )}
                                          </div>

                                          {/* Info */}
                                          <div className="flex-1 min-w-0">
                                            <p className="font-bold text-white truncate text-sm">
                                              {contributor.user.nickname}
                                            </p>
                                            <p className="text-xs text-gray-400 truncate">
                                              {contributor.user.bleyderId}
                                            </p>
                                          </div>

                                          {/* Puntos */}
                                          <div className="text-right flex-shrink-0">
                                            <p 
                                              className="font-black text-xl"
                                              style={{ color: config.borderColor }}
                                            >
                                              {contributor.totalPoints}
                                            </p>
                                            <p className="text-[10px] text-gray-400 font-medium">puntos</p>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Información de temporada */}
                    {factions[0] && (
                      <div className={cn(THEME_CLASSES.CARD_BASE, "p-6 text-center max-w-2xl mx-auto")}>
                        <p className={THEME_CLASSES.TEXT_TERTIARY}>
                          <span className="font-medium text-white">Temporada actual:</span>
                          {" "}Comenzó el {new Date(factions[0].seasonStartDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-gray-500 mt-2">
                          Los puntos se resetean anualmente para dar inicio a una nueva temporada
                        </p>
                      </div>
                    )}
                  </>
                );
              })()}
            </>
          )}
        </div>
      </div>
    </PageLayout>
  );
}
