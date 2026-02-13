/**
 * Admin - Gestión de Facciones
 * 
 * Permite a los admins ver estadísticas y resetear temporadas
 */

"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { FactionCard } from "@/components/factions/FactionCard";
import { factionService } from "@/lib/services/faction.service";
import type { Faction } from "@/types/faction";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Shield, RefreshCw, AlertTriangle, Trophy } from "lucide-react";

export default function AdminFactionsPage() {
  const [factions, setFactions] = useState<Faction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isResetting, setIsResetting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadFactions();
  }, []);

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

  const handleResetSeason = async () => {
    if (
      !confirm(
        "⚠️ ADVERTENCIA: Esto reiniciará los puntos de TODAS las facciones a 0 y comenzará una nueva temporada. Esta acción NO se puede deshacer. ¿Continuar?"
      )
    ) {
      return;
    }

    if (!confirm("¿Estás COMPLETAMENTE seguro? Esta acción es irreversible.")) {
      return;
    }

    try {
      setIsResetting(true);
      const token = localStorage.getItem("auth_token");
      if (!token) throw new Error("No estás autenticado");

      await factionService.resetSeason(token);
      alert("✅ Temporada reseteada exitosamente. Se ha iniciado una nueva temporada.");
      await loadFactions();
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || "Error al resetear temporada");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-8 h-8 text-blue-400" />
          <h1 className="text-3xl font-bold text-white">Gestión de Facciones</h1>
        </div>
        <p className={THEME_CLASSES.TEXT_TERTIARY}>
          Administra las facciones del sistema y controla las temporadas
        </p>
      </div>

      {/* Botón de reseteo de temporada */}
      <div className="mb-8 p-6 bg-red-500/10 border border-red-500/30 rounded-lg">
        <div className="flex items-start gap-4">
          <AlertTriangle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="font-bold text-red-300 mb-2">Zona Peligrosa - Reseteo de Temporada</h3>
            <p className="text-sm text-gray-300 mb-4">
              Al resetear la temporada:
            </p>
            <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside mb-4">
              <li>Se reiniciarán a 0 los puntos acumulados de todas las facciones</li>
              <li>Se establecerá una nueva fecha de inicio de temporada</li>
              <li>El historial de actividad se mantendrá intacto</li>
              <li>Esta acción NO se puede deshacer</li>
            </ul>
            <Button
              variant="danger"
              icon={RefreshCw}
              onClick={handleResetSeason}
              disabled={isResetting}
              isLoading={isResetting}
            >
              {isResetting ? "Reseteando..." : "Resetear Temporada"}
            </Button>
          </div>
        </div>
      </div>

      {/* Estadísticas generales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-blue-400" />
            <span className="text-sm text-gray-400">Total Facciones</span>
          </div>
          <p className="text-3xl font-bold text-white">{factions.length}</p>
        </div>

        <div className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="w-5 h-5 text-yellow-400" />
            <span className="text-sm text-gray-400">Total Puntos</span>
          </div>
          <p className="text-3xl font-bold text-white">
            {factions.reduce((sum, f) => sum + f.accumulatedPoints, 0).toLocaleString()}
          </p>
        </div>

        <div className={cn(THEME_CLASSES.CARD_BASE, "p-6")}>
          <div className="flex items-center gap-3 mb-2">
            <Shield className="w-5 h-5 text-green-400" />
            <span className="text-sm text-gray-400">Total Miembros</span>
          </div>
          <p className="text-3xl font-bold text-white">
            {factions.reduce((sum, f) => sum + (f.memberCount ?? f._count?.members ?? 0), 0)}
          </p>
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {factions.map((faction, index) => (
              <FactionCard
                key={faction.id}
                faction={faction}
                rank={index + 1}
                showStats={true}
              />
            ))}
          </div>

          {/* Info de temporada */}
          {factions[0] && (
            <div className={cn(THEME_CLASSES.CARD_BASE, "p-6 mt-8")}>
              <h3 className="font-bold text-white mb-3">Información de Temporada Actual</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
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
