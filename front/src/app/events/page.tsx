"use client";

import { useEffect, useState } from "react";
import { Calendar, MapPin, Users, Trophy, Clock, Search } from "lucide-react";
import { getEvents } from "@/lib/services/events";
import type { Event } from "@/types/event";
import { categoryLabels, statusLabels } from "@/types/event";
import { useRouter } from "next/navigation";
import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { formatEventDate, getEventStatusColor, getEventStatus } from "@/lib/utils/event-utils";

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
      console.log("Eventos cargados:", data);
      console.log("Primer evento contactUrl:", data[0]?.contactUrl);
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
      filtered = filtered.filter((e) => getEventStatus(e) === statusFilter);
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

  // Separar eventos próximos y en curso por tipo
  const activeEvents = filteredEvents.filter((e) => {
    const status = getEventStatus(e);
    return status === "UPCOMING" || status === "ONGOING";
  });
  const fpbEvents = activeEvents.filter((e) => !e.contactUrl);
  const communityEvents = activeEvents.filter((e) => e.contactUrl);
  const completedEvents = filteredEvents.filter((e) => getEventStatus(e) === "COMPLETED");

  // Determinar si mostrar secciones separadas
  const showSeparateSections = (statusFilter === "all" || statusFilter === "UPCOMING" || statusFilter === "ONGOING") && !searchQuery.trim();

  // Componente reutilizable para tarjeta de evento
  const EventCard = ({ event }: { event: Event }) => (
    <div
      onClick={() => router.push(`/events/${event.slug}`)}
      className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded hover:border-blue-400/40 transition-all hover:transform hover:scale-105 cursor-pointer overflow-hidden"
    >
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-white text-xl font-semibold flex-1 pr-2">
            {event.name}
          </h3>
          <span
            className={`px-3 py-1 text-sm rounded border ${getEventStatusColor(getEventStatus(event))}`}
          >
            {statusLabels[getEventStatus(event)]}
          </span>
        </div>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className="line-clamp-1">{formatEventDate(event.date)}</span>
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
        </div>

        <button
          className={`w-full mt-6 py-2 rounded transition-colors ${
            getEventStatus(event) === "COMPLETED"
              ? "bg-gray-700 text-gray-400 cursor-not-allowed"
              : "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white"
          }`}
          disabled={getEventStatus(event) === "COMPLETED"}
        >
          {getEventStatus(event) === "COMPLETED" ? "Evento Finalizado" : "Ver Detalles"}
        </button>
      </div>
    </div>
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
        <div className="text-white text-xl">Cargando eventos...</div>
      </div>
    );
  }

  return (
    <>
      <Header />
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
        ) : showSeparateSections ? (
          <div className="max-w-7xl mx-auto space-y-12">
            {/* Sección: Eventos FPB */}
            {fpbEvents.length > 0 && (
              <div>
                <h2 className="text-white text-3xl font-bold mb-6 flex items-center gap-3">
                  <Trophy className="w-8 h-8 text-blue-400" />
                  Eventos FPB
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {fpbEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* Sección: Eventos de otras comunidades */}
            {communityEvents.length > 0 && (
              <div>
                <h2 className="text-white text-3xl font-bold mb-6 flex items-center gap-3">
                  <Users className="w-8 h-8 text-blue-400" />
                  Eventos de otras comunidades
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {communityEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}

            {/* Sección: Eventos completados (si está en filtro "all") */}
            {statusFilter === "all" && completedEvents.length > 0 && (
              <div>
                <h2 className="text-white text-3xl font-bold mb-6 flex items-center gap-3">
                  <Clock className="w-8 h-8 text-gray-400" />
                  Eventos Finalizados
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {completedEvents.map((event) => (
                    <EventCard key={event.id} event={event} />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {filteredEvents.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </div>
      </div>
      <Footer />
    </>
  );
}
