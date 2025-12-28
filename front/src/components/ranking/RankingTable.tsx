/**
 * Componente RankingTable - Componente reutilizable para tablas de ranking
 * Principio DRY: Una sola implementación usada en múltiples páginas
 */

import { Trophy, Medal, Award } from "lucide-react";
import { getPositionColor } from "@/lib/utils/ranking-utils";
import { PlayerHoverCard } from "./PlayerHoverCard";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";

interface RankingEntry {
  position: number;
  userId: string;
  nickname: string;
  profileImage: string | null;
  bleyderId?: string;
  points?: number;
  totalPoints?: number;
  email?: string | null;
  eventsPlayed?: number;
  customRankingPoints?: number;
}

interface RankingTableProps {
  entries: RankingEntry[];
  emptyMessage?: string;
}

export function RankingTable({ 
  entries,
  emptyMessage = "No hay datos de ranking disponibles" 
}: RankingTableProps) {
  
  const getPositionIcon = (position: number) => {
    if (position === 1) return <Trophy className="w-5 h-5" />;
    if (position === 2) return <Medal className="w-5 h-5" />;
    if (position === 3) return <Award className="w-5 h-5" />;
    return null;
  };

  return (
    <div className={cn(THEME_CLASSES.CARD_BASE, "overflow-hidden max-w-5xl mx-auto")}>
      <div className="overflow-x-auto scrollbar-thin scrollbar-thumb-blue-600 scrollbar-track-slate-800" style={{ WebkitOverflowScrolling: 'touch' }}>
        <table className="w-full min-w-[600px]">
          <thead className={cn(THEME_CLASSES.BG_BLACK_ALPHA, THEME_CLASSES.BORDER_BLUE, "border-b")}>
            <tr>
              <th className={cn("px-4 sm:px-6 py-4 text-left text-xs sm:text-sm font-semibold uppercase tracking-wider", THEME_CLASSES.TEXT_ACCENT)}>
                Posición
              </th>
              <th className={cn("px-4 sm:px-6 py-4 text-left text-xs sm:text-sm font-semibold uppercase tracking-wider", THEME_CLASSES.TEXT_ACCENT)}>
                Jugador
              </th>
              <th className={cn("px-4 sm:px-6 py-4 text-center text-xs sm:text-sm font-semibold uppercase tracking-wider", THEME_CLASSES.TEXT_ACCENT)}>
                Puntaje
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-600/10">
            {entries.length === 0 ? (
              <tr>
                <td colSpan={3} className={cn("px-4 sm:px-6 py-12 text-center", THEME_CLASSES.TEXT_TERTIARY)}>
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              entries.map((entry, index) => (
                <tr key={entry.userId} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className={cn("flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-sm font-bold text-sm sm:text-base", getPositionColor(entry.position || index + 1))}>
                      {getPositionIcon(entry.position || index + 1) || `${entry.position || index + 1}°`}
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {entry.profileImage ? (
                        <img
                          src={entry.profileImage}
                          alt={entry.nickname}
                          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-blue-500/30 mr-3 sm:mr-4 flex-shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-700 border-2 border-blue-500/30 flex items-center justify-center mr-3 sm:mr-4 flex-shrink-0">
                          <span className={cn("font-bold text-base sm:text-lg", THEME_CLASSES.TEXT_ACCENT)}>
                            {entry.nickname.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <PlayerHoverCard
                        userId={entry.userId}
                        nickname={entry.nickname}
                        profileImage={entry.profileImage}
                        beybladeId={entry.bleyderId}
                        totalPoints={entry.points ?? entry.totalPoints}
                        eventsPlayed={entry.eventsPlayed}
                        email={entry.email}
                      >
                        <span className={cn("font-semibold text-sm sm:text-lg cursor-pointer transition-colors", THEME_CLASSES.TEXT_PRIMARY, THEME_CLASSES.TEXT_ACCENT_HOVER)}>
                          {entry.nickname}
                        </span>
                      </PlayerHoverCard>
                    </div>
                  </td>
                  <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex flex-col items-center">
                      <span className={cn("text-xl sm:text-2xl font-bold", THEME_CLASSES.TEXT_ACCENT)}>
                        {entry.points ?? entry.totalPoints ?? 0}
                      </span>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
