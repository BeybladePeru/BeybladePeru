/**
 * ClanPostForm - Formulario para crear publicación en el muro del clan
 *
 * Principio: Single Responsibility - Solo maneja creación de posts
 * Patrón: Controlled Form con subida de imagen a Cloudinary
 *
 * El tipo de publicación se determina automáticamente:
 * - Solo texto → TEXT
 * - Solo imagen → IMAGE
 * - Ambos       → MIXED
 */

"use client";

import { useState, useRef } from "react";
import { Send, X, ImageIcon, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { clanService } from "@/lib/services/clan.service";
import { notify } from "@/lib/services/notification.service";
import api from "@/lib/services/api";
import type { ClanPostType } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";

interface ClanPostFormProps {
  clanId: number;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ClanPostForm({ clanId, onSuccess, onCancel }: ClanPostFormProps) {
  const [content, setContent] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  /** Determina el tipo de post según lo que el usuario haya completado */
  const getPostType = (): ClanPostType => {
    const hasText = content.trim().length > 0;
    const hasImage = imageUrl.length > 0;
    if (hasText && hasImage) return "MIXED";
    if (hasImage) return "IMAGE";
    return "TEXT";
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      notify.error("Solo se permiten archivos de imagen");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      notify.error("La imagen no puede superar 5 MB");
      return;
    }

    setIsUploading(true);
    setError("");

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const response = await api.post("/api/upload/clan-post", {
          image: reader.result as string,
        });
        setImageUrl(response.data.data.imageUrl);
      } catch {
        notify.error("Error al subir la imagen. Intenta de nuevo.");
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageUrl("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const hasText = content.trim().length > 0;
    const hasImage = imageUrl.length > 0;

    if (!hasText && !hasImage) {
      setError("Agrega un texto o una imagen para publicar");
      return;
    }

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem("auth_token");
      if (!token) {
        notify.warning("Debes iniciar sesión");
        return;
      }

      await clanService.createPost(
        clanId,
        {
          type: getPostType(),
          content: hasText ? content.trim() : undefined,
          imageUrl: hasImage ? imageUrl : undefined,
        },
        token
      );

      notify.success("Publicación creada exitosamente");
      onSuccess();
    } catch (err: unknown) {
      const errorMsg =
        (err as { response?: { data?: { error?: string } }; message?: string })
          ?.response?.data?.error ||
        (err as { message?: string })?.message ||
        "Error al crear publicación";
      setError(errorMsg);
      notify.error(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const isBusy = isUploading || isSubmitting;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Área de texto */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Mensaje 
        </label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escribe algo para tu clan..."
          className={`${THEME_CLASSES.INPUT_BASE} min-h-[130px] resize-y`}
          maxLength={1000}
          disabled={isBusy}
        />
        <p className="text-xs text-gray-500 mt-1 text-right">
          {content.length}/1000
        </p>
      </div>

      {/* Área de imagen */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Imagen <span className="text-gray-500 font-normal">(opcional)</span>
        </label>

        {imageUrl ? (
          /* Vista previa con botón de eliminar */
          <div className="relative rounded-lg overflow-hidden border border-blue-500/30">
            <img
              src={imageUrl}
              alt="Imagen de la publicación"
              className="w-full max-h-64 object-contain bg-black/30"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              disabled={isBusy}
              className="absolute top-2 right-2 p-1.5 bg-black/70 hover:bg-black rounded-full text-white transition-colors"
              title="Quitar imagen"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          /* Zona de subida */
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
            className={`
              w-full flex flex-col items-center gap-2 py-8 px-4
              border-2 border-dashed rounded-lg transition-colors
              ${
                isBusy
                  ? "border-blue-600/20 text-gray-600 cursor-not-allowed"
                  : "border-blue-600/30 text-gray-400 hover:border-blue-400/50 hover:text-gray-300 cursor-pointer"
              }
            `}
          >
            {isUploading ? (
              <>
                <Upload className="w-7 h-7 animate-pulse" />
                <span className="text-sm">Subiendo imagen...</span>
              </>
            ) : (
              <>
                <ImageIcon className="w-7 h-7" />
                <span className="text-sm">Haz clic para agregar una imagen</span>
                <span className="text-xs text-gray-500">PNG, JPG, GIF — máx. 5 MB</span>
              </>
            )}
          </button>
        )}

        {/* Input file oculto */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
          disabled={isBusy}
        />
      </div>

      {/* Mensaje de error */}
      {error && (
        <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Acciones */}
      <div className="flex gap-3 pt-1">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={isBusy}
          className="flex-1"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          variant="primary"
          icon={Send}
          isLoading={isSubmitting}
          disabled={isBusy}
          className="flex-1"
        >
          {isSubmitting ? "Publicando..." : "Publicar"}
        </Button>
      </div>
    </form>
  );
}
