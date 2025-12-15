"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Users, CheckCircle, XCircle, Clock, Mail, Calendar, MapPin, Trophy, Award } from "lucide-react";
import { getEventById, getEventRegistrations, manageRegistration } from "@/lib/services/events";
import type { Event, EventRegistration } from "@/types/event";
import { categoryLabels, statusLabels, registrationStatusLabels } from "@/types/event";
import EventResultsManager from "@/components/admin/EventResultsManager";
import { notify } from "@/lib/services/notification.service";

export default function EventManagementPage() {
  const params = useParams();
  const router = useRouter();
  const eventId = parseInt(params.id as string);

  const [event, setEvent] = useState<Event | null>(null);
  const [registrations, setRegistrations] = useState<EventRegistration[]>([]);
  const [filteredRegistrations, setFilteredRegistrations] = useState<EventRegistration[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<"registrations" | "results">("registrations");
  const [activeTab, setActiveTab] = useState<"PENDING" | "APPROVED" | "REJECTED">("PENDING");
  const [processingIds, setProcessingIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadData();
  }, [eventId]);

  useEffect(() => {
    filterRegistrations();
  }, [activeTab, registrations]);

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
    const filtered = registrations.filter((r) => r.status === activeTab);
    setFilteredRegistrations(filtered);
  };

  const handleApprove = async (registrationId: number) => {
    setProcessingIds((prev) => new Set(prev).add(registrationId));
    try {
      await manageRegistration(registrationId, "approve");
      await loadData();
      notify.success("Solicitud aprobada correctamente");
    } catch (error) {
      console.error("Error aprobando solicitud:", error);
      notify.error("Error al aprobar la solicitud");
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(registrationId);
        return newSet;
      });
    }
  };

  const handleReject = async (registrationId: number) => {
    notify.confirm({
      title: "Rechazar solicitud",
      message: "¿Estás seguro de rechazar esta solicitud?",
      confirmText: "Rechazar",
      onConfirm: async () => {
        setProcessingIds((prev) => new Set(prev).add(registrationId));
        try {
          await manageRegistration(registrationId, "reject");
          await loadData();
          notify.success("Solicitud rechazada");
        } catch (error) {
          console.error("Error rechazando solicitud:", error);
          notify.error("Error al rechazar la solicitud");
        } finally {
          setProcessingIds((prev) => {
            const newSet = new Set(prev);
            newSet.delete(registrationId);
            return newSet;
          });
        }
      },
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("es-PE", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "UPCOMING":
        return "bg-blue-500/20 text-blue-300 border-blue-500/30";
      case "ONGOING":
        return "bg-green-500/20 text-green-300 border-green-500/30";
      case "COMPLETED":
        return "bg-gray-500/20 text-gray-300 border-gray-500/30";
      default:
        return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  const getCounts = () => {
    return {
      pending: registrations.filter((r) => r.status === "PENDING").length,
      approved: registrations.filter((r) => r.status === "APPROVED").length,
      rejected: registrations.filter((r) => r.status === "REJECTED").length,
    };
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="text-center py-12 text-gray-400">Cargando...</div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="p-8">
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
    <div className="p-8">
      {/* Header */}
      <button
        onClick={() => router.push("/admin/events")}
        className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Volver a eventos
      </button>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-blue-400" />
          {event.name}
        </h1>
        <p className="text-gray-400">Gestiona las solicitudes de participación</p>
      </div>

      {/* Información del evento */}
      <div className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 mb-6">
        <div className="flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2 text-gray-300">
            <Calendar className="w-4 h-4 text-blue-400" />
            {formatDate(event.date)}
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
          <span className={`px-3 py-1 text-sm rounded border ${getStatusColor(event.status)}`}>
            {statusLabels[event.status]}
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
          {/* Tabs */}
          <div className="flex gap-2 mb-6 border-b border-blue-600/20">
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

      {/* Lista de solicitudes */}
      {filteredRegistrations.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400">
            No hay solicitudes {registrationStatusLabels[activeTab].toLowerCase()}
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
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
                      disabled={processingIds.has(registration.id)}
                      className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Aprobar
                    </button>
                    <button
                      onClick={() => handleReject(registration.id)}
                      disabled={processingIds.has(registration.id)}
                      className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded transition-colors text-sm font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <XCircle className="w-4 h-4" />
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
        </>
      )}

      {/* Results Section */}
      {activeSection === "results" && (
        <EventResultsManager eventId={eventId.toString()} />
      )}
    </div>
  );
}
