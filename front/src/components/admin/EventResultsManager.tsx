"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { eventResultService } from "@/lib/ranking.service";

interface ParticipantResult {
  userId: string;
  nickname: string;
  profileImage: string | null;
  position: number | null;
  points: number;
}

interface Props {
  eventId: string;
}

export default function EventResultsManager({ eventId }: Props) {
  const { data: session } = useSession();
  const [participants, setParticipants] = useState<ParticipantResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (session?.accessToken) {
      loadParticipants();
    }
  }, [eventId, session]);

  const loadParticipants = async () => {
    if (!session?.accessToken) return;
    
    setLoading(true);
    try {
      const data = await eventResultService.getEventParticipants(eventId, session.accessToken);
      setParticipants(data);
    } catch (error) {
      console.error("Error cargando participantes:", error);
    } finally {
      setLoading(false);
    }
  };

  const updatePoints = async (userId: string, newPoints: number) => {
    if (!session?.accessToken) return;
    
    try {
      await eventResultService.updateParticipantPoints(eventId, userId, newPoints, session.accessToken);
      loadParticipants();
    } catch (error) {
      console.error("Error actualizando puntos:", error);
    }
  };

  const handlePointsChange = (userId: string, value: string) => {
    const points = parseInt(value) || 0;
    setParticipants((prev) =>
      prev.map((p) => (p.userId === userId ? { ...p, points } : p))
    );
  };

  const saveAllResults = async () => {
    if (!session?.accessToken) return;
    
    setSaving(true);
    try {
      const updates = participants.map((p) => ({
        userId: p.userId,
        points: p.points,
      }));

      await eventResultService.batchUpdateResults(eventId, updates, session.accessToken);
      alert("Resultados guardados correctamente");
      loadParticipants();
    } catch (error) {
      console.error("Error guardando resultados:", error);
      alert("Error guardando resultados");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-gray-600">Cargando participantes...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex justify-between items-center">
        <p className="text-gray-600">
          Asigna puntos a los participantes aprobados. Las posiciones se calcularán automáticamente.
        </p>
        <button
          onClick={saveAllResults}
          disabled={saving}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {saving ? "Guardando..." : "Guardar Resultados"}
        </button>
      </div>

      {participants.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
          No hay participantes aprobados para este evento
        </div>
      ) : (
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
                  Acciones Rápidas
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {participants.map((participant) => (
                <tr key={participant.userId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {participant.position ? (
                      <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full font-bold ${
                          participant.position === 1
                            ? "bg-yellow-500 text-white"
                            : participant.position === 2
                            ? "bg-gray-400 text-white"
                            : participant.position === 3
                            ? "bg-orange-600 text-white"
                            : "bg-blue-500 text-white"
                        }`}
                      >
                        {participant.position}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-gray-200 text-gray-500 font-bold">
                        -
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {participant.profileImage ? (
                        <img
                          src={participant.profileImage}
                          alt={participant.nickname}
                          className="w-10 h-10 rounded-full object-cover mr-3"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center mr-3">
                          <span className="text-gray-600 font-medium">
                            {participant.nickname.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <span className="font-medium text-gray-900">{participant.nickname}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <input
                      type="number"
                      value={participant.points}
                      onChange={(e) => handlePointsChange(participant.userId, e.target.value)}
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500"
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <div className="flex justify-center gap-2">
                      <button
                        onClick={() => updatePoints(participant.userId, participant.points + 1)}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        +1
                      </button>
                      <button
                        onClick={() => updatePoints(participant.userId, participant.points + 5)}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200"
                      >
                        +5
                      </button>
                      <button
                        onClick={() => updatePoints(participant.userId, participant.points - 1)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        -1
                      </button>
                      <button
                        onClick={() => updatePoints(participant.userId, participant.points - 5)}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200"
                      >
                        -5
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
