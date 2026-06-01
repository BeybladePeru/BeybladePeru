/**
 * ClanRankingTable - Tabla de ranking de clanes ordenada por puntos acumulados.
 * Sigue el mismo patrón visual que RankingTable para mantener consistencia.
 */

import Link from "next/link";
import { Users } from "lucide-react";
import { getPositionColor } from "@/lib/utils/ranking-utils";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import type { ClanRankingEntry } from "@/lib/services/ranking.service";

interface ClanRankingTableProps {
  entries: ClanRankingEntry[];
  emptyMessage?: string;
}

export function ClanRankingTable({
  entries,
  emptyMessage = "No hay clanes con puntos registrados",
}: ClanRankingTableProps) {
  return (
    <div className={cn(THEME_CLASSES.CARD_BASE, "overflow-hidden max-w-5xl mx-auto")}>
      <div
        className="overflow-x-auto scrollbar-thin scrollbar-thumb-blue-600 scrollbar-track-slate-800"
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <table className="w-full min-w-[520px]">
          <thead className={cn(THEME_CLASSES.BG_BLACK_ALPHA, THEME_CLASSES.BORDER_BLUE, "border-b")}>
            <tr>
              <th
                className={cn(
                  "px-4 sm:px-6 py-4 text-left text-xs sm:text-sm font-semibold uppercase tracking-wider",
                  THEME_CLASSES.TEXT_ACCENT
                )}
              >
                Posicion
              </th>
              <th
                className={cn(
                  "px-4 sm:px-6 py-4 text-left text-xs sm:text-sm font-semibold uppercase tracking-wider",
                  THEME_CLASSES.TEXT_ACCENT
                )}
              >
                Clan
              </th>
              <th
                className={cn(
                  "px-4 sm:px-6 py-4 text-center text-xs sm:text-sm font-semibold uppercase tracking-wider",
                  THEME_CLASSES.TEXT_ACCENT
                )}
              >
                Miembros
              </th>
              <th
                className={cn(
                  "px-4 sm:px-6 py-4 text-center text-xs sm:text-sm font-semibold uppercase tracking-wider",
                  THEME_CLASSES.TEXT_ACCENT
                )}
              >
                Puntaje
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-blue-600/10">
            {entries.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className={cn("px-4 sm:px-6 py-12 text-center", THEME_CLASSES.TEXT_TERTIARY)}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              entries.map((entry, index) => {
                const position = index + 1;
                return (
                  <tr
                    key={entry.clanId}
                    className="hover:bg-slate-800/30 transition-colors"
                  >
                    {/* Posicion */}
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div
                        className={cn(
                          "flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-sm font-bold text-sm sm:text-base",
                          getPositionColor(position)
                        )}
                      >
                        {position}&#176;
                      </div>
                    </td>

                    {/* Clan */}
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3 sm:gap-4">
                        {entry.logoUrl ? (
                          <img
                            src={entry.logoUrl}
                            alt={entry.name}
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-blue-500/30 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-slate-700 border-2 border-blue-500/30 flex items-center justify-center flex-shrink-0">
                            <span
                              className={cn(
                                "font-bold text-base sm:text-lg",
                                THEME_CLASSES.TEXT_ACCENT
                              )}
                            >
                              {entry.name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <Link
                          href={`/clanes/${entry.slug}`}
                          className={cn(
                            "font-semibold text-sm sm:text-lg transition-colors",
                            THEME_CLASSES.TEXT_PRIMARY,
                            THEME_CLASSES.TEXT_ACCENT_HOVER
                          )}
                        >
                          {entry.name}
                        </Link>
                      </div>
                    </td>

                    {/* Miembros */}
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Users
                          className={cn("w-4 h-4", THEME_CLASSES.TEXT_TERTIARY)}
                        />
                        <span className={cn("text-sm font-medium", THEME_CLASSES.TEXT_SECONDARY)}>
                          {entry.memberCount}
                        </span>
                      </div>
                    </td>

                    {/* Puntaje */}
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-center">
                      <span
                        className={cn(
                          "text-xl sm:text-2xl font-bold",
                          THEME_CLASSES.TEXT_ACCENT
                        )}
                      >
                        {entry.totalPoints}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
