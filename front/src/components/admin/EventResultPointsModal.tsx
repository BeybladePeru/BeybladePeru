"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Trophy, Plus, Minus } from "lucide-react";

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

export function EventResultPointsModal({ isOpen, onClose, participant, onSave }: EventResultPointsModalProps) {
  const [pointsToAdd, setPointsToAdd] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!participant || pointsToAdd === 0) return;
    
    setIsLoading(true);
    try {
      const newPoints = participant.points + pointsToAdd;
      await onSave(participant.userId, newPoints);
      setPointsToAdd(0);
      onClose();
    } catch (error) {
      console.error("Error actualizando puntos:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setPointsToAdd(0);
    onClose();
  };

  if (!participant) return null;

  const newTotal = participant.points + pointsToAdd;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Modificar Puntos - ${participant.nickname}`}
    >
      <div className="space-y-4">
        {/* Total actual */}
        <div className="bg-slate-800 border border-blue-600/30 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Puntos Actuales</p>
          <p className="text-4xl font-bold text-blue-400">{participant.points}</p>
        </div>

        {/* Control de puntos a agregar/quitar */}
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Agregar o Quitar Puntos
          </label>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPointsToAdd(pointsToAdd - 1)}
              className="p-3 bg-red-500/20 hover:bg-red-500/30 text-red-300 rounded-lg transition-colors"
            >
              <Minus className="w-5 h-5" />
            </button>
            
            <input
              type="number"
              value={pointsToAdd}
              onChange={(e) => setPointsToAdd(Number(e.target.value))}
              className="flex-1 bg-slate-800 text-white px-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors text-center text-xl font-semibold"
            />
            
            <button
              onClick={() => setPointsToAdd(pointsToAdd + 1)}
              className="p-3 bg-green-500/20 hover:bg-green-500/30 text-green-300 rounded-lg transition-colors"
            >
              <Plus className="w-5 h-5" />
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
