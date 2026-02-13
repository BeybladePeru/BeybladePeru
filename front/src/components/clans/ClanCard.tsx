/**
 * ClanCard - Card para mostrar información de un clan
 * 
 * Principio: Reutilizable para listados y rankings
 * Similar a FactionCard pero con info específica de clanes
 */

import { Shield, Users, Trophy, Crown } from "lucide-react";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import type { Clan } from "@/types/clan";
import Image from "next/image";

interface ClanCardProps {
  clan: Clan;
  rank?: number;
  showStats?: boolean;
  onClick?: () => void;
}

export function ClanCard({ clan, rank, showStats = true, onClick }: ClanCardProps) {
  const isClickable = !!onClick;
  const leader = clan.members?.find((m) => m.role === "LIDER");

  return (
    <div
      className={cn(
        "relative overflow-hidden p-6",
        THEME_CLASSES.CARD_BASE,
        isClickable && "cursor-pointer transition-all duration-300",
        isClickable && "hover:border-blue-400/40 hover:transform hover:scale-102"
      )}
      onClick={onClick}
    >
      {/* Gradiente de fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-50" />

      {/* Badge de ranking */}
      {rank && (
        <div className="absolute top-4 right-4 w-12 h-12 rounded-full flex items-center justify-center font-bold text-xl border-2 border-blue-500 bg-blue-500/20 text-blue-400">
          #{rank}
        </div>
      )}

      {/* Contenido */}
      <div className="relative z-10">
        {/* Logo y nombre */}
        <div className="flex items-center gap-4 mb-4">
          <div className="relative">
            {clan.logoUrl ? (
              <Image
                src={clan.logoUrl}
                alt={clan.name}
                width={60}
                height={60}
                className="rounded-lg border-2 border-blue-500/40"
              />
            ) : (
              <div className="w-[60px] h-[60px] rounded-lg border-2 border-blue-500/40 bg-blue-500/20 flex items-center justify-center">
                <Shield className="w-8 h-8 text-blue-400" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-bold text-white mb-1">{clan.name}</h3>
            {leader && (
              <div className="flex items-center gap-1 text-sm text-gray-400">
                <Crown className="w-3 h-3 text-yellow-400" />
                <span>Líder: {leader.user?.nickname}</span>
              </div>
            )}
          </div>
        </div>

        {/* Descripción */}
        {clan.description && (
          <p className="text-sm text-gray-400 mb-4 line-clamp-2">{clan.description}</p>
        )}

        {/* Estadísticas */}
        {showStats && (
          <div className="grid grid-cols-2 gap-4">
            {/* Puntos */}
            <div className="bg-black/20 p-3 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-4 h-4 text-yellow-400" />
                <span className="text-xs text-gray-400 font-medium">Puntos</span>
              </div>
              <p className="text-xl font-bold text-white">
                {clan.accumulatedPoints.toLocaleString()}
              </p>
            </div>

            {/* Miembros */}
            <div className="bg-black/20 p-3 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-blue-400" />
                <span className="text-xs text-gray-400 font-medium">Miembros</span>
              </div>
              <p className="text-xl font-bold text-white">
                {clan._count?.members ?? clan.members?.length ?? 0}
                <span className="text-sm text-gray-500">/6</span>
              </p>
            </div>
          </div>
        )}

        {/* Estado del clan */}
        <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
          <span className="text-xs text-gray-500">
            Creado: {new Date(clan.createdAt).toLocaleDateString()}
          </span>
          {clan.status === "APPROVED" && (
            <span className="px-2 py-1 bg-green-500/20 border border-green-500/40 rounded-full text-xs text-green-400 font-medium">
              Activo
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
