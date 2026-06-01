"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Users, CheckCircle, XCircle, Clock, Mail, Calendar, MapPin, Trophy, Award, Plus, Trash2, Flag, AlertTriangle } from "lucide-react";
import SearchBar from "@/components/ui/SearchBar";
import { getEventById, getEventRegistrations, manageRegistration, addParticipantToEvent, removeParticipantFromEvent, finishEvent } from "@/lib/services/events";
import type { Event, EventRegistration } from "@/types/event";
import { categoryLabels, statusLabels, registrationStatusLabels } from "@/types/event";
import EventResultsManager from "@/components/admin/EventResultsManager";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { UserSearchSelector } from "@/components/admin/UserSearchSelector";
import { useAsyncAction } from "@/lib/hooks/useAsyncAction";
import { notify } from "@/lib/services/notification.service";
import { formatEventDate, getEventStatusColor, getEventStatus } from "@/lib/utils/event-utils";

interface SelectedUser {
  id: string;
  nickname: string;
  profileImage: string | null;
  email?: string;
}

export default function EventManagementPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = parseInt(params.id as string);
  const { processingIds, executeWithId, executeWithConfirmation, execute } = useAsyncAction();

  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<EventRegistration[]>([]);
  const [registrationsSearch, setRegistrationsSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"registrations" | "results">("registrations");
  const [activeTab, setActiveTab] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const [isAddingParticipant, setIsAddingParticipant] = useState(false);

  useEffect(() => {
    loadData();
  }, [eventId]);

  useEffect(() => {
    filterRegistrations();
  }, [activeTab, registrations]);

  useEffect(() => {
    filterRegistrations();
  }, [registrationsSearch]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [eventData, registrationsData] = await Promise.all([
        getEventById(eventId),
        getEventRegistrations(eventId),
      ]);
      setEvent(eventData);
      setRegistrations(registrationsData);
    } catch (error) {
      console.error("Error cargando datos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterRegistrations = () => {
    const base = registrations.filter((r) => r.status === activeTab);
    if (!registrationsSearch.trim()) {
      setFilteredRegistrations(base);
      return;
    }
    const q = registrationsSearch.toLowerCase().trim();
    const filtered = base.filter((r) => {
      const nick = r.user?.nickname || "";
      const email = r.user?.email || "";
      const id = r.user?.id?.toString() || "";
      return (
        nick.toLowerCase().includes(q) ||
        email.toLowerCase().includes(q) ||
        id === q
      );
    });
    setFilteredRegistrations(filtered);
  };

  const handleApprove = (registrationId: number) => {
    executeWithId(
      registrationId,
      () => manageRegistration(registrationId, "approve"),
      {
        successMessage: "Solicitud aprobada correctamente",
        errorMessage: "Error al aprobar la solicitud",
        onSuccess: loadData,
      }
    );
  };

  const handleReject = (registrationId: number) => {
    executeWithConfirmation(
      () => manageRegistration(registrationId, "reject"),
      {
        title: "Rechazar solicitud",
        message: "¿Estás seguro de rechazar esta solicitud?",
        confirmText: "Rechazar",
      },
      {
        successMessage: "Solicitud rechazada",
        errorMessage: "Error al rechazar la solicitud",
        onSuccess: loadData,
      }
    );
  };

  const getCounts = () => {
    return {
      pending: registrations.filter((r) => r.status === "PENDING").length,
      approved: registrations.filter((r) => r.status === "APPROVED").length,
      rejected: registrations.filter((r) => r.status === "REJECTED").length,
    };
  };

  const handleAddParticipant = async () => {
    if (!selectedUser) return;

    setIsAddingParticipant(true);
    const result = await execute(
      () => addParticipantToEvent(eventId, selectedUser.id),
      {
        successMessage: "Participante añadido exitosamente",
      }
    );
    setIsAddingParticipant(false);

    if (result) {
      setShowAddModal(false);
      setSelectedUser(null);
      await loadData();
    }
  };

  const handleRemoveParticipant = (userId: number, nickname: string) => {
    executeWithConfirmation(
      () => removeParticipantFromEvent(eventId, userId),
      {
        title: "Eliminar participante",
        message: `¿Estás seguro de eliminar a ${nickname} de este evento? Esta acción NO afectará al ranking de comunidad.`,
        confirmText: "Eliminar",
      },
      {
        successMessage: "Participante eliminado del evento",
        onSuccess: loadData,
      }
    );
  };

  const handleFinishEvent = () => {
    executeWithConfirmation(
      () => finishEvent(eventId),
      {
        title: "Finalizar evento",
        message: "¿Estás seguro de finalizar este evento? Se añadirán 2 puntos de participación a cada usuario aprobado y el evento se marcará como completado.",
        confirmText: "Finalizar",
      },
      {
        successMessage: "Evento finalizado exitosamente",
        onSuccess: loadData,
      }
    );
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-8">
        <div className="text-center py-12 text-gray-400">Cargando...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="p-4 md:p-8">
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400 mb-4">Evento no encontrado</p>
          <button
            onClick={() => router.push("/admin/events")}
            className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mx-auto"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a eventos
          </button>
        </div>
      </div>
    );
  }

  const counts = getCounts();

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <button
        onClick={() => router.push("/admin/events")}
        className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a eventos
      </button>

      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Trophy className="w-8 h-8 text-blue-400" />
            {event.name}
          </h1>
          <p className="text-gray-400">Gestiona las solicitudes de participación</p>
        </div>
        {/* Botón Finalizar Evento - Solo si no está completado */}
        {getEventStatus(event) !== "COMPLETED" && (
          <Button
            onClick={handleFinishEvent}
            variant="success"
            className="flex items-center gap-2"
          >
            <Flag className="w-4 h-4" />
            Finalizar Evento
          </Button>
        )}
      </div>

      {/* Información del evento */}
      <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 mb-6">
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-300">
            <Calendar className="w-4 h-4 text-blue-400" />
            {formatEventDate(event.date)}
          </div>
          {event.location && (
            <div className="flex items-center gap-2 text-gray-300">
              <MapPin className="w-4 h-4 text-blue-400" />
              {event.location}
            </div>
          )}
          <div className="flex items-center gap-2 text-gray-300">
            <Trophy className="w-4 h-4 text-blue-400" />
            {categoryLabels[event.category]}
          </div>
          <span className={`px-3 py-1 text-sm rounded border ${getEventStatusColor(getEventStatus(event))}`}>
            {statusLabels[getEventStatus(event)]}
          </span>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-2 mb-6 border-b border-blue-600/20">
        <button
          onClick={() => setActiveSection("registrations")}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeSection === "registrations"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          <span className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Solicitudes
          </span>
        </button>
        <button
          onClick={() => setActiveSection("results")}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeSection === "results"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          <span className="flex items-center gap-2">
            <Award className="w-4 h-4" />
            Resultados
          </span>
        </button>
      </div>

      {/* Registrations Section */}
      {activeSection === "registrations" && (
        <>
          {getEventStatus(event) === "COMPLETED" && (
            <div className="mb-4 bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 px-4 py-3 rounded">
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Este evento está finalizado. No se pueden gestionar participantes.
            </div>
          )}
          
          {/* Encabezado con botón de añadir */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1 max-w-5xl">
              <SearchBar value={registrationsSearch} onChange={setRegistrationsSearch} placeholder="Buscar solicitudes por usuario..." />
            </div>
            <Button
              onClick={() => setShowAddModal(true)}
              icon={Plus}
              size="md"
              variant="primary"
              disabled={getEventStatus(event) === "COMPLETED"}
            >
              Añadir Participante
            </Button>
          </div>

          {/* Tabs */}
          <div className="overflow-x-auto">
            <div className="flex gap-2 mb-6 border-b border-blue-600/20 min-w-max">
            <button
              onClick={() => setActiveTab("PENDING")}
              className={`px-6 py-3 font-medium transition-colors relative ${
                activeTab === "PENDING"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Pendientes
                {counts.pending > 0 && (
                  <span className="bg-yellow-500/20 text-yellow-300 px-2 py-1 rounded-full text-xs">
                    {counts.pending}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("APPROVED")}
              className={`px-6 py-3 font-medium transition-colors relative ${
                activeTab === "APPROVED"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              <span className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Aprobados
                {counts.approved > 0 && (
                  <span className="bg-green-500/20 text-green-300 px-2 py-1 rounded-full text-xs">
                    {counts.approved}
                  </span>
                )}
              </span>
            </button>
            <button
              onClick={() => setActiveTab("REJECTED")}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeTab === "REJECTED"
              ? "text-blue-400 border-b-2 border-blue-400"
              : "text-gray-400 hover:text-gray-300"
          }`}
        >
          <span className="flex items-center gap-2">
            <XCircle className="w-4 h-4" />
            Rechazados
            {counts.rejected > 0 && (
              <span className="bg-red-500/20 text-red-300 px-2 py-1 rounded-full text-xs">
                {counts.rejected}
              </span>
            )}
          </span>
        </button>
            </div>
          </div>

      {/* Lista de solicitudes */}
      {filteredRegistrations.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400">
            No hay solicitudes {registrationStatusLabels[activeTab].toLowerCase()}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <div className="grid gap-4 min-w-[600px]">
          {filteredRegistrations.map((registration) => (
            <div
              key={registration.id}
              className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 hover:border-blue-400/50 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-xl font-semibold text-white">
                      {registration.user?.nickname || registration.user?.email || "Usuario"}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                    <span className="flex items-center gap-1">
                      <Mail className="w-4 h-4" />
                      {registration.user?.email}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Registrado: {new Date(registration.createdAt).toLocaleDateString("es-PE")}
                    </span>
                  </div>
                </div>

                {/* Acciones solo para pendientes */}
                {activeTab === "PENDING" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(registration.id)}
                      disabled={processingIds.has(registration.id) || getEventStatus(event) === "COMPLETED"}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Aprobar
                    </button>
                    <button
                      onClick={() => handleReject(registration.id)}
                      disabled={processingIds.has(registration.id) || getEventStatus(event) === "COMPLETED"}
                      className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <XCircle className="w-4 h-4" />
                      Rechazar
                    </button>
                  </div>
                )}

                {/* Acción para rechazados: permitir re-aprobar */}
                {activeTab === "REJECTED" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApprove(registration.id)}
                      disabled={processingIds.has(registration.id) || getEventStatus(event) === "COMPLETED"}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Re-aprobar
                    </button>
                  </div>
                )}

                {/* Acción para aprobados: permitir eliminar */}
                {activeTab === "APPROVED" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleRemoveParticipant(registration.user?.id || 0, registration.user?.nickname || "Usuario")}
                      disabled={getEventStatus(event) === "COMPLETED"}
                      className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Trash2 className="w-4 h-4" />
                      Eliminar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
        </div>
      )}
        </>
      )}

      {/* Results Section */}
      {activeSection === "results" && (
        <EventResultsManager 
          eventId={eventId.toString()} 
          isEventCompleted={getEventStatus(event) === "COMPLETED"}
        />
      )}

      {/* Modal Añadir Participante */}
      <Modal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setSelectedUser(null);
        }}
        title="Añadir Participante al Evento"
      >
        <div className="mb-6">
          <UserSearchSelector
            onSelect={(user) => setSelectedUser(user)}
            selectedUser={selectedUser}
            placeholder="Buscar usuario por nickname..."
            label="Seleccionar Usuario"
            showEmail={true}
          />
        </div>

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
            onClick={handleAddParticipant}
            disabled={!selectedUser || isAddingParticipant}
            className="flex-1"
          >
            {isAddingParticipant ? "Añadiendo..." : "Añadir"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
