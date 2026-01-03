"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Trophy, Plus, Minus } from "lucide-react";

/**
 * Props del modal de edición de puntos de resultado de evento
 */
interface EventResultPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  participant: {
    userId: string;
    nickname: string;
    points: number;
    position: number | null;
  } | null;
  onSave: (userId: string, newPoints: number) => Promise<void>;
}

/**
 * Modal para editar puntos de un participante en un evento
 * 
 * Características:
 * - Sistema delta: modifica puntos con +/- en lugar de establecer valor absoluto
 * - Botones rápidos para incrementar/decrementar de 1 en 1
 * - Input manual para cambios personalizados
 * - Previsualización del nuevo total antes de guardar
 * - Validación: no permite guardar si delta es 0 (sin cambios)
 * 
 * UX:
 * - Muestra puntos actuales prominentemente
 * - Feedback visual del cambio (positivo en verde, negativo en rojo)
 * - Deshabilita botón de guardar si no hay cambios
 */
export function EventResultPointsModal({ isOpen, onClose, participant, onSave }: EventResultPointsModalProps) {
  // Estado para el delta de puntos (cuánto agregar o quitar)
  const [pointsToAdd, setPointsToAdd] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  /**
   * Guarda los cambios calculando el nuevo total
   * Solo se ejecuta si hay un cambio efectivo (pointsToAdd !== 0)
   */
  const handleSave = async () => {
    if (!participant || pointsToAdd === 0) return;
    
    setIsLoading(true);
    try {
      const newPoints = participant.points + pointsToAdd;
      await onSave(participant.userId, newPoints);
      setPointsToAdd(0); // Resetear delta después de guardar
      onClose();
    } catch (error) {
      console.error("Error actualizando puntos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Cierra el modal y resetea el estado
   */
  const handleClose = () => {
    setPointsToAdd(0);
    onClose();
  };

  if (!participant) return null;

  // Calcular previsualización del nuevo total
  const newTotal = participant.points + pointsToAdd;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Modificar Puntos - ${participant.nickname}`}
    >
      <div className="space-y-4">
        {/* Puntos actuales */}
        <div className="bg-slate-800 border border-blue-600/30 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Puntos Actuales</p>
          <p className="text-4xl font-bold text-blue-400">{participant.points}</p>
        </div>

        {/* Control de puntos a agregar/quitar */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Agregar o Quitar Puntos
          </label>
          <div className="flex items-center gap-2 md:gap-3">
            <button
              onClick={() => setPointsToAdd(pointsToAdd - 1)}
              className="p-2 md:p-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors flex-shrink-0"
            >
              <Minus className="w-4 h-4 md:w-5 md:h-5" />
            </button>
            
            <input
              type="number"
              value={pointsToAdd}
              onChange={(e) => setPointsToAdd(Number(e.target.value))}
              className="flex-1 min-w-0 bg-slate-800 text-white px-2 md:px-4 py-2 md:py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors text-center text-lg md:text-xl font-semibold"
            />
            
            <button
              onClick={() => setPointsToAdd(pointsToAdd + 1)}
              className="p-2 md:p-3 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg transition-colors flex-shrink-0"
            >
              <Plus className="w-4 h-4 md:w-5 md:h-5" />
            </button>
          </div>
          <p className="text-sm text-gray-400 mt-2">
            {pointsToAdd !== 0 && (
              <>
                Nuevo total: <span className="font-semibold text-blue-400">{newTotal}</span> puntos
                {pointsToAdd > 0 ? ` (+${pointsToAdd})` : ` (${pointsToAdd})`}
              </>
            )}
          </p>
        </div>

        <div className="flex justify-end gap-3 mt-6">
          <Button
            variant="ghost"
            onClick={handleClose}
            disabled={isLoading}
          >
            Cancelar
          </Button>
          <Button
            onClick={handleSave}
            isLoading={isLoading}
            disabled={pointsToAdd === 0}
          >
            Guardar Cambios
          </Button>
        </div>
      </div>
    </Modal>
  );
}
