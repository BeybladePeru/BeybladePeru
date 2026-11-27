/**
 * RankingForm - Formulario reutilizable para crear/editar rankings de comunidades
 * Principio SOLID: Single Responsibility - Solo maneja el formulario de ranking
 * Principio Open/Closed: Puede extenderse sin modificar su código base
 */

"use client";

import { useState, FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { toApiError } from "@/lib/utils/error-utils";

interface RankingFormData {
  name: string;
  description: string;
  isPublished: boolean;
}

interface RankingFormProps {
  initialData?: RankingFormData;
  onSubmit: (data: RankingFormData) => Promise<void>;
  onCancel: () => void;
  submitLabel?: string;
}

export function RankingForm({ 
  initialData = { name: "", description: "", isPublished: false },
  onSubmit, 
  onCancel,
  submitLabel = "Crear"
}: RankingFormProps) {
  const [formData, setFormData] = useState<RankingFormData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validación
    if (!formData.name.trim()) {
      setError("El nombre es requerido");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit(formData);
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.message || "Error al guardar el ranking");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-500/20 border border-red-500/30 text-red-300 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Nombre <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full bg-slate-800 text-white px-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors disabled:opacity-50"
          placeholder="Ej: Ranking Regional 2024"
          required
          disabled={isSubmitting}
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Descripción
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full bg-slate-800 text-white px-4 py-3 rounded-lg border border-blue-600/30 focus:border-blue-400 focus:outline-none transition-colors resize-none disabled:opacity-50"
          rows={3}
          placeholder="Descripción opcional del ranking..."
          disabled={isSubmitting}
        />
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="isPublished"
          checked={formData.isPublished}
          onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
          className="w-4 h-4 text-blue-500 bg-slate-800 border-blue-600/30 rounded focus:ring-blue-500 disabled:opacity-50"
          disabled={isSubmitting}
        />
        <label htmlFor="isPublished" className="ml-2 text-sm text-gray-300">
          Publicar inmediatamente
        </label>
      </div>

      <div className="flex gap-3 pt-4">
        <Button
          type="button"
          onClick={onCancel}
          variant="secondary"
          disabled={isSubmitting}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          isLoading={isSubmitting}
          className="flex-1"
        >
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
