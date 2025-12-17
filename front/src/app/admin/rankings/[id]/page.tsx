"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { customRankingService } from "@/lib/services/ranking.service";
import { userService } from "@/lib/services/user.service";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ParticipantPointsModal } from "@/components/admin/ParticipantPointsModal";
import { ArrowLeft, Plus, Trophy, User, Search, Trash2, Edit2 } from "lucide-react";
import { notify } from "@/lib/services/notification.service";

interface Participant {
  userId: string;
  points: number; // Puntos automáticos desde eventos
  manualPoints: number; // Puntos manuales del admin
  totalPoints: number; // Total = points + manualPoints
  user: {
    nickname: string;
    profileImage: string | null;
  };
}

interface Ranking {
  id: string;
  name: string;
  description: string | null;
  participants: Participant[];
}

interface User {
  id: string;
  nickname: string;
  profileImage: string | null;
}

export default function ManageRankingPage() {
  const router = useRouter();
  const params = useParams();
  const rankingId = params.id as string;

  const [ranking, setRanking] = useState<Ranking | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPoints, setNewPoints] = useState(0);
  const [editingParticipant, setEditingParticipant] = useState<{
    userId: string;
    nickname: string;
    points: number;
    totalPoints: number;
  } | null>(null);

  useEffect(() => {
    loadRanking();
  }, [rankingId]);

  const loadRanking = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    
    setLoading(true);
    try {
      const data = await customRankingService.getRankingBySlug(rankingId, token);
      // Los participantes ya vienen ordenados del backend por totalPoints
      setRanking(data);
    } catch (error) {
      console.error("Error cargando ranking:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (query: string) => {
    const token = localStorage.getItem("auth_token");
    if (!token || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const data = await userService.searchUsers(query, token);
      setSearchResults(data || []);
    } catch (error) {
      console.error("Error buscando usuarios:", error);
      setSearchResults([]);
    }
  };

  const addParticipant = async () => {
    if (!selectedUser || !ranking) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    try {
      await customRankingService.addParticipant(ranking.id, selectedUser.id, newPoints, token);
      setShowAddModal(false);
      setSelectedUser(null);
      setNewPoints(0);
      setSearchQuery("");
      setSearchResults([]);
      loadRanking();
    } catch (error: any) {
      console.error("Error agregando participante:", error);
      const errorMessage = error.response?.data?.error || "Error al agregar participante";
      notify.error(errorMessage);
    }
  };

  const updatePoints = async (userId: string, newPoints: number) => {
    if (!ranking) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    
    try {
      await customRankingService.updateParticipantPoints(
        ranking.id,
        userId,
        newPoints,
        token
      );
      // Esperar un momento para que la BD se actualice
      await new Promise(resolve => setTimeout(resolve, 100));
      await loadRanking();
      notify.success("Puntos actualizados correctamente");
    } catch (error) {
      console.error("Error actualizando puntos:", error);
      notify.error("Error al actualizar puntos");
    }
  };

  const removeParticipant = async (userId: string) => {
    if (!ranking) return;
    
    notify.confirm({
      title: "Eliminar participante",
      message: "¿Estás seguro de eliminar este participante del ranking?",
      confirmText: "Eliminar",
      onConfirm: async () => {
        const token = localStorage.getItem("auth_token");
        if (!token) return;

        try {
          await customRankingService.removeParticipant(ranking.id, userId, token);
          loadRanking();
          notify.success("Participante eliminado del ranking");
        } catch (error) {
          console.error("Error eliminando participante:", error);
          notify.error("Error al eliminar el participante");
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando ranking...</p>
        </div>
      </div>
    );
  }

  if (!ranking) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Trophy className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400">Ranking no encontrado</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      {/* Header con navegación */}
      <div className="mb-8">
        <button
          onClick={() => router.push("/admin/rankings")}
          className="text-gray-400 hover:text-white mb-4 flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Rankings
        </button>
        
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <Trophy className="w-8 h-8 text-blue-400" />
              {ranking.name}
            </h1>
            {ranking.description && (
              <p className="text-gray-400">{ranking.description}</p>
            )}
          </div>
          <Button
            onClick={() => setShowAddModal(true)}
            icon={Plus}
            size="lg"
          >
            Agregar Participante
          </Button>
        </div>
      </div>

      {/* Participantes */}
      {ranking.participants.length === 0 ? (
        <div className="text-center py-12">
          <User className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400">No hay participantes en este ranking</p>
          <button
            onClick={() => setShowAddModal(true)}
            className="mt-4 text-blue-400 hover:text-blue-300 transition-colors"
          >
            Agregar el primer participante
          </button>
        </div>
      ) : (
        <div className="grid gap-3">
          {ranking.participants.map((participant, index) => (
            <div
              key={participant.userId}
              className="bg-slate-900 border border-blue-600/30 rounded-lg p-4 hover:border-blue-400/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                {/* Posición */}
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    index === 0 ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white" :
                    index === 1 ? "bg-gradient-to-br from-gray-300 to-gray-500 text-white" :
                    index === 2 ? "bg-gradient-to-br from-orange-400 to-orange-600 text-white" :
                    "bg-slate-800 text-gray-400"
                  }`}>
                    {index + 1}
                  </div>
                </div>

                {/* Jugador */}
                <div className="flex-1 flex items-center gap-3">
                  {participant.user.profileImage ? (
                    <img
                      src={participant.user.profileImage}
                      alt={participant.user.nickname}
                      className="w-12 h-12 rounded-full object-cover border-2 border-blue-500/30"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-bold text-lg">
                      {participant.user.nickname.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div>
                    <p className="font-semibold text-white">{participant.user.nickname}</p>
                    <p className="text-sm text-gray-400">Posición #{index + 1}</p>
                  </div>
                </div>

                {/* Puntos */}
                <div className="text-center mr-4">
                <p className="text-3xl font-bold text-blue-400">{participant.totalPoints}</p>
                <p className="text-xs text-gray-400">puntos</p>
              </div>

                {/* Acciones */}
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditingParticipant({
                      userId: participant.userId,
                      nickname: participant.user.nickname,
                      points: participant.manualPoints,
                      totalPoints: participant.totalPoints
                    })}
                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 p-2 rounded-lg transition-colors"
                    title="Modificar puntos manuales"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => removeParticipant(participant.userId)}
                    className="bg-red-500/20 hover:bg-red-500/30 text-red-300 p-2 rounded-lg transition-colors"
                    title="Eliminar participante"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Agregar Participante */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedUser(null);
          setSearchQuery("");
          setSearchResults([]);
        }}
        title="Agregar Participante"
      >
        {/* Búsqueda de usuarios */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Buscar Usuario
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                searchUsers(e.target.value);
              }}
              placeholder="Escribe el nickname..."
              className="w-full bg-slate-800 text-white pl-10 pr-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
            />
          </div>
          
          {searchResults && searchResults.length > 0 && (
            <div className="mt-2 bg-slate-800 border border-blue-600/30 rounded-lg max-h-40 overflow-y-auto">
              {searchResults.map((user) => (
                <button
                  key={user.id}
                  onClick={() => {
                    setSelectedUser(user);
                    setSearchResults([]);
                    setSearchQuery(user.nickname);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-slate-700 transition-colors flex items-center gap-2 text-white"
                >
                  {user.profileImage ? (
                    <img
                      src={user.profileImage}
                      alt={user.nickname}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-sm font-bold">
                      {user.nickname.charAt(0).toUpperCase()}
                    </div>
                  )}
                  {user.nickname}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Puntos iniciales */}
        {selectedUser && (
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Puntos Iniciales
            </label>
            <input
              type="number"
              value={newPoints}
              onChange={(e) => setNewPoints(parseInt(e.target.value))}
              className="w-full bg-slate-800 text-white px-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
            />
          </div>
        )}

        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={() => {
              setShowAddModal(false);
              setSelectedUser(null);
              setSearchQuery("");
              setSearchResults([]);
            }}
            className="flex-1"
          >
            Cancelar
          </Button>
          <Button
            onClick={addParticipant}
            disabled={!selectedUser}
            className="flex-1"
          >
            Agregar
          </Button>
        </div>
      </Modal>

      {/* Modal de puntos */}
      <ParticipantPointsModal
        isOpen={editingParticipant !== null}
        onClose={() => setEditingParticipant(null)}
        participant={editingParticipant}
        onSave={updatePoints}
      />
    </div>
  );
}
