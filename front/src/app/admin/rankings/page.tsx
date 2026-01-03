"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLoadingState } from "@/hooks/useLoadingState";
import { customRankingService } from "@/lib/services/ranking.service";
import { Modal } from "@/components/ui/Modal";
import { RankingForm } from "@/components/forms/RankingForm";
import { Button } from "@/components/ui/Button";
import { Plus, Eye, EyeOff, Trash2, Settings, Award, Users } from "lucide-react";
import SearchBar from "@/components/ui/SearchBar";
import { notify } from "@/lib/services/notification.service";

interface CustomRanking {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isPublished: boolean;
  createdAt: string;
  _count?: {
    participants: number;
  };
}

export default function AdminRankingsPage() {
  const router = useRouter();
  const [rankings, setRankings] = useState<CustomRanking[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredRankings, setFilteredRankings] = useState<CustomRanking[]>([]);
  const { isLoading, executeAsync } = useLoadingState();
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    loadRankings();
  }, []);

  const loadRankings = async () => {
    await executeAsync(async () => {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const data = await customRankingService.getAllRankings(token);
      setRankings(data);
      setFilteredRankings(data);
      return data;
    });
  };

  // Filtrar rankings por búsqueda
  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredRankings(rankings);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    setFilteredRankings(
      rankings.filter((r) => r.name.toLowerCase().includes(q) || (r.description || "").toLowerCase().includes(q))
    );
  }, [searchQuery, rankings]);

  const createRanking = async (formData: { name: string; description: string; isPublished: boolean }) => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    
    await customRankingService.createRanking(formData, token);
    setShowCreateModal(false);
    loadRankings();
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    
    try {
      await customRankingService.updateRanking(id, { isPublished: !currentStatus }, token);
      loadRankings();
      notify.success(`Ranking ${!currentStatus ? 'publicado' : 'despublicado'} correctamente`);
    } catch (error) {
      console.error("Error actualizando ranking:", error);
      notify.error("Error al actualizar el estado del ranking");
    }
  };

  const deleteRanking = async (id: string, name: string) => {
    notify.confirm({
      title: "Eliminar ranking",
      message: `¿Estás seguro de eliminar el ranking "${name}"? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar",
      onConfirm: async () => {
        const token = localStorage.getItem("auth_token");
        if (!token) return;

        try {
          await customRankingService.deleteRanking(id, token);
          loadRankings();
          notify.success("Ranking eliminado correctamente");
        } catch (error) {
          console.error("Error eliminando ranking:", error);
          notify.error("Error al eliminar el ranking");
        }
      },
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando rankings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Award className="w-8 h-8 text-blue-400" />
          Rankings de Comunidades
        </h1>
        <p className="text-gray-400">
          Administra rankings de comunidades y sus participantes
        </p>
      </div>

      {/* Barra de acciones */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start mb-6">
        <div className="flex-1 min-w-0">
          <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Buscar rankings..." />
        </div>
        <div className="flex-shrink-0">
          <Button
            onClick={() => setShowCreateModal(true)}
            icon={Plus}
            size="lg"
          >
            Crear Ranking
          </Button>
        </div>
      </div>

      {/* Lista vacía */}
      {rankings.length === 0 && (
        <div className="text-center py-12">
          <Award className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400">No hay rankings creados</p>
        </div>
      )}

      {/* Lista de rankings */}
      <div className="grid gap-4">
        {filteredRankings.map((ranking) => (
          <div
            key={ranking.id}
            className="bg-slate-900 border border-blue-600/30 rounded-lg p-4 md:p-6 hover:border-blue-400/50 transition-colors"
          >
            <div className="flex flex-col md:flex-row md:items-start md:justify-between mb-4 gap-3">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-bold text-white">{ranking.name}</h3>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${
                      ranking.isPublished
                        ? "bg-green-500/20 text-green-300 border border-green-500/30"
                        : "bg-gray-500/20 text-gray-300 border border-gray-500/30"
                    }`}
                  >
                    {ranking.isPublished ? "Publicado" : "Borrador"}
                  </span>
                </div>
                {ranking.description && (
                  <p className="text-gray-400 text-sm mb-3">{ranking.description}</p>
                )}
                <div className="flex items-center gap-2 text-gray-400 text-sm">
                  <Users className="w-4 h-4" />
                  <span>{ranking._count?.participants || 0} participantes</span>
                </div>
              </div>
            </div>

            {/* Acciones */}
            <div className="flex flex-col md:flex-row gap-2 pt-4 border-t border-blue-600/20">
              <button
                onClick={() => router.push(`/admin/rankings/${ranking.slug}`)}
                className="flex-1 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors font-medium text-sm md:text-base"
              >
                <Settings className="w-4 h-4" />
                <span className="truncate">Gestionar</span>
              </button>
              <button
                onClick={() => togglePublish(ranking.id, ranking.isPublished)}
                className={`flex-1 px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors font-medium text-sm md:text-base ${
                  ranking.isPublished
                    ? "bg-yellow-500/20 hover:bg-yellow-500/30 text-yellow-300"
                    : "bg-green-500/20 hover:bg-green-500/30 text-green-300"
                }`}
              >
                {ranking.isPublished ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {ranking.isPublished ? "Ocultar" : "Publicar"}
              </button>
              <button
                onClick={() => deleteRanking(ranking.id, ranking.name)}
                className="flex-1 md:flex-none bg-red-500/20 hover:bg-red-500/30 text-red-300 px-3 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors font-medium text-sm md:text-base"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        title="Crear Ranking"
      >
        <RankingForm
          onSubmit={createRanking}
          onCancel={() => setShowCreateModal(false)}
        />
      </Modal>
    </div>
  );
}
