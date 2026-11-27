"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { customRankingService } from "@/lib/services/ranking.service";
import { userService } from "@/lib/services/user.service";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { ParticipantPointsModal } from "@/components/admin/ParticipantPointsModal";
import { UserSearchSelector } from "@/components/admin/UserSearchSelector";
import { useAsyncAction } from "@/lib/hooks/useAsyncAction";
import { ArrowLeft, Plus, Trophy, User, Trash2, Edit2 } from "lucide-react";
import SearchBar from "@/components/ui/SearchBar";
import { matchesPositionQuery } from "@/lib/utils/search-utils";
import { notify } from "@/lib/services/notification.service";

interface Participant {
  userId: string | number;
  points: number; // Puntos automáticos desde eventos
  manualPoints: number; // Puntos manuales del admin
  totalPoints: number; // Total = points + manualPoints
  position?: number; // Posición en el ranking completo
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
  const { execute, executeWithConfirmation } = useAsyncAction();

  const [ranking, setRanking] = useState<Ranking | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [newPoints, setNewPoints] = useState(0);
  const [editingParticipant, setEditingParticipant] = useState<{
    userId: string;
    nickname: string;
    points: number;
    totalPoints: number;
  } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filteredParticipants, setFilteredParticipants] = useState<Participant[]>([]);

  useEffect(() => {
    loadRanking();
  }, [rankingId]);

  useEffect(() => {
    if (!ranking) return;
    setFilteredParticipants(ranking.participants || []);
  }, [ranking]);

  useEffect(() => {
    if (!ranking) return;
    if (!searchQuery.trim()) {
      setFilteredParticipants(ranking.participants || []);
      return;
    }
    const q = searchQuery.trim();
    setFilteredParticipants(
      (ranking.participants || []).filter((p) => {
        const nick = (p.user?.nickname || "").toString().toLowerCase();
        const uid = String(p.userId || "").toLowerCase();
        const position = p.position || 0;
        return (
          nick.includes(q.toLowerCase()) ||
          uid.includes(q.toLowerCase()) ||
          matchesPositionQuery(position, q)
        );
      })
    );
  }, [searchQuery, ranking]);

  const loadRanking = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    
    setLoading(true);
    try {
      const data = await customRankingService.getRankingBySlug<Participant>(rankingId, token);
      // Agregar posiciones a los participantes basado en el orden del backend
      const withPositions = {
        ...data,
        participants: (data.participants || []).map((p: Participant, index: number) => ({
          ...p,
          position: index + 1
        }))
      };
      setRanking(withPositions);
    } catch (error) {
      console.error("Error cargando ranking:", error);
    } finally {
      setLoading(false);
    }
  };

  const addParticipant = async () => {
    if (!selectedUser || !ranking) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    const result = await execute(
      () => customRankingService.addParticipant(ranking.id, selectedUser.id, newPoints, token),
      {
        successMessage: "Participante añadido exitosamente",
      }
    );

    if (result) {
      setShowAddModal(false);
      setSelectedUser(null);
      setNewPoints(0);
      loadRanking();
    }
  };

  const updatePoints = async (userId: string, newPoints: number) => {
    if (!ranking) return;
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    
    await execute(
      () => customRankingService.updateParticipantPoints(ranking.id, userId, newPoints, token),
      {
        successMessage: "Puntos actualizados correctamente",
        errorMessage: "Error al actualizar puntos",
        onSuccess: async () => {
          await new Promise(resolve => setTimeout(resolve, 100));
          await loadRanking();
        },
      }
    );
  };

  const removeParticipant = (userId: string) => {
    if (!ranking) return;

    executeWithConfirmation(
      async () => {
        const token = localStorage.getItem("auth_token");
        if (!token) throw new Error("No autenticado");
        return customRankingService.removeParticipant(ranking.id, userId, token);
      },
      {
        title: "Eliminar participante",
        message: "¿Estás seguro de eliminar este participante del ranking?",
        confirmText: "Eliminar",
      },
      {
        successMessage: "Participante eliminado del ranking",
        onSuccess: loadRanking,
      }
    );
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
    <div className="p-4 md:p-8">
      {/* Header con navegación */}
      <div className="mb-8">
        <button
          onClick={() => router.push("/admin/rankings")}
          className="text-gray-400 hover:text-white mb-4 flex items-center gap-2 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a Rankings
        </button>
        
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="flex-1">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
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
            className="w-full md:w-auto"
          >
            Agregar Participante
          </Button>
        </div>
      </div>

      {/* Participantes */}
      <div className="max-w-5xl mb-4">
        <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Buscar miembros o puesto (ej: 1°)" />
      </div>
      {filteredParticipants.length === 0 ? (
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
        <div className="md:grid md:gap-3 overflow-x-auto md:overflow-x-visible">
          <div className="grid gap-3 min-w-[600px] md:min-w-0">
          {filteredParticipants.map((participant, index) => (
            <div
              key={participant.userId}
              className="bg-slate-900 border border-blue-600/30 rounded-lg p-4 hover:border-blue-400/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                {/* Posición */}
                <div className="flex-shrink-0">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    participant.position === 1 ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white" :
                    participant.position === 2 ? "bg-gradient-to-br from-gray-300 to-gray-500 text-white" :
                    participant.position === 3 ? "bg-gradient-to-br from-orange-400 to-orange-600 text-white" :
                    "bg-slate-800 text-gray-400"
                  }`}>
                    {participant.position || '-'}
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
                    <p className="text-sm text-gray-400">Posición #{participant.position || '-'}</p>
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
                      userId: String(participant.userId),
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
                    onClick={() => removeParticipant(String(participant.userId))}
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
        </div>
      )}

      {/* Modal Agregar Participante */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedUser(null);
        }}
        title="Agregar Participante"
      >
        {/* Búsqueda de usuarios */}
        <div className="mb-4">
          <UserSearchSelector
            onSelect={(user) => setSelectedUser(user)}
            selectedUser={selectedUser}
            placeholder="Buscar usuario por nickname..."
            label="Buscar Usuario"
            showEmail={false}
          />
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
