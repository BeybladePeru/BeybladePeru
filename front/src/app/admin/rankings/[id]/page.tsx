"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { useRouter, useParams } from "next/navigation";
import { customRankingService } from "@/lib/ranking.service";
import { userService } from "@/lib/user.service";

interface Participant {
  userId: string;
  points: number;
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
  const { data: session, status } = useSession();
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

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session?.user?.role !== "ADMIN") {
      router.push("/");
    } else if (session?.accessToken) {
      loadRanking();
    }
  }, [session, status, rankingId]);

  const loadRanking = async () => {
    if (!session?.accessToken) return;
    
    setLoading(true);
    try {
      const data = await customRankingService.getRankingBySlug(rankingId);
      // Ordenar participantes por puntos
      data.participants.sort((a: Participant, b: Participant) => b.points - a.points);
      setRanking(data);
    } catch (error) {
      console.error("Error cargando ranking:", error);
    } finally {
      setLoading(false);
    }
  };

  const searchUsers = async (query: string) => {
    if (!session?.accessToken || query.length < 2) {
      setSearchResults([]);
      return;
    }

    try {
      const data = await userService.searchUsers(query, session.accessToken);
      setSearchResults(data);
    } catch (error) {
      console.error("Error buscando usuarios:", error);
    }
  };

  const addParticipant = async () => {
    if (!selectedUser || !session?.accessToken) return;

    try {
      await customRankingService.addParticipant(rankingId, selectedUser.id, newPoints, session.accessToken);
      setShowAddModal(false);
      setSelectedUser(null);
      setNewPoints(0);
      setSearchQuery("");
      setSearchResults([]);
      loadRanking();
    } catch (error) {
      console.error("Error agregando participante:", error);
      alert("Error al agregar participante");
    }
  };

  const updatePoints = async (userId: string, currentPoints: number, delta: number) => {
    if (!session?.accessToken) return;
    
    try {
      await customRankingService.updateParticipantPoints(
        rankingId,
        userId,
        currentPoints + delta,
        session.accessToken
      );
      loadRanking();
    } catch (error) {
      console.error("Error actualizando puntos:", error);
    }
  };

  const removeParticipant = async (userId: string) => {
    if (!confirm("¿Estás seguro de eliminar este participante?")) return;
    if (!session?.accessToken) return;

    try {
      await customRankingService.removeParticipant(rankingId, userId, session.accessToken);
      loadRanking();
    } catch (error) {
      console.error("Error eliminando participante:", error);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Cargando...</p>
        </div>
      </div>
    );
  }

  if (!ranking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-600">Ranking no encontrado</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <button
            onClick={() => router.push("/admin/rankings")}
            className="text-blue-600 hover:text-blue-700 mb-4"
          >
            ← Volver a Rankings
          </button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-900">{ranking.name}</h1>
              {ranking.description && (
                <p className="text-gray-600 mt-2">{ranking.description}</p>
              )}
            </div>
            <button
              onClick={() => setShowAddModal(true)}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
            >
              Agregar Participante
            </button>
          </div>
        </div>

        {/* Participants Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Posición
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Jugador
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Puntos
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {ranking.participants.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No hay participantes en este ranking
                  </td>
                </tr>
              ) : (
                ranking.participants.map((participant, index) => (
                  <tr key={participant.userId} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500 text-white font-bold">
                        {index + 1}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        {participant.user.profileImage ? (
                          <img
                            src={participant.user.profileImage}
                            alt={participant.user.nickname}
                            className="w-10 h-10 rounded-full object-cover mr-3"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                            <span className="text-gray-600 font-medium">
                              {participant.user.nickname.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <span className="font-medium text-gray-900">{participant.user.nickname}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <span className="text-lg font-bold text-blue-600">{participant.points}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => updatePoints(participant.userId, participant.points, 1)}
                          className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                        >
                          +1
                        </button>
                        <button
                          onClick={() => updatePoints(participant.userId, participant.points, -1)}
                          className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                        >
                          -1
                        </button>
                        <button
                          onClick={() => removeParticipant(participant.userId)}
                          className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Agregar Participante */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Agregar Participante</h2>

            {/* Búsqueda de usuarios */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Buscar Usuario
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  searchUsers(e.target.value);
                }}
                placeholder="Escribe el nickname..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
              {searchResults.length > 0 && (
                <div className="mt-2 border border-gray-200 rounded-lg max-h-40 overflow-y-auto">
                  {searchResults.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setSelectedUser(user);
                        setSearchResults([]);
                        setSearchQuery(user.nickname);
                      }}
                      className="w-full px-3 py-2 text-left hover:bg-gray-50 flex items-center"
                    >
                      {user.profileImage ? (
                        <img
                          src={user.profileImage}
                          alt={user.nickname}
                          className="w-8 h-8 rounded-full object-cover mr-2"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center mr-2">
                          <span className="text-xs">{user.nickname.charAt(0).toUpperCase()}</span>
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
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Puntos Iniciales
                </label>
                <input
                  type="number"
                  value={newPoints}
                  onChange={(e) => setNewPoints(parseInt(e.target.value))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setSelectedUser(null);
                  setSearchQuery("");
                  setSearchResults([]);
                }}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={addParticipant}
                disabled={!selectedUser}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300"
              >
                Agregar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
