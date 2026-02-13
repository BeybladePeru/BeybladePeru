/**
 * FactionCard - Card para mostrar información de una facción
 * 
 * Principio: Reutilizable para listados y rankings
 * Patrón: Composition con hover effects
 */

import { Shield, Users, Trophy } from "lucide-react";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import type { Faction } from "@/types/faction";

interface FactionCardProps {
  faction: Faction;
  rank?: number;
  showStats?: boolean;
  onClick?: () => void;
}

const FACTION_COLORS = {
  NORTE: { main: "#3B82F6", bg: "from-blue-500/20", border: "border-blue-500/40" },
  CENTRO: { main: "#10B981", bg: "from-green-500/20", border: "border-green-500/40" },
  SUR: { main: "#EF4444", bg: "from-red-500/20", border: "border-red-500/40" },
};

export function FactionCard({ faction, rank, showStats = true, onClick }: FactionCardProps) {
  const colors = FACTION_COLORS[faction.type];
  const isClickable = !!onClick;

  return (
    <div
      className={cn(
        "relative overflow-hidden p-6",
        THEME_CLASSES.CARD_BASE,
        isClickable && "cursor-pointer hover:border-opacity-60 transition-all duration-300",
        isClickable && "hover:transform hover:scale-102",
        colors.border
      )}
      onClick={onClick}
      style={{
        boxShadow: `0 0 20px ${colors.main}20`,
      }}
    >
      {/* Gradiente de fondo */}
      <div
        className={cn(
          "absolute inset-0 bg-gradient-to-br to-transparent opacity-50",
          colors.bg
        )}
      />

      {/* Badge de ranking */}
      {rank && (
        <div
          className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl border-2"
          style={{
            backgroundColor: `${colors.main}30`,
            borderColor: colors.main,
            color: colors.main,
          }}
        >
          #{rank}
        </div>
      )}

      {/* Contenido */}
      <div className="relative z-10">
        {/* Icono y nombre */}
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
            <h3 className="text-2xl font-bold text-white">{faction.name}</h3>
            <p className="text-sm text-gray-400">{faction.type}</p>
          </div>
        </div>

        {/* Estadísticas */}
        {showStats && (
          <div className="grid grid-cols-2 gap-4">
            {/* Puntos */}
            <div className="bg-black/20 p-4 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-gray-400 font-medium">Puntos</span>
              </div>
              <p className="text-2xl font-bold text-white">{faction.accumulatedPoints.toLocaleString()}</p>
            </div>

            {/* Miembros */}
            <div className="bg-black/20 p-4 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-gray-400 font-medium">Miembros</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {faction.memberCount ?? faction._count?.members ?? 0}
              </p>
            </div>
          </div>
        )}

        {/* Temporada */}
        <div className="mt-4 pt-4 border-t border-white/10">
          <p className="text-xs text-gray-500">
            Temporada actual desde: {new Date(faction.seasonStartDate).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  );
}
