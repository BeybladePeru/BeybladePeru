/**
 * ClanActivityTimeline - Timeline de actividad del clan
 * 
 * Similar a FactionActivityFeed pero para clanes
 */

"use client";

import { useState, useEffect } from "react";
import { Trophy, Calendar, User2 } from "lucide-react";
import { clanService } from "@/lib/services/clan.service";
import type { ClanActivityLog } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";
import Image from "next/image";
import { toApiError } from "@/lib/utils/error-utils";

interface ClanActivityTimelineProps {
  clanId: number;
  limit?: number;
}

export function ClanActivityTimeline({ clanId, limit = 20 }: ClanActivityTimelineProps) {
  const [activities, setActivities] = useState<ClanActivityLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadActivities();
  }, [clanId, limit]);

  const loadActivities = async () => {
    try {
      setIsLoading(true);
      const data = await clanService.getClanActivity(clanId, limit);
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
    <div className="relative">
      {/* Línea de timeline */}
      <div className="absolute left-5 top-8 bottom-8 w-0.5 bg-gradient-to-b from-blue-500/50 via-blue-500/30 to-transparent"></div>

      <div className="space-y-4">
        {activities.map((activity, index) => (
          <div key={activity.id} className="relative pl-12">
            {/* Punto de timeline */}
            <div className="absolute left-0 top-4 w-10 h-10 rounded-full bg-blue-500/20 border-2 border-blue-500 flex items-center justify-center">
              <Trophy className="w-5 h-5 text-blue-400" />
            </div>

            {/* Card de actividad */}
            <div className={`${THEME_CLASSES.CARD_BASE} p-4`}>
              <div className="flex items-start gap-3">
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
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1">
                      <p className={THEME_CLASSES.TEXT_SECONDARY}>
                        <span className="font-medium text-white">
                          {activity.user?.nickname}
                        </span>
                        {" "}aportó{" "}
                        <span className="font-bold text-yellow-400">
                          +{activity.points}
                        </span>
                        {" "}puntos al clan
                      </p>
                    </div>

                    {/* Badge de puntos */}
                    <div className="flex-shrink-0 px-2 py-1 bg-yellow-500/20 border border-yellow-500/40 rounded-full">
                      <span className="text-yellow-400 font-bold text-sm">
                        +{activity.points}
                      </span>
                    </div>
                  </div>

                  {/* Evento */}
                  {activity.event && (
                    <p className="text-sm text-gray-400 mb-2">
                      <Calendar className="w-3 h-3 inline mr-1" />{activity.event.name}
                    </p>
                  )}

                  {/* Fecha */}
                  <div className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>{new Date(activity.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
