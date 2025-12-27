"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { PageLayout } from "@/components/layouts/PageLayout";
import { RankingTable } from "@/components/ranking/RankingTable";
import { LoadingState } from "@/components/ranking/LoadingState";
import { useLoadingState } from "@/hooks/useLoadingState";
import { customRankingService } from "@/lib/services/ranking.service";
import { THEME_CLASSES, cn } from "@/lib/constants/theme";
import { ArrowLeft } from "lucide-react";
import SearchBar from "@/components/ui/SearchBar";
import { matchesPositionQuery } from "@/lib/utils/search-utils";

interface RankingEntry {
  position: number;
  userId: string;
  nickname: string;
  profileImage: string | null;
  bleyderId?: string;
  points: number;
}

interface CustomRanking {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  participants: RankingEntry[];
}

export default function CustomRankingPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [ranking, setRanking] = useState<CustomRanking | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredParticipants, setFilteredParticipants] = useState<RankingEntry[]>([]);
  const { isLoading, executeAsync } = useLoadingState();

  useEffect(() => {
    loadCustomRanking();
  }, [slug]);

  useEffect(() => {
    if (!ranking) return;
    if (!searchQuery.trim()) {
      setFilteredParticipants(ranking.participants);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    const filtered = ranking.participants.filter((p, idx) =>
      p.nickname.toLowerCase().includes(q) || matchesPositionQuery(p.position, q)
    );
    setFilteredParticipants(filtered);
  }, [searchQuery, ranking]);

  const loadCustomRanking = async () => {
    await executeAsync(async () => {
      const data = await customRankingService.getRankingBySlug(slug);
      // Usar totalPoints (puntaje de la comunidad: eventos de esta comunidad + bonusPoints)
      const sortedParticipants = data.participants
        .sort((a: any, b: any) => b.totalPoints - a.totalPoints)
        .map((p: any, index: number) => ({
          position: index + 1,
          userId: p.userId,
          nickname: p.user.nickname,
          profileImage: p.user.profileImage,
          points: p.totalPoints, // Puntaje de la comunidad
        }));
      const result = { ...data, participants: sortedParticipants };
      setRanking(result);
      return result;
    });
  };

  if (isLoading) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-16">
          <LoadingState message="Cargando ranking..." />
        </div>
      </PageLayout>
    );
  }

  if (!ranking) {
    return (
      <PageLayout>
        <div className="container mx-auto px-4 py-16">
          <div className="text-center py-20">
            <p className={cn("text-lg", THEME_CLASSES.TEXT_TERTIARY)}>
              Ranking no encontrado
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
            {ranking.name}
          </h1>
          {ranking.description && (
            <p className={cn("text-lg", THEME_CLASSES.TEXT_SECONDARY)}>
              {ranking.description}
            </p>
          )}
        </div>

        {/* Ranking Table */}
        <div className="mb-6">
            <div className="max-w-5xl mx-auto">
              <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Buscar participantes... (ej: 1°)" />
            </div>
        </div>
        <RankingTable 
          entries={filteredParticipants}
          emptyMessage="No hay participantes en este ranking"
        />
      </div>
    </PageLayout>
  );
}
