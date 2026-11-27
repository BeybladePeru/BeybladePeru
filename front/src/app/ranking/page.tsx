"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "@/hooks/useSession";
import { PageLayout } from "@/components/layouts/PageLayout";
import { RankingTable } from "@/components/ranking/RankingTable";
import { ClanRankingTable } from "@/components/ranking/ClanRankingTable";
import { RankingCard } from "@/components/ranking/RankingCard";
import { LoadingState } from "@/components/ranking/LoadingState";
import { useLoadingState } from "@/hooks/useLoadingState";
import { globalRankingService, customRankingService } from "@/lib/services/ranking.service";
import type { RankingEntry as ServiceRankingEntry, ClanRankingEntry } from "@/lib/services/ranking.service";
import { getEvents } from "@/lib/services/events";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { Trophy, Award, Search } from "lucide-react";
import SearchBar from "@/components/ui/SearchBar";
import { matchesPositionQuery } from "@/lib/utils/search-utils";

type RankingEntry = ServiceRankingEntry;

interface CustomRanking {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}

// El endpoint de eventos devuelve `name`; algunos listados antiguos usan `title`
interface EventWithRanking {
  id: string | number;
  title?: string;
  name?: string;
  slug: string;
  date: string;
}

export default function RankingPage() {
  const { data: session } = useSession();
  const [activeTab, setActiveTab] = useState<"global" | "events" | "custom" | "clanes">("global");
  const [globalRanking, setGlobalRanking] = useState<RankingEntry[]>([]);
  const [clanRanking, setClanRanking] = useState<ClanRankingEntry[]>([]);
  const [customRankings, setCustomRankings] = useState<CustomRanking[]>([]);
  const [events, setEvents] = useState<EventWithRanking[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [eventsSearch, setEventsSearch] = useState("");
  const [filteredEvents, setFilteredEvents] = useState<EventWithRanking[]>([]);
  const [customSearch, setCustomSearch] = useState("");
  const [filteredCustomRankings, setFilteredCustomRankings] = useState<CustomRanking[]>([]);
  const { isLoading, executeAsync } = useLoadingState();

  useEffect(() => {
    loadRankingData();
  }, [activeTab]);

  useEffect(() => {
    setFilteredEvents(events);
  }, [events]);

  useEffect(() => {
    setFilteredCustomRankings(customRankings);
  }, [customRankings]);

  useEffect(() => {
    if (!eventsSearch.trim()) {
      setFilteredEvents(events);
      return;
    }
    const q = eventsSearch.toLowerCase().trim();
    setFilteredEvents(
      events.filter((ev) =>
        (ev.title || "").toLowerCase().includes(q) ||
        ev.slug.toLowerCase().includes(q)
      )
    );
  }, [eventsSearch, events]);

  useEffect(() => {
    if (!customSearch.trim()) {
      setFilteredCustomRankings(customRankings);
      return;
    }
    const q = customSearch.toLowerCase().trim();
    setFilteredCustomRankings(
      customRankings.filter((c) => c.name.toLowerCase().includes(q) || (c.description || "").toLowerCase().includes(q))
    );
  }, [customSearch, customRankings]);

  const loadRankingData = async () => {
    if (activeTab === "global") {
      await executeAsync(async () => {
        const data = await globalRankingService.getGlobalRanking();
        // Asegurar que la propiedad `profileImage` exista (mapeo desde avatarUrl u otras variantes)
        const { normalizeRankingItem } = await import("@/lib/utils/ranking-normalize");
        const normalized = (data || []).map((entry) => ({
          ...normalizeRankingItem(entry),
        }));

        // Ordenar por puntos y asignar posiciones
        const sortedData = normalized
          .sort((a, b) => (b.totalPoints || 0) - (a.totalPoints || 0))
          .map((entry, index: number) => ({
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
    } else if (activeTab === "clanes") {
      await executeAsync(async () => {
        const data = await globalRankingService.getClanRanking();
        setClanRanking(data || []);
        return data;
      });
    } else if (activeTab === "events") {
      await executeAsync(async () => {
        const data = await getEvents(true);
        setEvents(data);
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
      if (matchesPositionQuery(entry.position, searchTerm)) return true;
      
      return false;
    });
  }, [globalRanking, searchTerm]);

  return (
    <PageLayout>
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-blue-400 to-blue-600 text-transparent bg-clip-text">
              Rankings
            </span>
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
            Ranking por Formato
          </button>
          <button
            onClick={() => setActiveTab("clanes")}
            className={cn(
              "px-6 py-3 font-medium transition-all rounded-sm",
              activeTab === "clanes"
                ? THEME_CLASSES.BUTTON_TAB_ACTIVE
                : THEME_CLASSES.BUTTON_TAB_INACTIVE
            )}
          >
            Clanes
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
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="max-w-5xl mx-auto mb-2">
              <SearchBar value={eventsSearch} onChange={setEventsSearch} placeholder="Buscar eventos..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.length === 0 ? (
                <div className={cn("col-span-full text-center py-20", THEME_CLASSES.TEXT_TERTIARY)}>
                  No hay eventos con ranking disponibles
                </div>
              ) : (
                filteredEvents.map((event) => (
                  <RankingCard
                    key={event.id}
                    title={event.name || event.title || ""}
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
          </div>
        )}

        {/* Ranking de Clanes */}
        {activeTab === "clanes" && !isLoading && (
          <ClanRankingTable
            entries={clanRanking}
            emptyMessage="No hay clanes con puntos registrados"
          />
        )}

        {/* Rankings de Comunidades */}
        {activeTab === "custom" && !isLoading && (
          <div className="max-w-7xl mx-auto space-y-6">
            <div className="max-w-5xl mx-auto mb-2">
              <SearchBar value={customSearch} onChange={setCustomSearch} placeholder="Buscar comunidades..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCustomRankings.length === 0 ? (
                <div className={cn("col-span-full text-center py-20", THEME_CLASSES.TEXT_TERTIARY)}>
                  No hay rankings de comunidades disponibles
                </div>
              ) : (
                filteredCustomRankings.map((ranking) => (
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
          </div>
        )}
      </div>
    </PageLayout>
  );
}
