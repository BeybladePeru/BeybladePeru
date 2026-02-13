/**
 * ClanRequestForm - Formulario para crear solicitud de clan
 * 
 * Permite crear una solicitud de clan (requiere aprobación de admin)
 * Principio: Similar a EventForm, con validaciones específicas
 */

"use client";

import { useState } from "react";
import { Shield, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { clanService } from "@/lib/services/clan.service";
import { THEME_CLASSES } from "@/lib/constants/theme";

interface ClanRequestFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

export function ClanRequestForm({ onSuccess, onCancel }: ClanRequestFormProps) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    logoUrl: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validaciones
    if (!formData.name.trim()) {
      setError("El nombre del clan es requerido");
      return;
    }

    if (formData.name.length < 3 || formData.name.length > 50) {
      setError("El nombre debe tener entre 3 y 50 caracteres");
      return;
    }

    // Validar que solo tenga letras, números, espacios y guiones
    if (!/^[a-zA-Z0-9ñÑáéíóúÁÉÍÓÚ\s-]+$/.test(formData.name)) {
      setError("El nombre solo puede contener letras, números, espacios y guiones");
      return;
    }

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No estás autenticado");
      }

      await clanService.createClanRequest(
        {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          logoUrl: formData.logoUrl.trim() || undefined,
        },
        token
      );

      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Error al crear solicitud");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Nombre del clan */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Nombre del Clan *
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="Los Guerreros del Norte"
          className={THEME_CLASSES.INPUT_BASE}
          maxLength={50}
          required
        />
        <p className="text-xs text-gray-500 mt-1">
          Entre 3 y 50 caracteres. Solo letras, números, espacios y guiones.
        </p>
      </div>

      {/* Descripción */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Descripción (opcional)
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Describe tu clan, sus objetivos y valores..."
          className={`${THEME_CLASSES.INPUT_BASE} min-h-[120px] resize-y`}
          maxLength={500}
        />
        <p className="text-xs text-gray-500 mt-1">
          Máximo 500 caracteres. {formData.description.length}/500
        </p>
      </div>

      {/* Logo URL */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Logo (URL de imagen - opcional)
        </label>
        <input
          type="url"
          value={formData.logoUrl}
          onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
          placeholder="https://ejemplo.com/logo.png"
          className={THEME_CLASSES.INPUT_BASE}
        />
        <p className="text-xs text-gray-500 mt-1">
          URL de Cloudinary o cualquier imagen pública
        </p>

        {/* Preview del logo */}
        {formData.logoUrl && (
          <div className="mt-3 p-3 bg-black/20 rounded-lg border border-white/10">
            <p className="text-xs text-gray-400 mb-2">Vista previa:</p>
            <img
              src={formData.logoUrl}
              alt="Preview"
              className="w-20 h-20 rounded-lg border border-blue-500/40 object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = "";
                setError("URL de imagen inválida");
              }}
            />
          </div>
        )}
      </div>

      {/* Info importante */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-4">
        <div className="flex gap-3">
          <Shield className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-gray-300">
            <p className="font-medium text-blue-300 mb-2">Importante:</p>
            <ul className="space-y-1 text-xs list-disc list-inside text-gray-400">
              <li>Tu solicitud será revisada por un administrador</li>
              <li>No puedes estar en otro clan para crear uno nuevo</li>
              <li>Una vez aprobado, serás el líder automáticamente</li>
              <li>Los clanes tienen un máximo de 6 miembros</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Botones */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isSubmitting}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? "Enviando..." : "Enviar Solicitud"}
        </Button>
      </div>
    </form>
  );
}
