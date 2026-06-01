"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Calendar, MapPin, Trophy, ArrowLeft, CheckCircle, Clock, XCircle } from "lucide-react";
import { Header } from "@/components/sections/header";
import { getEventBySlug, joinEvent, getMyRegistration } from "@/lib/services/events";
import { getProfile } from "@/lib/services/auth";
import { FactionSelectionModal } from "@/components/factions/FactionSelectionModal";
import { notify } from "@/lib/services/notification.service";
import type { Event, EventRegistration } from "@/types/event";
import { categoryLabels, statusLabels, registrationStatusLabels } from "@/types/event";
import { formatEventDate, getEventStatusColor, getEventStatus } from "@/lib/utils/event-utils";

export default function EventDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [registration, setRegistration] = useState<EventRegistration | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userHasFaction, setUserHasFaction] = useState(false);
  const [showFactionModal, setShowFactionModal] = useState(false);

  useEffect(() => {
    // Verificar si hay token y cargar perfil de usuario
    const checkUserAuth = async () => {
      const token = localStorage.getItem("auth_token");
      const isAuth = !!token;
      setIsAuthenticated(isAuth);

      if (isAuth) {
        try {
          const profile = await getProfile();
          setUserHasFaction(!!profile.factionId);
        } catch (err) {
          console.error("Error cargando perfil:", err);
        }
      }
    };

    checkUserAuth();
  }, []);

  useEffect(() => {
    loadEventData();
  }, [slug, isAuthenticated]);

  const loadEventData = async () => {
    try {
      setIsLoading(true);
      const eventData = await getEventBySlug(slug);
      setEvent(eventData);

      // Si está logueado, verificar si ya se registró
      if (isAuthenticated) {
        try {
          const registrationData = await getMyRegistration(eventData.id);
          setRegistration(registrationData);
        } catch (err: any) {
          // 404 significa que no está registrado, es normal
          if (err.response?.status !== 404) {
            console.error("Error verificando registro:", err);
          }
        }
      }
    } catch (error) {
      console.error("Error cargando evento:", error);
      setError("No se pudo cargar el evento");
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinEvent = async () => {
    if (!event || !isAuthenticated) return;

    // Validar que el usuario tenga una facción
    if (!userHasFaction) {
      notify.warning("[!] Debes unirte a una facción antes de participar en eventos");
      setShowFactionModal(true);
      return;
    }

    try {
      setIsJoining(true);
      setError("");
      await joinEvent(event.id);
      // Recargar datos para mostrar la nueva solicitud
      await loadEventData();
    } catch (err: any) {
      setError(err.response?.data?.error || "Error al solicitar unirse al evento");
    } finally {
      setIsJoining(false);
    }
  };

  const handleFactionSelected = () => {
    setShowFactionModal(false);
    setUserHasFaction(true);
    notify.success(">> Ahora puedes unirte a eventos");
  };

  const getRegistrationStatusIcon = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <CheckCircle className="w-5 h-5 text-green-400" />;
      case "REJECTED":
        return <XCircle className="w-5 h-5 text-red-400" />;
      case "PENDING":
        return <Clock className="w-5 h-5 text-yellow-400" />;
      default:
        return null;
    }
  };

  const getRegistrationStatusColor = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "bg-green-500/20 text-green-300 border-green-500/30";
      case "REJECTED":
        return "bg-red-500/20 text-red-300 border-red-500/30";
      case "PENDING":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-500/30";
      default:
        return "bg-gray-500/20 text-gray-300 border-gray-500/30";
    }
  };

  if (isLoading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
          <div className="text-white text-xl">Cargando evento...</div>
        </div>
      </>
    );
  }

  if (error || !event) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center">
          <div className="text-center">
            <Trophy className="w-24 h-24 text-blue-400/30 mx-auto mb-4" />
            <p className="text-gray-400 text-lg mb-4">{error || "Evento no encontrado"}</p>
            <button
              onClick={() => router.push("/events")}
              className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mx-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Volver a eventos
            </button>
          </div>
        </div>
      </>
    );
  }

  const canJoin = isAuthenticated && !registration && getEventStatus(event) !== "COMPLETED";

  return (
    <>
      <Header />
      <FactionSelectionModal 
        isOpen={showFactionModal} 
        onSuccess={handleFactionSelected}
      />
      <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black">
        <div className="container mx-auto px-4 py-20">
          {/* Botón de volver */}
          <button
            onClick={() => router.push("/events")}
            className="text-blue-400 hover:text-blue-300 flex items-center gap-2 mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver a eventos
          </button>

          <div className="max-w-5xl mx-auto">
          {/* Imagen y título */}
          {event.imageUrl && (
            <div className="w-full mb-8 rounded-lg overflow-hidden border border-blue-600/20">
              <img
                src={event.imageUrl}
                alt={event.name}
                className="w-full h-auto"
              />
            </div>
          )}

          <div className="bg-slate-900/50 backdrop-blur-sm border border-blue-600/20 rounded-lg p-8">
            {/* Header */}
            <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
              <div>
                <h1 className="text-white text-4xl font-bold mb-2">{event.name}</h1>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={`px-3 py-1 text-sm rounded border ${getEventStatusColor(getEventStatus(event))}`}>
                    {statusLabels[getEventStatus(event)]}
                  </span>
                  <span className="px-3 py-1 text-sm rounded border bg-blue-500/20 text-blue-300 border-blue-500/30">
                    {categoryLabels[event.category]}
                  </span>
                </div>
              </div>

              {/* Estado de registro del usuario */}
              {registration && (
                <div
                  className={`px-4 py-3 rounded border flex items-center gap-2 ${getRegistrationStatusColor(
                    registration.status
                  )}`}
                >
                  {getRegistrationStatusIcon(registration.status)}
                  <span className="font-medium">
                    {registrationStatusLabels[registration.status]}
                  </span>
                </div>
              )}
            </div>

            {/* Descripción */}
            {event.description && (
              <div className="mb-8">
                <h2 className="text-white text-xl font-semibold mb-3">Descripción</h2>
                <p className="text-gray-300 leading-relaxed whitespace-pre-wrap">
                  {event.description}
                </p>
              </div>
            )}

            {/* Información del evento */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="space-y-4">
                <h2 className="text-white text-xl font-semibold mb-3">Detalles</h2>

                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-gray-400 text-sm">Fecha y hora</p>
                    <p className="text-white">{formatEventDate(event.date)}</p>
                  </div>
                </div>

                {event.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                    <div>
                      <p className="text-gray-400 text-sm">Ubicación</p>
                      <p className="text-white">{event.location}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Trophy className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
                  <div>
                    <p className="text-gray-400 text-sm">Categoría</p>
                    <p className="text-white">{categoryLabels[event.category]}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Botón de unirse o contacto */}
            {canJoin && (
              <div>
                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded mb-4">
                    {error}
                  </div>
                )}

                {event.contactUrl ? (
                  <a
                    href={event.contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full md:w-auto bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-8 py-3 rounded transition-all text-center"
                  >
                    Contactar al Organizador
                  </a>
                ) : (
                  <button
                    onClick={handleJoinEvent}
                    disabled={isJoining}
                    className="w-full md:w-auto bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-8 py-3 rounded transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isJoining ? "Enviando solicitud..." : "Solicitar Unirme"}
                  </button>
                )}
              </div>
            )}

            {!isAuthenticated && event.status !== "COMPLETED" && (
              <div className="bg-blue-500/10 border border-blue-500/30 text-blue-300 px-4 py-3 rounded">
                {event.contactUrl ? (
                  <a
                    href={event.contactUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    Contactar al organizador
                  </a>
                ) : (
                  <>
                    <button
                      onClick={() => router.push("/")}
                      className="text-blue-400 hover:text-blue-300 underline"
                    >
                      Inicia sesión
                    </button>{" "}
                    para solicitar unirte a este evento
                  </>
                )}
              </div>
            )}

            {event.status === "COMPLETED" && (
              <div className="bg-gray-500/10 border border-gray-500/30 text-gray-300 px-4 py-3 rounded">
                Este evento ha finalizado
              </div>
            )}
          </div>
          </div>
        </div>
      </div>
    </>
  );
}
