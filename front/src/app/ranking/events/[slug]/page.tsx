"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { PageLayout } from "@/components/layouts/PageLayout";
import { RankingTable } from "@/components/ranking/RankingTable";
import { LoadingState } from "@/components/ranking/LoadingState";
import { useLoadingState } from "@/hooks/useLoadingState";
import { eventResultService } from "@/lib/services/ranking.service";
import { getEventBySlug } from "@/lib/services/events";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import type { Event } from "@/types/event";
import { ArrowLeft, Calendar, MapPin } from "lucide-react";
import SearchBar from "@/components/ui/SearchBar";
import { matchesPositionQuery } from "@/lib/utils/search-utils";

interface RankingEntry {
  position: number;
  userId: string;
  nickname: string;
  profileImage: string | null;
  bleyderId?: string;
  points?: number;
  totalPoints?: number;
  eventsPlayed?: number;
  customRankingPoints?: number;
}

export default function EventRankingPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [event, setEvent] = useState<Event | null>(null);
  const [ranking, setRanking] = useState<RankingEntry[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRanking, setFilteredRanking] = useState<RankingEntry[]>([]);
  const { isLoading, executeAsync } = useLoadingState();

  useEffect(() => {
    loadEventRanking();
  }, [slug]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredRanking(ranking);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const filtered = ranking.filter((r) =>
      r.nickname.toLowerCase().includes(q) ||
      (r.bleyderId || "").toLowerCase().includes(q) ||
      r.position.toString() === q || matchesPositionQuery(r.position, q)
    );
    setFilteredRanking(filtered);
  }, [searchQuery, ranking]);

  const loadEventRanking = async () => {
    await executeAsync(async () => {
      const eventData = await getEventBySlug(slug);
      setEvent(eventData);

      const rankingData = await eventResultService.getEventRanking(eventData.id.toString());
      // Transformar y ordenar datos
      const transformedData = rankingData.map((item: any) => ({
        position: item.position,
        userId: item.user.id.toString(),
        nickname: item.user.nickname,
        profileImage: item.user.avatarUrl,
        bleyderId: item.user.bleyderId,
        points: item.points,
        totalPoints: item.points
      }));
      
      const sortedData = transformedData
        .sort((a, b) => (b.points || 0) - (a.points || 0))
        .map((entry, index) => ({
          ...entry,
          position: index + 1
        }));
      setRanking(sortedData);
      return sortedData;
    });
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-16">
          <LoadingState message="Cargando ranking del evento..." />
        </div>
      </PageLayout>
    );
  }

  if (!event) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="text-center py-20">
            <p className={cn("text-lg", THEME_CLASSES.TEXT_TERTIARY)}>
              Evento no encontrado
            </p>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="mb-12">
          <a 
            href="/ranking" 
            className={cn("inline-flex items-center gap-2 mb-6", THEME_CLASSES.LINK_ACCENT)}
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a Rankings
          </a>
          <h1 className={cn("text-5xl font-bold mb-4", THEME_CLASSES.TEXT_PRIMARY)}>
            {event.name}
          </h1>
          <div className={cn("flex flex-wrap gap-4", THEME_CLASSES.TEXT_SECONDARY)}>
            <div className="flex items-center gap-2">
              <Calendar className={cn("w-5 h-5", THEME_CLASSES.TEXT_ACCENT)} />
              <span>
                {new Date(event.date).toLocaleDateString("es-PE", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className={cn("w-5 h-5", THEME_CLASSES.TEXT_ACCENT)} />
              <span>{event.location}</span>
            </div>
          </div>
        </div>

        {/* Ranking Table */}
        <div className="max-w-5xl mx-auto mb-6">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Buscar participantes... (ej: 1°)" />
        </div>
        <RankingTable 
          entries={filteredRanking}
          emptyMessage="No hay resultados disponibles para este evento"
        />
      </div>
    </PageLayout>
  );
}
