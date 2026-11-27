/**
 * FactionActivityFeed - Feed de actividad de una facción
 * 
 * Muestra historial de puntos ganados por miembros
 * Principio: Single Responsibility - Solo renderiza actividad
 */

"use client";

import { useState, useEffect } from "react";
import { Trophy, Calendar, User2 } from "lucide-react";
import { factionService } from "@/lib/services/faction.service";
import type { FactionActivityLog } from "@/types/faction";
import { THEME_CLASSES } from "@/lib/constants/theme";
import Image from "next/image";
import { toApiError } from "@/lib/utils/error-utils";

interface FactionActivityFeedProps {
  factionId: number;
  limit?: number;
}

export function FactionActivityFeed({ factionId, limit = 20 }: FactionActivityFeedProps) {
  const [activities, setActivities] = useState<FactionActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadActivities();
  }, [factionId, limit]);

  const loadActivities = async () => {
    try {
      setIsLoading(true);
      const data = await factionService.getFactionActivity(factionId, limit);
      setActivities(data);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al cargar actividad");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(5)].map((_, i) => (
          <div key={i} className={`${THEME_CLASSES.CARD_BASE} p-4 animate-pulse`}>
            <div className="h-4 bg-slate-800 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-slate-800 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  if (activities.length === 0) {
    return (
      <div className={`${THEME_CLASSES.CARD_BASE} p-8 text-center`}>
        <Trophy className="w-12 h-12 text-gray-600 mx-auto mb-3" />
        <p className={THEME_CLASSES.TEXT_TERTIARY}>
          No hay actividad registrada aún
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {activities.map((activity) => (
        <div
          key={activity.id}
          className={`${THEME_CLASSES.CARD_BASE} p-4 hover:border-blue-400/40 transition-all`}
        >
          <div className="flex items-start gap-4">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {activity.user?.avatarUrl ? (
                <Image
                  src={activity.user.avatarUrl}
                  alt={activity.user.nickname}
                  width={40}
                  height={40}
                  className="rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center">
                  <User2 className="w-5 h-5 text-gray-500" />
                </div>
              )}
            </div>

            {/* Contenido */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className={THEME_CLASSES.TEXT_SECONDARY}>
                    <span className="font-medium text-white">
                      {activity.user?.nickname}
                    </span>
                    {activity.points >= 0 ? " ganó " : " perdió "}
                    <span className={`font-bold ${activity.points >= 0 ? "text-yellow-400" : "text-red-400"}`}>
                      {activity.points >= 0 ? "+" : ""}{activity.points}
                    </span>
                    {" "}puntos
                  </p>
                  {activity.event && (
                    <p className="text-sm text-gray-400 mt-1">
                      En: {activity.event.name}
                    </p>
                  )}
                </div>

                <div className="flex-shrink-0 px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: activity.points >= 0 ? "rgb(234 179 8 / 0.2)" : "rgb(239 68 68 / 0.2)",
                    border: `1px solid ${activity.points >= 0 ? "rgb(234 179 8 / 0.4)" : "rgb(239 68 68 / 0.4)"}`,
                  }}
                >
                  <span className={`font-bold text-sm ${activity.points >= 0 ? "text-yellow-400" : "text-red-400"}`}>
                    {activity.points >= 0 ? "+" : ""}{activity.points}
                  </span>
                </div>
              </div>

              {/* Fecha */}
              <div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>{new Date(activity.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
