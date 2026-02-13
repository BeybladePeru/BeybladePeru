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
import { FactionCard } from "@/components/factions/FactionCard";
import { FactionSelectionModal } from "@/components/factions/FactionSelectionModal";
import { LoadingState } from "@/components/ranking/LoadingState";
import { factionService } from "@/lib/services/faction.service";
import type { Faction } from "@/types/faction";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Shield, Trophy, Info } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FactionsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [factions, setFactions] = useState<Faction[]>([]);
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
    } catch (err: any) {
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
            <div className="inline-block p-4 rounded-full bg-blue-500/10 border border-blue-500/30 mb-6">
              <Shield className="w-16 h-16 text-blue-400" />
            </div>
            <h1 className="text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-blue-400 to-blue-600 text-transparent bg-clip-text">
                Facciones de Perú
              </span>
            </h1>
            <p className={cn("text-xl max-w-2xl mx-auto", THEME_CLASSES.TEXT_TERTIARY)}>
              Tres facciones representan las regiones del país. Únete a una y compite por la gloria.
            </p>
          </div>

          {/* Info importante */}
          <div className="mb-12 p-6 bg-blue-500/10 border border-blue-500/30 rounded-lg max-w-3xl mx-auto">
            <div className="flex gap-4">
              <Info className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
              <div className="text-sm text-gray-300 space-y-2">
                <p className="font-medium text-blue-300">¿Cómo funcionan las facciones?</p>
                <ul className="space-y-1 list-disc list-inside text-gray-400">
                  <li>Cada usuario debe pertenecer a una facción (obligatorio)</li>
                  <li>Las facciones acumulan puntos de todos sus miembros en eventos</li>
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
              <div className="flex items-center justify-center gap-3 mb-8">
                <Trophy className="w-8 h-8 text-yellow-400" />
                <h2 className="text-3xl font-bold text-white">Ranking Actual</h2>
              </div>

              {/* Cards de facciones */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
                {factions.map((faction, index) => (
                  <div key={faction.id} className="relative">
                    {/* Efecto de ganador para el primero */}
                    {index === 0 && (
                      <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10">
                        <div className="px-4 py-2 bg-gradient-to-r from-yellow-500/20 to-yellow-600/20 border border-yellow-500/50 rounded-full backdrop-blur-sm">
                          <span className="text-yellow-400 font-bold text-sm flex items-center gap-2">
                            <Trophy className="w-4 h-4" />
                            1° Lugar
                          </span>
                        </div>
                      </div>
                    )}
                    <FactionCard
                      faction={faction}
                      rank={index + 1}
                      showStats={true}
                      onClick={() => router.push(`/factions/${faction.id}`)}
                    />
                  </div>
                ))}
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
          )}
        </div>
      </div>
    </PageLayout>
  );
}
