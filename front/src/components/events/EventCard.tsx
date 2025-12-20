/**
 * Componente reutilizable de tarjeta de evento
 * Usado en la página principal, listado de eventos y otras secciones
 */

import { Calendar, MapPin, Trophy } from "lucide-react";
import type { Event } from "@/types/event";
import { categoryLabels, statusLabels } from "@/types/event";
import { formatEventDate, getEventStatusColor, getEventStatus } from "@/lib/utils/event-utils";

interface EventCardProps {
  event: Event;
  onClick?: () => void;
  showRegistrationCount?: boolean;
}

/**
 * Tarjeta visual para mostrar información de un evento
 * 
 * Props:
 * - event: Datos del evento a mostrar
 * - onClick: Función a ejecutar al hacer clic (navegación, modal, etc)
 * - showRegistrationCount: Si mostrar el contador de inscritos (default: true)
 * 
 * Características:
 * - Diseño responsive con hover effects
 * - Badge de estado con colores dinámicos
 * - Iconos para fecha, ubicación y categoría
 * - Botón de acción con color según estado
 */
export function EventCard({ event, onClick, showRegistrationCount = true }: EventCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded p-6 hover:border-blue-400/40 transition-all hover:transform hover:scale-105 cursor-pointer"
    >
      {/* Header con título y estado */}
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

      {/* Información del evento */}
      <div className="space-y-3">
        {/* Fecha */}
        <div className="flex items-center gap-2 text-gray-300 text-sm">
          <Calendar className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <span className="line-clamp-2">{formatEventDate(event.date)}</span>
        </div>

        {/* Ubicación */}
        {event.location && (
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
        )}

        {/* Categoría */}
        <div className="flex items-center gap-2 text-gray-300 text-sm">
          <Trophy className="w-4 h-4 text-blue-400 flex-shrink-0" />
          <span>{categoryLabels[event.category]}</span>
        </div>

        {/* Número de inscritos (opcional) */}
        {showRegistrationCount && event._count && event._count.registrations > 0 && (
          <div className="flex items-center gap-2 text-gray-300 text-sm">
            <Trophy className="w-4 h-4 text-blue-400 flex-shrink-0" />
            <span>{event._count.registrations} Inscritos</span>
          </div>
        )}
      </div>

      {/* Botón de acción */}
      <button
        className={`w-full mt-6 py-2 rounded transition-colors ${
          getEventStatus(event) === "COMPLETED"
            ? "bg-gray-700 text-gray-400 cursor-not-allowed"
            : getEventStatus(event) === "ONGOING"
            ? "bg-gradient-to-r from-green-500 to-green-700 hover:from-green-600 hover:to-green-800 text-white"
            : "bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white"
        }`}
        disabled={getEventStatus(event) === "COMPLETED"}
      >
        {getEventStatus(event) === "COMPLETED" 
          ? "Evento Finalizado" 
          : getEventStatus(event) === "ONGOING" 
          ? "Evento en Curso" 
          : "Ver Detalles"}
      </button>
    </div>
  );
}
