"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { useRouter } from "next/navigation";
import { customRankingService } from "@/lib/ranking.service";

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
  const { data: session, status } = useSession();
  const router = useRouter();
  const [rankings, setRankings] = useState<CustomRanking[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newRanking, setNewRanking] = useState({
    name: "",
    description: "",
    isPublished: false,
  });

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    } else if (session?.user?.role !== "ADMIN") {
      router.push("/");
    } else if (session?.accessToken) {
      loadRankings();
    }
  }, [session, status]);

  const loadRankings = async () => {
    if (!session?.accessToken) return;
    
    setLoading(true);
    try {
      const data = await customRankingService.getAllRankings(session.accessToken);
      setRankings(data);
    } catch (error) {
      console.error("Error cargando rankings:", error);
    } finally {
      setLoading(false);
    }
  };

  const createRanking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.accessToken) return;
    
    try {
      await customRankingService.createRanking(newRanking, session.accessToken);
      setShowCreateModal(false);
      setNewRanking({ name: "", description: "", isPublished: false });
      loadRankings();
    } catch (error) {
      console.error("Error creando ranking:", error);
      alert("Error al crear ranking");
    }
  };

  const togglePublish = async (id: string, currentStatus: boolean) => {
    if (!session?.accessToken) return;
    
    try {
      await customRankingService.updateRanking(id, { isPublished: !currentStatus }, session.accessToken);
      loadRankings();
    } catch (error) {
      console.error("Error actualizando ranking:", error);
    }
  };

  const deleteRanking = async (id: string) => {
    if (!confirm("¿Estás seguro de eliminar este ranking?")) return;
    if (!session?.accessToken) return;

    try {
      await customRankingService.deleteRanking(id, session.accessToken);
      loadRankings();
    } catch (error) {
      console.error("Error eliminando ranking:", error);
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900">Rankings Personalizados</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
          >
            Crear Ranking
          </button>
        </div>

        {/* Rankings List */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Nombre
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Participantes
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {rankings.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                    No hay rankings creados
                  </td>
                </tr>
              ) : (
                rankings.map((ranking) => (
                  <tr key={ranking.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-medium text-gray-900">{ranking.name}</p>
                        {ranking.description && (
                          <p className="text-sm text-gray-500 mt-1">{ranking.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                    <span className="text-gray-700">{ranking._count?.participants || 0}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          ranking.isPublished
                            ? "bg-green-100 text-green-800"
                            : "bg-gray-100 text-gray-800"
                        }`}
                      >
                        {ranking.isPublished ? "Publicado" : "Borrador"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => router.push(`/admin/rankings/${ranking.id}`)}
                          className="text-blue-600 hover:text-blue-700"
                        >
                          Gestionar
                        </button>
                        <button
                          onClick={() => togglePublish(ranking.id, ranking.isPublished)}
                          className="text-green-600 hover:text-green-700"
                        >
                          {ranking.isPublished ? "Despublicar" : "Publicar"}
                        </button>
                        <button
                          onClick={() => deleteRanking(ranking.id)}
                          className="text-red-600 hover:text-red-700"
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

      {/* Modal de Crear */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Crear Ranking</h2>
            <form onSubmit={createRanking}>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre
                </label>
                <input
                  type="text"
                  value={newRanking.name}
                  onChange={(e) => setNewRanking({ ...newRanking, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  value={newRanking.description}
                  onChange={(e) => setNewRanking({ ...newRanking, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={newRanking.isPublished}
                    onChange={(e) => setNewRanking({ ...newRanking, isPublished: e.target.checked })}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Publicar inmediatamente</span>
                </label>
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Crear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
