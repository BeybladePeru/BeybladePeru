/**
 * Admin - Gestión de Facciones
 * 
 * Permite a los admins ver estadísticas y resetear temporadas
 */

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { FactionCard } from "@/components/factions/FactionCard";
import { factionService } from "@/lib/services/faction.service";
import { notify } from "@/lib/services/notification.service";
import type { Faction } from "@/types/faction";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Shield, RefreshCw } from "lucide-react";
import { toApiError } from "@/lib/utils/error-utils";

export default function AdminFactionsPage() {
  const router = useRouter();
  const [factions, setFactions] = useState<Faction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [isResetting, setIsResetting] = useState(false);

  useEffect(() => {
    loadFactions();
  }, []);

  const loadFactions = async () => {
    try {
      setIsLoading(true);
      const data = await factionService.getFactionRanking();
      setFactions(data);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al cargar facciones");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetSeason = () => {
    notify.confirm({
      title: "Resetear temporada",
      message:
        "¿Estás seguro? Esto pondrá los puntos de todas las facciones a 0 y reiniciará la temporada. Esta acción no se puede deshacer.",
      confirmText: "Resetear",
      onConfirm: async () => {
        try {
          setIsResetting(true);
          const token = localStorage.getItem("auth_token");
          if (!token) {
            notify.warning("Debes iniciar sesión");
            return;
          }
          await factionService.resetSeason(token);
          await loadFactions();
          notify.success("Temporada reseteada correctamente");
        } catch (caught) {
          const err = toApiError(caught);
          notify.error(err.response?.data?.error || "Error al resetear temporada");
        } finally {
          setIsResetting(false);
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
          <h1 className="text-3xl font-bold text-white">Gestión de Facciones</h1>
        </div>
        <div className="flex items-center justify-between">
          <p className={THEME_CLASSES.TEXT_TERTIARY}>
            Gestiona las facciones e integrantes.
          </p>
          <Button
            variant="danger"
            size="sm"
            onClick={handleResetSeason}
            isLoading={isResetting}
            disabled={isResetting}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Resetear Temporada
          </Button>
        </div>
      </div>

      {/* Loading/Error states */}
      {isLoading && (
        <div className="text-center py-12">
          <RefreshCw className="w-12 h-12 text-blue-400 animate-spin mx-auto mb-4" />
          <p className={THEME_CLASSES.TEXT_TERTIARY}>Cargando facciones...</p>
        </div>
      )}

      {error && (
        <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Lista de facciones */}
      {!isLoading && !error && (
        <>
          <h2 className="text-2xl font-bold text-white mb-6">Facciones Registradas</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {factions.map((faction, index) => (
              <FactionCard
                key={faction.id}
                faction={faction}
                rank={index + 1}
                showStats={true}
                onClick={() => router.push(`/admin/factions/${faction.id}`)}
              />
            ))}
          </div>

          {/* Info de temporada */}
          {factions[0] && (
            <div className={cn(THEME_CLASSES.CARD_BASE, "p-6 mt-12")}>
              <h3 className="font-bold text-white mb-3">Información de Temporada Actual</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="text-gray-400">Inicio de temporada:</span>
                  <p className="text-white font-medium">
                    {new Date(factions[0].seasonStartDate).toLocaleDateString("es-PE", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
                <div>
                  <span className="text-gray-400">Días transcurridos:</span>
                  <p className="text-white font-medium">
                    {Math.floor(
                      (Date.now() - new Date(factions[0].seasonStartDate).getTime()) /
                        (1000 * 60 * 60 * 24)
                    )}{" "}
                    días
                  </p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
