"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Trophy, Plus, Search, Calendar, Users, MapPin, Edit, Trash2 } from "lucide-react";
import { getEvents, deleteEvent } from "@/lib/services/events";
import type { Event } from "@/types/event";
import { categoryLabels, statusLabels } from "@/types/event";
import EventForm from "@/components/forms/EventForm";
import { notify } from "@/lib/services/notification.service";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [searchQuery, events]);

  const loadEvents = async () => {
    try {
      const data = await getEvents(true);
      setEvents(data);
    } catch (error) {
      console.error("Error cargando eventos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filterEvents = () => {
    if (!searchQuery.trim()) {
      setFilteredEvents(events);
      return;
    }

    const filtered = events.filter(
      (e) =>
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.location?.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredEvents(filtered);
  };

  const handleDelete = async (eventId: number, eventName: string) => {
    notify.confirm({
      title: "Eliminar evento",
      message: `¿Estás seguro de eliminar el evento "${eventName}"? Esta acción no se puede deshacer.`,
      confirmText: "Eliminar",
      onConfirm: async () => {
        try {
          await deleteEvent(eventId);
          await loadEvents();
          notify.success("Evento eliminado correctamente");
        } catch (error) {
          console.error("Error eliminando evento:", error);
          notify.error("Error al eliminar el evento");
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

  return (
    <div className="p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <Trophy className="w-8 h-8 text-blue-400" />
          Gestión de Eventos
        </h1>
        <p className="text-gray-400">
          Administra eventos, resultados y estadísticas
        </p>
      </div>

      {/* Barra de acciones */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        {/* Buscador */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar eventos..."
            className="w-full bg-slate-900 text-white pl-10 pr-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
          />
        </div>

        {/* Botón crear evento */}
        <button
          onClick={() => setShowCreateForm(true)}
          className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          Crear Evento
        </button>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-12 text-gray-400">Cargando eventos...</div>
      )}

      {/* Lista vacía */}
      {!isLoading && filteredEvents.length === 0 && (
        <div className="text-center py-12">
          <Trophy className="w-16 h-16 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400">
            {searchQuery ? "No se encontraron eventos" : "No hay eventos creados"}
          </p>
        </div>
      )}

      {/* Lista de eventos */}
      <div className="grid gap-4">
        {filteredEvents.map((event) => (
          <div
            key={event.id}
            className="bg-slate-900 border border-blue-600/30 rounded-lg p-6 hover:border-blue-400/50 transition-colors"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-semibold text-white">{event.name}</h3>
                  <span className={`px-3 py-1 text-sm rounded border ${getStatusColor(event.status)}`}>
                    {statusLabels[event.status]}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {formatDate(event.date)}
                  </span>
                  {event.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {event.location}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {event._count?.registrations || 0} participantes
                  </span>
                  <span className="flex items-center gap-1">
                    <Trophy className="w-4 h-4" />
                    {categoryLabels[event.category]}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => router.push(`/admin/events/${event.id}`)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors text-sm font-medium"
              >
                Gestionar Solicitudes
              </button>
              <button
                onClick={() => setEditingEvent(event)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                Editar
              </button>
              <button
                onClick={() => handleDelete(event.id, event.name)}
                className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-300 rounded transition-colors text-sm font-medium flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de crear evento */}
      {showCreateForm && (
        <EventForm
          onClose={() => setShowCreateForm(false)}
          onSuccess={loadEvents}
        />
      )}

      {/* Modal de editar evento */}
      {editingEvent && (
        <EventForm
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onSuccess={loadEvents}
        />
      )}
    </div>
  );
}
