/**
 * FactionSelectionModal - Modal OBLIGATORIO para seleccionar facción
 * 
 * CRÍTICO: Este modal bloquea el acceso si el usuario no tiene facción
 * No se puede cerrar hasta que se seleccione una facción
 * 
 * Principios:
 * - Single Responsibility: Solo maneja selección de facción inicial
 * - Cannot be dismissed: No tiene botón de cerrar ni cierra con ESC
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sword, MapPin, Shield } from "lucide-react";
import { factionService } from "@/lib/services/faction.service";
import type { FactionType } from "@/types/faction";
import { THEME_CLASSES } from "@/lib/constants/theme";

interface FactionOption {
  type: FactionType;
  name: string;
  color: string;
  icon: typeof Sword;
  description: string;
  region: string;
}

const FACTIONS: FactionOption[] = [
  {
    type: "NORTE",
    name: "Facción Norte",
    color: "#3B82F6", // blue
    icon: Shield,
    description: "Representando la región norte de Perú",
    region: "Tumbes, Piura, Lambayeque, La Libertad, Cajamarca, Amazonas",
  },
  {
    type: "CENTRO",
    name: "Facción Centro",
    color: "#10B981", // green
    icon: Sword,
    description: "Representando la región central de Perú",
    region: "Lima, Callao, Áncash, Huánuco, Pasco, Junín, Huancavelica, Ucayali",
  },
  {
    type: "SUR",
    name: "Facción Sur",
    color: "#EF4444", // red
    icon: MapPin,
    description: "Representando la región sur de Perú",
    region: "Ica, Ayacucho, Apurímac, Cusco, Arequipa, Puno, Moquegua, Tacna, Madre de Dios",
  },
];

interface FactionSelectionModalProps {
  isOpen: boolean;
  onSuccess: () => void;
}

export function FactionSelectionModal({ isOpen, onSuccess }: FactionSelectionModalProps) {
  const [selectedFaction, setSelectedFaction] = useState<FactionType | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!selectedFaction) {
      setError("Por favor selecciona una facción");
      return;
    }

    setIsSubmitting(true);
    setError("");

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No estás autenticado");
      }

      await factionService.joinFaction({ factionType: selectedFaction }, token);
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Error al unirse a la facción");
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedFactionData = FACTIONS.find((f) => f.type === selectedFaction);

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
      <div className="bg-slate-900 border-2 border-blue-600/40 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="p-8 border-b border-blue-600/30 text-center">
          <div className="inline-block p-4 rounded-full bg-blue-500/10 border border-blue-500/30 mb-4">
            <Shield className="w-12 h-12 text-blue-400" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-2">¡Únete a una Facción!</h2>
          <p className={THEME_CLASSES.TEXT_TERTIARY}>
            Elige la facción que representará tu región. Esta decisión es importante y podrás
            cambiarla solo después de 1 año.
          </p>
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {FACTIONS.map((faction) => {
              const Icon = faction.icon;
              const isSelected = selectedFaction === faction.type;

              return (
                <button
                  key={faction.type}
                  onClick={() => setSelectedFaction(faction.type)}
                  className={`
                    relative p-6 rounded-lg border-2 transition-all duration-300
                    ${
                      isSelected
                        ? "border-current scale-105 shadow-xl"
                        : "border-blue-600/20 hover:border-blue-400/40 hover:scale-102"
                    }
                    bg-slate-900/50 backdrop-blur-sm
                  `}
                  style={{
                    borderColor: isSelected ? faction.color : undefined,
                    boxShadow: isSelected ? `0 0 30px ${faction.color}40` : undefined,
                  }}
                >
                  {/* Icono con color de facción */}
                  <div
                    className={`
                      inline-flex p-4 rounded-lg mb-4 transition-all
                      ${isSelected ? "scale-110" : ""}
                    `}
                    style={{
                      backgroundColor: `${faction.color}20`,
                      borderColor: `${faction.color}50`,
                      border: "1px solid",
                    }}
                  >
                    <Icon className="w-8 h-8" style={{ color: faction.color }} />
                  </div>

                  {/* Nombre */}
                  <h3 className="text-xl font-bold text-white mb-2">{faction.name}</h3>

                  {/* Descripción */}
                  <p className="text-sm text-gray-400 mb-4">{faction.description}</p>

                  {/* Regiones */}
                  <div className="pt-4 border-t border-blue-600/20">
                    <p className="text-xs text-gray-500 font-medium mb-1">Regiones:</p>
                    <p className="text-xs text-gray-400 leading-relaxed">{faction.region}</p>
                  </div>

                  {/* Indicador de selección */}
                  {isSelected && (
                    <div className="absolute top-3 right-3">
                      <div
                        className="w-6 h-6 rounded-full flex items-center justify-center"
                        style={{ backgroundColor: faction.color }}
                      >
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clipRule="evenodd"
                          />
                        </svg>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Información adicional sobre facción seleccionada */}
          {selectedFactionData && (
            <div
              className="p-6 rounded-lg mb-6 border-2 transition-all"
              style={{
                backgroundColor: `${selectedFactionData.color}10`,
                borderColor: `${selectedFactionData.color}40`,
              }}
            >
              <h4 className="font-bold text-white mb-2">Has seleccionado: {selectedFactionData.name}</h4>
              <p className="text-sm text-gray-300">
                Representarás a las regiones: <span className="font-medium">{selectedFactionData.region}</span>
              </p>
              <p className="text-sm text-gray-400 mt-2">
                💡 Podrás cambiar de facción solo después de 1 año desde tu ingreso
              </p>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          {/* Botón de confirmación */}
          <Button
            variant="primary"
            size="lg"
            onClick={handleSubmit}
            disabled={!selectedFaction || isSubmitting}
            isLoading={isSubmitting}
            className="w-full text-lg"
          >
            {isSubmitting ? "Uniéndose..." : "Confirmar y Unirse"}
          </Button>

          <p className="text-center text-xs text-gray-500 mt-4">
            Al unirte a una facción, aceptas representar tu región en todos los eventos y rankings
          </p>
        </div>
      </div>
    </div>
  );
}
