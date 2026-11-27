"use client";

import { useState, useEffect } from "react";
import SearchBar from "@/components/ui/SearchBar";
import { matchesPositionQuery } from "@/lib/utils/search-utils";
import { useSession } from "@/hooks/useSession";
import { eventResultService } from "@/lib/services/ranking.service";
import { EventResultPointsModal } from "./EventResultPointsModal";
import { Edit, AlertTriangle } from "lucide-react";
import { notify } from "@/lib/services/notification.service";

/**
 * Interfaz para representar el resultado de un participante en un evento
 */
interface ParticipantResult {
  userId: string;
  nickname: string;
  profileImage: string | null;
  position: number | null; // null si aún no se han calculado posiciones
  points: number;
}

interface Props {
  eventId: string;
  isEventCompleted?: boolean;
}

/**
 * Componente para gestionar resultados y puntos de participantes en eventos
 * 
 * Funcionalidades principales:
 * - Visualiza tabla de ranking con posiciones calculadas automáticamente
 * - Permite editar puntos de participantes mediante modal
 * - Muestra medallas visuales para los 3 primeros lugares (oro, plata, bronce)
 * - Las posiciones se recalculan automáticamente en el backend al actualizar puntos
 * - Solo muestra participantes con estado APPROVED en el evento
 * 
 * Notas técnicas:
 * - Las posiciones son calculadas por el backend según puntos (DESC)
 * - Participantes sin puntos aparecen con posición null al final
 * - La UI muestra "-" para posiciones sin asignar
 */
export default function EventResultsManager({ eventId, isEventCompleted = false }: Props) {
  const { data: session } = useSession();
  const [participants, setParticipants] = useState<ParticipantResult[]>([]);
  const [filteredParticipants, setFilteredParticipants] = useState<ParticipantResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedParticipant, setSelectedParticipant] = useState<ParticipantResult | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    if (session?.accessToken) {
      loadParticipants();
    }
  }, [eventId, session]);

  /**
   * Carga los participantes del evento con sus resultados actuales
   * Solo incluye participantes con inscripción aprobada
   */
  const loadParticipants = async () => {
    if (!session?.accessToken) return;
    
    setLoading(true);
    try {
      const data = await eventResultService.getEventParticipants<ParticipantResult>(eventId, session.accessToken);
      setParticipants(data);
      setFilteredParticipants(data);
    } catch (error) {
      console.error("Error cargando participantes:", error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Actualiza los puntos de un participante específico
   * El backend recalcula automáticamente todas las posiciones después de la actualización
   */
  const updatePoints = async (userId: string, newPoints: number) => {
    if (!session?.accessToken) return;
    
    try {
      await eventResultService.updateParticipantPoints(eventId, userId, newPoints, session.accessToken);
      setIsModalOpen(false);
      setSelectedParticipant(null);
      loadParticipants(); // Recargar para obtener posiciones actualizadas
    } catch (error) {
      console.error("Error actualizando puntos:", error);
    }
  };

  /**
   * Abre el modal de edición para un participante
   */
  const handleEditPoints = (participant: ParticipantResult) => {
    setSelectedParticipant(participant);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredParticipants(participants);
      return;
    }
    const q = searchQuery.toLowerCase().trim();
    setFilteredParticipants(
      participants.filter((p) => {
        const nick = (p.nickname || "").toLowerCase();
        const uid = String(p.userId || "").toLowerCase();
        return (
          nick.includes(q) ||
          uid.includes(q) ||
          matchesPositionQuery(p.position ?? null, q)
        );
      })
    );
  }, [searchQuery, participants]);

  /**
   * Guarda todos los resultados en lote (actualmente no usado en la UI)
   * Útil para actualizaciones masivas futuras
   */
  const saveAllResults = async () => {
    if (!session?.accessToken) return;
    
    setSaving(true);
    try {
      const updates = participants.map((p) => ({
        userId: p.userId,
        points: p.points,
      }));

      await eventResultService.batchUpdateResults(eventId, updates, session.accessToken);
      notify.success("Resultados guardados correctamente");
      loadParticipants();
    } catch (error) {
      console.error("Error guardando resultados:", error);
      notify.error("Error guardando resultados");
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

      {isEventCompleted && (
        <div className="mb-4 bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 px-4 py-3 rounded">
          <AlertTriangle className="w-4 h-4 inline mr-2" />
          Este evento está finalizado. Los resultados no se pueden modificar.
        </div>
      )}

      <div className="mb-6">
        <p className="text-gray-400">
          Asigna puntos a los participantes aprobados. Las posiciones se calcularán automáticamente.
        </p>
      </div>

      <div className="mb-4 max-w-5xl">
        <SearchBar value={searchQuery} onChange={setSearchQuery} placeholder="Buscar participantes... (ej: 1°)" />
      </div>

      {filteredParticipants.length === 0 ? (
        <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-8 text-center text-gray-400">
          No hay participantes aprobados para este evento
        </div>
      ) : (
        <div className="bg-slate-900 border border-blue-600/30 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px]">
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
              {filteredParticipants.map((participant) => (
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
                      disabled={isEventCompleted}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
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
        </div>
      )}
    </div>
  );
}
