/**
 * ClanPostForm - Formulario para crear publicación en el muro
 * 
 * Soporta 3 tipos: TEXT, IMAGE, MIXED
 * Validaciones basadas en el tipo seleccionado
 */

"use client";

import { useState } from "react";
import { MessageSquare, Image as ImageIcon, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { clanService } from "@/lib/services/clan.service";
import type { ClanPostType } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";

interface ClanPostFormProps {
  clanId: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ClanPostForm({ clanId, onSuccess, onCancel }: ClanPostFormProps) {
  const [formData, setFormData] = useState({
    type: "TEXT" as ClanPostType,
    content: "",
    imageUrl: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validaciones según tipo
    if (formData.type === "TEXT" && !formData.content.trim()) {
      setError("El contenido de texto es requerido");
      return;
    }

    if (formData.type === "IMAGE" && !formData.imageUrl.trim()) {
      setError("La URL de la imagen es requerida");
      return;
    }

    if (formData.type === "MIXED") {
      if (!formData.content.trim() || !formData.imageUrl.trim()) {
        setError("El contenido y la imagen son requeridos para publicaciones mixtas");
        return;
      }
    }

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("auth_token");
      if (!token) {
        throw new Error("No estás autenticado");
      }

      await clanService.createPost(
        clanId,
        {
          type: formData.type,
          content: formData.content.trim() || undefined,
          imageUrl: formData.imageUrl.trim() || undefined,
        },
        token
      );

      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Error al crear publicación");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Tipo de publicación */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-3">
          Tipo de Publicación *
        </label>
        <div className="grid grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: "TEXT" })}
            className={`
              p-4 rounded-lg border-2 transition-all text-center
              ${
                formData.type === "TEXT"
                  ? "border-blue-500 bg-blue-500/20"
                  : "border-blue-600/20 bg-slate-900/50 hover:border-blue-400/40"
              }
            `}
          >
            <MessageSquare className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <span className="text-sm font-medium text-white">Texto</span>
          </button>

          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: "IMAGE" })}
            className={`
              p-4 rounded-lg border-2 transition-all text-center
              ${
                formData.type === "IMAGE"
                  ? "border-blue-500 bg-blue-500/20"
                  : "border-blue-600/20 bg-slate-900/50 hover:border-blue-400/40"
              }
            `}
          >
            <ImageIcon className="w-6 h-6 text-blue-400 mx-auto mb-2" />
            <span className="text-sm font-medium text-white">Imagen</span>
          </button>

          <button
            type="button"
            onClick={() => setFormData({ ...formData, type: "MIXED" })}
            className={`
              p-4 rounded-lg border-2 transition-all text-center
              ${
                formData.type === "MIXED"
                  ? "border-blue-500 bg-blue-500/20"
                  : "border-blue-600/20 bg-slate-900/50 hover:border-blue-400/40"
              }
            `}
          >
            <div className="flex items-center justify-center gap-1 mb-2">
              <MessageSquare className="w-5 h-5 text-blue-400" />
              <ImageIcon className="w-5 h-5 text-blue-400" />
            </div>
            <span className="text-sm font-medium text-white">Mixto</span>
          </button>
        </div>
      </div>

      {/* Contenido de texto (TEXT o MIXED) */}
      {(formData.type === "TEXT" || formData.type === "MIXED") && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Contenido {formData.type === "TEXT" ? "*" : "(requerido para mixto)"}
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="Escribe tu publicación..."
            className={`${THEME_CLASSES.INPUT_BASE} min-h-[150px] resize-y`}
            maxLength={1000}
            required={formData.type === "TEXT" || formData.type === "MIXED"}
          />
          <p className="text-xs text-gray-500 mt-1">
            {formData.content.length}/1000 caracteres
          </p>
        </div>
      )}

      {/* URL de imagen (IMAGE o MIXED) */}
      {(formData.type === "IMAGE" || formData.type === "MIXED") && (
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            URL de Imagen {formData.type === "IMAGE" ? "*" : "(requerida para mixto)"}
          </label>
          <input
            type="url"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            placeholder="https://ejemplo.com/imagen.png"
            className={THEME_CLASSES.INPUT_BASE}
            required={formData.type === "IMAGE" || formData.type === "MIXED"}
          />
          <p className="text-xs text-gray-500 mt-1">
            URL de Cloudinary o cualquier imagen pública
          </p>

          {/* Preview */}
          {formData.imageUrl && (
            <div className="mt-3 p-3 bg-black/20 rounded-lg border border-white/10">
              <p className="text-xs text-gray-400 mb-2">Vista previa:</p>
              <img
                src={formData.imageUrl}
                alt="Preview"
                className="w-full max-w-md rounded-lg border border-blue-500/40"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                  setError("URL de imagen inválida");
                }}
              />
            </div>
          )}
        </div>
      )}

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
          icon={Send}
          isLoading={isSubmitting}
          disabled={isSubmitting}
          className="flex-1"
        >
          {isSubmitting ? "Publicando..." : "Publicar"}
        </Button>
      </div>
    </form>
  );
}
