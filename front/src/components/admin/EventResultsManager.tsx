"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/hooks/useSession";
import { eventResultService } from "@/lib/services/ranking.service";
import { EventResultPointsModal } from "./EventResultPointsModal";
import { Edit } from "lucide-react";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<ParticipantResult | null>(null);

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
      setIsModalOpen(false);
      setSelectedParticipant(null);
      loadParticipants();
    } catch (error) {
      console.error("Error actualizando puntos:", error);
    }
  };

  const handleEditPoints = (participant: ParticipantResult) => {
    setSelectedParticipant(participant);
    setIsModalOpen(true);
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
        <p className="mt-4 text-gray-400">Cargando participantes...</p>
      </div>
    );
  }

  return (
    <div>
      <EventResultPointsModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedParticipant(null);
        }}
        participant={selectedParticipant}
        onSave={updatePoints}
      />

      <div className="mb-6">
        <p className="text-gray-400">
          Asigna puntos a los participantes aprobados. Las posiciones se calcularán automáticamente.
        </p>
      </div>

      {participants.length === 0 ? (
        <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-8 text-center text-gray-400">
          No hay participantes aprobados para este evento
        </div>
      ) : (
        <div className="bg-slate-900 border border-blue-600/30 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-800/50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Posición
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Jugador
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Puntos
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-600/20">
              {participants.map((participant) => (
                <tr key={participant.userId} className="hover:bg-slate-800/30 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    {participant.position ? (
                      <div
                        className={`flex items-center justify-center w-10 h-10 rounded-full font-bold ${
                          participant.position === 1
                            ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-white"
                            : participant.position === 2
                            ? "bg-gradient-to-br from-gray-300 to-gray-500 text-white"
                            : participant.position === 3
                            ? "bg-gradient-to-br from-orange-400 to-orange-600 text-white"
                            : "bg-gradient-to-br from-blue-500 to-blue-700 text-white"
                        }`}
                      >
                        {participant.position}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-slate-800 text-gray-500 font-bold">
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
                          className="w-10 h-10 rounded-full object-cover mr-3 border-2 border-blue-500/30"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center mr-3">
                          <span className="text-white font-bold">
                            {participant.nickname.charAt(0).toUpperCase()}
                          </span>
                        </div>
                      )}
                      <span className="font-medium text-white">{participant.nickname}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <span className="text-lg font-semibold text-blue-400">{participant.points}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-center">
                    <button
                      onClick={() => handleEditPoints(participant)}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                      Editar
                    </button>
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
