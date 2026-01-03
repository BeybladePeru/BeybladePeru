"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Trophy, Plus, Minus } from "lucide-react";

interface UserPointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: number;
    nickname: string;
    points: number;
    eventPoints: number;
    customRankingPoints: number;
    bonusPoints: number;
  } | null;
  onSave: (userId: number, bonusPoints: number) => Promise<void>;
}

export function UserPointsModal({ isOpen, onClose, user, onSave }: UserPointsModalProps) {
  const [pointsToAdd, setPointsToAdd] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const handleSave = async () => {
    if (!user || pointsToAdd === 0) return;
    
    setIsLoading(true);
    try {
      const newBonusPoints = user.bonusPoints + pointsToAdd;
      await onSave(user.id, newBonusPoints);
      setPointsToAdd(0);
      onClose();
    } catch (error) {
      console.error("Error actualizando puntos bonus:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setPointsToAdd(0);
    onClose();
  };

  if (!user) return null;

  const newTotal = user.points + pointsToAdd;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={`Modificar Puntos - ${user.nickname}`}
    >
      <div className="space-y-4">
        {/* Puntos actuales */}
        <div className="bg-slate-800 border border-blue-600/30 rounded-lg p-4 text-center">
          <p className="text-gray-400 text-sm mb-2">Puntos Actuales</p>
          <p className="text-4xl font-bold text-blue-400">{user.points}</p>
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
