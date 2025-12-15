"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "@/hooks/useSession";
import { PageLayout } from "@/components/layouts/PageLayout";
import { RankingTable } from "@/components/ranking/RankingTable";
import { RankingCard } from "@/components/ranking/RankingCard";
import { LoadingState } from "@/components/ranking/LoadingState";
import { useLoadingState } from "@/hooks/useLoadingState";
import { globalRankingService, customRankingService } from "@/lib/services/ranking.service";
import { getEvents } from "@/lib/services/events";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Trophy, Award, Search } from "lucide-react";

interface RankingEntry {
  position: number;
  userId: string;
  nickname: string;
  profileImage: string | null;
  bleyderId?: string;
  totalPoints: number;
  eventsPlayed: number;
  customRankingPoints: number;
}

interface CustomRanking {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

interface EventWithRanking {
  id: string;
  title: string;
  slug: string;
  date: string;
}

export default function RankingPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"global" | "events" | "custom">("global");
  const [globalRanking, setGlobalRanking] = useState<RankingEntry[]>([]);
  const [customRankings, setCustomRankings] = useState<CustomRanking[]>([]);
  const [events, setEvents] = useState<EventWithRanking[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const { isLoading, executeAsync } = useLoadingState();

  useEffect(() => {
    loadRankingData();
  }, [activeTab]);

  const loadRankingData = async () => {
    if (activeTab === "global") {
      await executeAsync(async () => {
        const data = await globalRankingService.getGlobalRanking();
        // Ordenar por puntos y asignar posiciones
        const sortedData = data
          .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
          .map((entry, index) => ({
            ...entry,
            position: index + 1
          }));
        setGlobalRanking(sortedData);
        return sortedData;
      });
    } else if (activeTab === "custom") {
      await executeAsync(async () => {
        const data = await customRankingService.getPublishedRankings();
        setCustomRankings(data);
        return data;
      });
    } else if (activeTab === "events") {
      await executeAsync(async () => {
        const data = await getEvents(true);
        setEvents(data as any);
        return data;
      });
    }
  };

  // Filtrar ranking según búsqueda
  const filteredRanking = useMemo(() => {
    if (!searchTerm.trim()) return globalRanking;
    
    const search = searchTerm.toLowerCase().trim();
    
    return globalRanking.filter((entry) => {
      // Buscar por nombre
      if (entry.nickname.toLowerCase().includes(search)) return true;
      
      // Buscar por posición (ej: "1", "1°", "primero")
      if (entry.position.toString() === search) return true;
      if (`${entry.position}°` === search) return true;
      
      return false;
    });
  }, [globalRanking, searchTerm]);

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className={cn("text-5xl font-bold mb-4", THEME_CLASSES.TEXT_PRIMARY)}>
            Rankings
          </h1>
          <p className={cn("text-lg", THEME_CLASSES.TEXT_SECONDARY)}>
            Los mejores bladers de la comunidad
          </p>
        </div>

        {/* Tabs */}
        <div className="flex justify-center mb-8 gap-2">
          <button
            onClick={() => setActiveTab("global")}
            className={cn(
              "px-6 py-3 font-medium transition-all rounded-sm",
              activeTab === "global" 
                ? THEME_CLASSES.BUTTON_TAB_ACTIVE 
                : THEME_CLASSES.BUTTON_TAB_INACTIVE
            )}
          >
            Ranking Global
          </button>
          <button
            onClick={() => setActiveTab("events")}
            className={cn(
              "px-6 py-3 font-medium transition-all rounded-sm",
              activeTab === "events" 
                ? THEME_CLASSES.BUTTON_TAB_ACTIVE 
                : THEME_CLASSES.BUTTON_TAB_INACTIVE
            )}
          >
            Por Evento
          </button>
          <button
            onClick={() => setActiveTab("custom")}
            className={cn(
              "px-6 py-3 font-medium transition-all rounded-sm",
              activeTab === "custom" 
                ? THEME_CLASSES.BUTTON_TAB_ACTIVE 
                : THEME_CLASSES.BUTTON_TAB_INACTIVE
            )}
          >
            Rankings Personalizados
          </button>
        </div>

        {/* Loading */}
        {isLoading && <LoadingState message="Cargando rankings..." />}

        {/* Ranking Global */}
        {activeTab === "global" && !isLoading && (
          <div className="space-y-6">
            {/* Barra de búsqueda */}
            <div className="max-w-5xl mx-auto">
              <div className="relative">
                <Search className={cn("absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5", THEME_CLASSES.TEXT_TERTIARY)} />
                <input
                  type="text"
                  placeholder="Buscar por nombre o posición..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className={THEME_CLASSES.INPUT_BASE + " pl-12"}
                />
              </div>
              {searchTerm && (
                <p className={cn("text-sm mt-2", THEME_CLASSES.TEXT_TERTIARY)}>
                  {filteredRanking.length} {filteredRanking.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}
                </p>
              )}
            </div>

            <RankingTable 
              entries={filteredRanking}
              emptyMessage="No se encontraron jugadores"
            />
          </div>
        )}

        {/* Rankings por Evento */}
        {activeTab === "events" && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {events.length === 0 ? (
              <div className={cn("col-span-full text-center py-20", THEME_CLASSES.TEXT_TERTIARY)}>
                No hay eventos con ranking disponibles
              </div>
            ) : (
              events.map((event: any) => (
                <RankingCard
                  key={event.id}
                  title={event.name || event.title}
                  subtitle={new Date(event.date).toLocaleDateString("es-PE", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  href={`/ranking/events/${event.slug}`}
                  icon={Trophy}
                  iconLabel="Ver ranking"
                />
              ))
            )}
          </div>
        )}

        {/* Rankings Personalizados */}
        {activeTab === "custom" && !isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {customRankings.length === 0 ? (
              <div className={cn("col-span-full text-center py-20", THEME_CLASSES.TEXT_TERTIARY)}>
                No hay rankings personalizados disponibles
              </div>
            ) : (
              customRankings.map((ranking) => (
                <RankingCard
                  key={ranking.id}
                  title={ranking.name}
                  subtitle={ranking.description || undefined}
                  href={`/ranking/custom/${ranking.slug}`}
                  icon={Award}
                  iconLabel="Ver ranking"
                />
              ))
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
