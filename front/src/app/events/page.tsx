"use client";

import { useEffect, useState } from "react";
import { Calendar, MapPin, Users, Trophy, Clock, Search } from "lucide-react";
import { getEvents } from "@/lib/events";
import type { Event } from "@/types/event";
import { categoryLabels, statusLabels } from "@/types/event";
import { useRouter } from "next/navigation";

export default function EventsPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [filteredEvents, setFilteredEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "UPCOMING" | "ONGOING" | "COMPLETED">("all");

  useEffect(() => {
    loadEvents();
  }, []);

  useEffect(() => {
    filterEvents();
  }, [searchQuery, statusFilter, events]);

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
    let filtered = events;

    if (statusFilter !== "all") {
      filtered = filtered.filter((e) => e.status === statusFilter);
    }

    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (e) =>
          e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.location?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredEvents(filtered);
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("es-PE", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Cargando eventos...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
      {/* Header */}
      <div className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h1 className="text-white text-5xl font-bold mb-4 flex items-center justify-center gap-3">
            <Trophy className="w-12 h-12 text-blue-400" />
            Eventos de Beyblade
          </h1>
          <p className="text-gray-300 text-lg">
            Únete a los torneos más emocionantes de Beyblade en Perú
          </p>
        </div>

        {/* Filtros y búsqueda */}
        <div className="max-w-7xl mx-auto mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Búsqueda */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar eventos..."
                className="w-full bg-slate-900/50 text-white pl-10 pr-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors"
              />
            </div>

            {/* Filtro de estado */}
            <div className="flex gap-2">
              {["all", "UPCOMING", "ONGOING", "COMPLETED"].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status as any)}
                  className={`px-4 py-3 rounded transition-colors ${
                    statusFilter === status
                      ? "bg-blue-600 text-white"
                      : "bg-slate-900/50 text-gray-300 hover:bg-slate-800 border border-blue-600/30"
                  }`}
                >
                  {status === "all" ? "Todos" : statusLabels[status as keyof typeof statusLabels]}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Lista de eventos */}
        {filteredEvents.length === 0 ? (
          <div className="text-center py-20">
            <Trophy className="w-24 h-24 text-blue-400/30 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">
              {searchQuery || statusFilter !== "all"
                ? "No se encontraron eventos con los filtros aplicados"
                : "No hay eventos disponibles"}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {filteredEvents.map((event) => (
              <div
                key={event.id}
                onClick={() => router.push(`/events/${event.slug}`)}
                className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded hover:border-blue-400/40 transition-all hover:transform hover:scale-105 cursor-pointer overflow-hidden"
              >
                {/* Imagen del evento */}
                {event.imageUrl && (
                  <div className="w-full h-48 overflow-hidden">
                    <img
                      src={event.imageUrl}
                      alt={event.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="p-6">
                  {/* Header con título y estado */}
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-white text-xl font-semibold flex-1 pr-2">
                      {event.name}
                    </h3>
                    <span
                      className={`px-3 py-1 text-sm rounded border ${getStatusColor(event.status)}`}
                    >
                      {statusLabels[event.status]}
                    </span>
                  </div>

                  {/* Descripción */}
                  {event.description && (
                    <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                      {event.description}
                    </p>
                  )}

                  {/* Información del evento */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gray-300 text-sm">
                      <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span className="line-clamp-1">{formatDate(event.date)}</span>
                    </div>

                    {event.location && (
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        <span className="line-clamp-1">{event.location}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 text-gray-300 text-sm">
                      <Trophy className="w-4 h-4 text-blue-400 flex-shrink-0" />
                      <span>{categoryLabels[event.category]}</span>
                    </div>

                    {event._count && (
                      <div className="flex items-center gap-2 text-gray-300 text-sm">
                        <Users className="w-4 h-4 text-blue-400 flex-shrink-0" />
                        <span>{event._count.registrations} Participantes</span>
                      </div>
                    )}
                  </div>

                  {/* Botón de acción */}
                  <button
                    className={`w-full mt-6 py-2 rounded transition-colors ${
                      event.status === "COMPLETED"
                        ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                        : "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white"
                    }`}
                    disabled={event.status === "COMPLETED"}
                  >
                    {event.status === "COMPLETED" ? "Evento Finalizado" : "Ver Detalles"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
