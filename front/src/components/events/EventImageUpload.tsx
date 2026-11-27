"use client";

import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import api from "@/lib/services/api";
import { toApiError } from "@/lib/utils/error-utils";

interface EventImageUploadProps {
  currentImageUrl?: string;
  onImageChange: (imageUrl: string) => void;
  disabled?: boolean;
}

export function EventImageUpload({
  currentImageUrl,
  onImageChange,
  disabled = false,
}: EventImageUploadProps) {
  const [previewUrl, setPreviewUrl] = useState<string>(currentImageUrl || "");
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Por favor selecciona una imagen válida");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("La imagen no debe superar los 5MB");
      return;
    }

    setError("");
    setIsUploading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      const base64Image = reader.result as string;

      try {
        const response = await api.post("/api/upload/event-image", {
          image: base64Image,
        });

        const cloudinaryUrl = response.data.data.imageUrl;
        setPreviewUrl(cloudinaryUrl);
        onImageChange(cloudinaryUrl);
      } catch (caught) {
        const error = toApiError(caught);
        console.error("Error subiendo imagen:", error);
        
        if (error.response?.status === 403) {
          setError("No tienes permisos para subir imágenes. Solo administradores pueden hacerlo.");
        } else if (error.response?.status === 401) {
          setError("Sesión expirada. Por favor inicia sesión nuevamente.");
        } else {
          setError(error.response?.data?.error || "Error al subir la imagen");
        }
      } finally {
        setIsUploading(false);
      }

      try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreviewUrl("");
    onImageChange("");
    setError("");
  };

  return (
    <div>
      <label className="block text-white text-sm font-medium mb-2">
        Imagen del Evento
      </label>

      <div className="space-y-4">
        {/* Preview */}
        {previewUrl && (
          <div className="relative w-full border-2 border-blue-400/30 rounded overflow-hidden bg-slate-900/30">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-auto"
            />
            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute top-2 right-2 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isUploading || disabled}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Upload button */}
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            disabled={isUploading || disabled}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading || disabled}
            className="w-full border-2 border-dashed border-blue-400/30 hover:border-blue-400 rounded p-6 transition-colors flex flex-col items-center gap-2 text-gray-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isUploading ? (
              <Loader2 className="w-8 h-8 animate-spin" />
            ) : (
              <Upload className="w-8 h-8" />
            )}
            <span className="text-sm">
              {isUploading
                ? "Subiendo imagen..."
                : previewUrl
                ? "Cambiar imagen"
                : "Seleccionar imagen del evento"}
            </span>
            <span className="text-xs">JPG, PNG o WEBP (max 5MB)</span>
          </button>
        </div>

        {error && (
          <p className="text-red-400 text-sm">{error}</p>
        )}
      </div>
    </div>
  );
}
