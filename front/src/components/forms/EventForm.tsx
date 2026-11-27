"use client";

import { useState, useEffect } from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { X, Calendar, AlertTriangle } from "lucide-react";
import { createEvent, updateEvent } from "@/lib/services/events";
import { customRankingService, type CustomRanking } from "@/lib/services/ranking.service";
import type { CreateEventData, UpdateEventData, Event, EventCategory, EventStatus } from "@/types/event";
import { getEventStatus } from "@/lib/utils/event-utils";
import { categoryLabels, statusLabels } from "@/types/event";
import { EventImageUpload } from "@/components/events/EventImageUpload";
import { toApiError } from "@/lib/utils/error-utils";

interface EventFormProps {
  onClose: () => void;
  onSuccess: () => void;
  event?: Event; // Para editar un evento existente
}

export default function EventForm({ onClose, onSuccess, event }: EventFormProps) {
  const isEventCompleted = event ? getEventStatus(event) === "COMPLETED" : false;

  const [formData, setFormData] = useState({
    name: event?.name || "",
    description: event?.description || "",
    date: event ? new Date(event.date) : new Date(),
    location: event?.location || "",
    category: (event?.category || "STANDARD") as EventCategory,
    imageUrl: event?.imageUrl || "",
    status: (event?.status === null ? undefined : event?.status) as EventStatus | undefined, // null = undefined (automático)
    customRankingId: event?.customRankingId !== undefined ? event.customRankingId : undefined,
    contactUrl: event?.contactUrl || "",
  });

  const [isExternalEvent, setIsExternalEvent] = useState(!!event?.contactUrl);

  const [rankings, setRankings] = useState<CustomRanking[]>([]);
  const [isLoadingRankings, setIsLoadingRankings] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Cargar lista de rankings de comunidad al montar el componente
  useEffect(() => {
    async function loadRankings() {
      try {
        const token = localStorage.getItem("auth_token");
        if (token) {
          const data = await customRankingService.getAllRankings(token);
          setRankings(data);
        }
      } catch (err) {
        console.error("Error al cargar rankings:", err);
      } finally {
        setIsLoadingRankings(false);
      }
    }
    loadRankings();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validaciones
    if (!formData.name.trim()) {
      setError("El nombre del evento es requerido");
      return;
    }

    if (!formData.location.trim()) {
      setError("La ubicación del evento es requerida");
      return;
    }

    // La fecha debe ser futura (excepto si estamos editando)
    if (!event && formData.date < new Date()) {
      setError("La fecha del evento debe ser futura");
      return;
    }

    // Validar URL de contacto si es evento externo
    if (isExternalEvent && !formData.contactUrl.trim()) {
      setError("La URL de contacto es requerida para eventos de otra organización");
      return;
    }

    try {
      setIsSubmitting(true);

      if (event) {
        // Editar evento existente
        const updatePayload: UpdateEventData = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          date: formData.date.toISOString(),
          location: formData.location.trim(),
          category: formData.category,
          imageUrl: formData.imageUrl.trim() || undefined,
          ...(formData.status ? { status: formData.status } : {}),
          customRankingId: formData.customRankingId !== undefined ? formData.customRankingId : null,
          contactUrl: isExternalEvent ? formData.contactUrl.trim() : null,
        };
        await updateEvent(event.id, updatePayload);
      } else {
        // Crear nuevo evento
        const createPayload: CreateEventData = {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          date: formData.date.toISOString(),
          location: formData.location.trim(),
          category: formData.category,
          imageUrl: formData.imageUrl.trim() || undefined,
          customRankingId: formData.customRankingId || undefined,
          contactUrl: isExternalEvent ? formData.contactUrl.trim() : undefined,
        };
        await createEvent(createPayload);
      }

      onSuccess();
      onClose();
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.response?.data?.error || "Error al guardar el evento");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-blue-600/30 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-blue-600/20">
          <h2 className="text-white text-2xl font-bold">
            {event ? "Editar Evento" : "Crear Evento"}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {isEventCompleted && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 text-yellow-300 px-4 py-3 rounded">
              <AlertTriangle className="w-4 h-4 inline mr-2" />
              Este evento está finalizado y no se puede modificar.
            </div>
          )}
          
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded">
              {error}
            </div>
          )}

          {/* Nombre */}
          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Nombre del evento <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Torneo Regional Beyblade 2025"
              className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isEventCompleted}
              required
            />
          </div>

          {/* Descripción */}
          <div>
            <label className="block text-gray-300 mb-2 font-medium">Descripción</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe los detalles del evento, reglas, premios, etc."
              rows={4}
              className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors resize-none disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isEventCompleted}
            />
          </div>

          {/* Fecha y hora */}
          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Fecha y hora <span className="text-red-400">*</span>
            </label>
            <div className="relative">
              <DatePicker
                selected={formData.date}
                onChange={(date) => setFormData({ ...formData, date: date || new Date() })}
                showTimeSelect
                timeFormat="HH:mm"
                timeIntervals={30}
                dateFormat="dd/MM/yyyy HH:mm"
                minDate={event ? undefined : new Date()} // Solo bloquear en creación
                className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                wrapperClassName="w-full"
                calendarClassName="bg-slate-800 border-blue-600/30"
                disabled={isEventCompleted}
                required
              />
              <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
            <p className="text-gray-500 text-sm mt-1">
              Selecciona la fecha y hora del evento
            </p>
          </div>

          {/* Ubicación */}
          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Ubicación <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Lima, Perú - Centro Comercial XYZ"
              className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isEventCompleted}
              required
            />
          </div>

          {/* Categoría */}
          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Categoría <span className="text-red-400">*</span>
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as EventCategory })}
              className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isEventCompleted}
              required
            >
              {Object.entries(categoryLabels).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {/* Imagen del evento */}
          <EventImageUpload
            currentImageUrl={formData.imageUrl}
            onImageChange={(url: string) => setFormData({ ...formData, imageUrl: url })}
            disabled={isEventCompleted}
          />

          {/* Ranking de Comunidad (Opcional) */}
          <div>
            <label className="block text-gray-300 mb-2 font-medium">
              Ranking de Comunidad (Opcional)
            </label>
            <select
              value={formData.customRankingId === null || formData.customRankingId === undefined ? "" : formData.customRankingId}
              onChange={(e) =>
                setFormData({ ...formData, customRankingId: e.target.value ? Number(e.target.value) : null })
              }
              className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoadingRankings || isEventCompleted}
            >
              <option value="">Evento Normal (solo ranking global)</option>
              {rankings.map((ranking) => (
                <option key={ranking.id} value={ranking.id}>
                  {ranking.name}
                </option>
              ))}
            </select>
            <p className="text-gray-500 text-sm mt-1">
              Los puntos del evento se sumarán al ranking global y al ranking de comunidad seleccionado
            </p>
          </div>

          {/* Checkbox: Evento de otra organización */}
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={isExternalEvent}
                onChange={(e) => {
                  setIsExternalEvent(e.target.checked);
                  if (!e.target.checked) {
                    setFormData({ ...formData, contactUrl: "" });
                  }
                }}
                className="w-5 h-5 bg-slate-800 border border-blue-600/30 rounded focus:ring-2 focus:ring-blue-400 text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isEventCompleted}
              />
              <span className="text-gray-300 font-medium">
                Evento de otra organización
              </span>
            </label>
            <p className="text-gray-500 text-sm mt-1 ml-8">
              Los usuarios no podrán inscribirse, solo contactar al organizador
            </p>
          </div>

          {/* URL de Contacto (solo si es evento externo) */}
          {isExternalEvent && (
            <div>
              <label className="block text-gray-300 mb-2 font-medium">
                URL de Contacto <span className="text-red-400">*</span>
              </label>
              <input
                type="url"
                value={formData.contactUrl}
                onChange={(e) => setFormData({ ...formData, contactUrl: e.target.value })}
                placeholder="https://wa.me/51987654321 o https://t.me/usuario"
                className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isEventCompleted}
                required
              />
              <p className="text-gray-500 text-sm mt-1">
                Los usuarios verán un botón de contacto en lugar de solicitar unirse
              </p>
            </div>
          )}

          {/* Estado manual (solo al editar) */}
          {event && (
            <div>
              <label className="block text-gray-300 mb-2 font-medium">
                Estado del evento
              </label>
              <select
                value={formData.status || ""}
                onChange={(e) =>
                  setFormData({ ...formData, status: (e.target.value || undefined) as EventStatus | undefined })
                }
                className="w-full bg-slate-800 text-white px-4 py-3 rounded border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isEventCompleted}
              >
                <option value="">Automático (basado en fecha)</option>
                {Object.entries(statusLabels)
                  .filter(([key]) => key !== "COMPLETED") // Eliminar opción COMPLETED
                  .map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
              </select>
              <p className="text-gray-500 text-sm mt-1">
                {isEventCompleted 
                  ? "El evento está finalizado y no se puede modificar"
                  : "Dejar en 'Automático' para que se calcule según la fecha. Usa el botón 'Finalizar evento' para marcar como finalizado."}
              </p>
            </div>
          )}

          {/* Botones */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-700 hover:bg-gray-600 text-white px-6 py-3 rounded transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isEventCompleted}
              className="flex-1 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-6 py-3 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Guardando..." : event ? "Guardar Cambios" : "Crear Evento"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
