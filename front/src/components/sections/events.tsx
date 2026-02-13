"use client";

import { Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getEvents } from "@/lib/services/events";
import type { Event } from "@/types/event";
import { getUpcomingEvents } from "@/lib/utils/event-utils";
import { EventCard } from "@/components/events/EventCard";

/**
 * Componente de sección de eventos para la página principal
 * 
 * Características:
 * - Muestra los 3 eventos más próximos por fecha
 * - Filtra solo eventos UPCOMING y ONGOING (excluye COMPLETED)
 * - Reutiliza EventCard para consistencia visual
 * - Navega al detalle del evento al hacer clic
 */
export function Events() {
  const router = useRouter();
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUpcomingEvents();
  }, []);

  /**
   * Carga los 3 eventos más próximos de la base de datos
   * Ordena por fecha ascendente y toma los primeros 3
   */
  const loadUpcomingEvents = async () => {
    try {
      const allEvents = await getEvents(false);
      const upcoming = getUpcomingEvents(allEvents, 6, false); // Aumentar a 6 para tener suficientes
      setUpcomingEvents(upcoming);
    } catch (error) {
      console.error("Error cargando eventos próximos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Separar eventos por tipo y limitar a 3 cada uno
  const fpbEvents = upcomingEvents.filter(e => !e.contactUrl).slice(0, 3);
  const communityEvents = upcomingEvents.filter(e => e.contactUrl).slice(0, 3);

  if (isLoading) {
    return (
      <section id="events" className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-white text-4xl font-bold mb-4">Próximos Eventos</h2>
          <p className="text-gray-300 text-lg">
            Compite por gloria y premios increíbles
          </p>
        </div>
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando eventos...</p>
        </div>
      </section>
    );
  }

  return (
    <section id="events" className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-8 md:mb-12">
        <h2 className="text-white text-2xl md:text-4xl font-bold mb-4">Próximos Eventos</h2>
        <p className="text-gray-300 text-base md:text-lg">
          Compite por gloria y premios increíbles
        </p>
      </div>

      {upcomingEvents.length === 0 ? (
        <div className="text-center py-12">
          <Trophy className="w-24 h-24 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">
            No hay eventos próximos disponibles en este momento
          </p>
        </div>
      ) : (
        <div className="space-y-12 max-w-7xl mx-auto">
          {/* Sección: Eventos FPB */}
          {fpbEvents.length > 0 && (
            <div>
              <h3 className="text-white text-2xl font-bold mb-6 flex items-center gap-3">
                <Trophy className="w-6 h-6 text-blue-400" />
                Eventos FPB
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {fpbEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onClick={() => router.push(`/events/${event.slug}`)}
                    showRegistrationCount={false}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Sección: Eventos de otras comunidades */}
          {communityEvents.length > 0 && (
            <div>
              <h3 className="text-white text-2xl font-bold mb-6 flex items-center gap-3">
                <Trophy className="w-6 h-6 text-blue-400" />
                Eventos de otras comunidades
              </h3>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {communityEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onClick={() => router.push(`/events/${event.slug}`)}
                    showRegistrationCount={true}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
