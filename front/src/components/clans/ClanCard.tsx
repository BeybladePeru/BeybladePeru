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

  // Colores y estilos para top 3
  const getTrophyStyle = (position: number) => {
    switch(position) {
      case 1:
        return "bg-yellow-500/20 border-yellow-500 text-yellow-400";
      case 2:
        return "bg-gray-400/20 border-gray-400 text-gray-300";
      case 3:
        return "bg-orange-600/20 border-orange-600 text-orange-500";
      default:
        return "";
    }
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden p-8",
        THEME_CLASSES.CARD_BASE,
        isClickable && "cursor-pointer transition-all duration-300",
        isClickable && "hover:border-blue-400/40 hover:transform hover:scale-102"
      )}
      onClick={onClick}
    >
      {/* Gradiente de fondo */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-50" />

      {/* Badge de ranking - Solo top 3 con trofeos */}
      {rank && rank <= 3 && (
        <div className={cn(
          "absolute top-4 right-4 w-14 h-14 rounded-full flex items-center justify-center border-2",
          getTrophyStyle(rank)
        )}>
          <Trophy className="w-7 h-7" />
        </div>
      )}

      {/* Contenido */}
      <div className="relative z-10">
        {/* Logo y nombre */}
        <div className="flex items-center gap-5 mb-5">
          <div className="relative">
            {clan.logoUrl ? (
              <Image
                src={clan.logoUrl}
                alt={clan.name}
                width={80}
                height={80}
                className="rounded-full border-2 border-blue-500/40 object-cover"
              />
            ) : (
              <div className="w-[80px] h-[80px] rounded-full border-2 border-blue-500/40 bg-blue-500/20 flex items-center justify-center">
                <Shield className="w-10 h-10 text-blue-400" />
              </div>
            )}
          </div>
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-white mb-1">{clan.name}</h3>
            {leader && (
              <div className="flex items-center gap-1 text-base text-gray-400">
                <Crown className="w-4 h-4 text-yellow-400" />
                <span>Líder: {leader.user?.nickname}</span>
              </div>
            )}
          </div>
        </div>

        {/* Descripción */}
        {clan.description && (
          <p className="text-base text-gray-400 mb-5 line-clamp-2">{clan.description}</p>
        )}

        {/* Estadísticas */}
        {showStats && (
          <div className="grid grid-cols-2 gap-5">
            {/* Puntos */}
            <div className="bg-black/20 p-4 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <span className="text-sm text-gray-400 font-medium">Puntos</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {clan.accumulatedPoints.toLocaleString()}
              </p>
            </div>

            {/* Miembros */}
            <div className="bg-black/20 p-4 rounded-lg border border-white/10">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-5 h-5 text-blue-400" />
                <span className="text-sm text-gray-400 font-medium">Miembros</span>
              </div>
              <p className="text-2xl font-bold text-white">
                {clan._count?.members ?? clan.members?.length ?? 0}
                <span className="text-base text-gray-500">/6</span>
              </p>
            </div>
          </div>
        )}

        {/* Fecha de creación */}
        <div className="mt-5 pt-5 border-t border-white/10">
          <span className="text-sm text-gray-500">
            Creado: {new Date(clan.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>
    </div>
  );
}
