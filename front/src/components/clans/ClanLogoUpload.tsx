/**
 * ClanLogoUpload - Componente para subir logos de clanes
 * 
 * Permite a los usuarios subir imágenes para sus clanes
 * con editor de recorte circular, zoom y pan
 * Utiliza ImageCropEditor compartido para mantener consistencia
 */

"use client";

import { useRef, useState } from "react";
import { Upload, X, Loader2, Shield } from "lucide-react";
import api from "@/lib/services/api";
import { notify } from "@/lib/services/notification.service";
import { ImageCropEditor } from "@/components/ui/ImageCropEditor";
import { toApiError } from "@/lib/utils/error-utils";

interface ClanLogoUploadProps {
  currentImageUrl?: string;
  onImageChange: (imageUrl: string) => void;
  disabled?: boolean;
}

export function ClanLogoUpload({
  currentImageUrl,
  onImageChange,
  disabled = false,
}: ClanLogoUploadProps) {
  // Estados principales
  const [previewUrl, setPreviewUrl] = useState<string>(currentImageUrl || "");
  const [isUploading, setIsUploading] = useState(false);
  
  // Estados para el editor de imagen
  const [editingSrc, setEditingSrc] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  
  // Referencia para file input
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Maneja la selección de archivo
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith("image/")) {
      notify.error("Por favor selecciona una imagen válida");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      notify.error("La imagen no debe superar los 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setEditingSrc(reader.result as string);
      setIsEditorOpen(true);
      try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
    };
    reader.readAsDataURL(file);
  };

  /**
   * Confirma el recorte y sube la imagen
   * Recibe el dataURL ya procesado del ImageCropEditor
   */
  const handleConfirmCrop = async (croppedDataUrl: string) => {
    setIsUploading(true);
    try {
      // Subir a Cloudinary
      const response = await api.post("/api/upload/clan-logo", {
        image: croppedDataUrl,
      });

      const cloudinaryUrl = response.data.data.imageUrl;
      setPreviewUrl(cloudinaryUrl);
      onImageChange(cloudinaryUrl);
      setIsEditorOpen(false);
      setEditingSrc(null);
      notify.success("Logo subido correctamente");
    } catch (caught) {
      const error = toApiError(caught);
      console.error("Error subiendo logo:", error);
      notify.error(error.response?.data?.error || "Error al subir la imagen");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditorOpen(false);
    setEditingSrc(null);
    try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
  };

  const handleRemoveImage = () => {
    setPreviewUrl("");
    onImageChange("");
  };

  return (
    <div>

      <div className="space-y-4">
        {/* Preview */}
        {previewUrl && (
          <div className="relative w-full max-w-xs mx-auto border-2 border-blue-400/30 rounded-full overflow-hidden bg-slate-900/30">
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-auto aspect-square object-cover"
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
            className={`w-full border-2 border-dashed rounded-lg p-6 transition-colors flex flex-col items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
              previewUrl 
                ? "border-blue-400/30 hover:border-blue-400/50 text-gray-400 hover:text-gray-300" 
                : "border-blue-400/30 hover:border-blue-400 text-gray-400 hover:text-white"
            }`}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-8 h-8 animate-spin text-blue-400" />
                <span className="text-sm text-gray-300">Subiendo logo...</span>
              </>
            ) : (
              <>
                <div className="p-3 bg-blue-500/20 rounded-full">
                  {previewUrl ? (
                    <Upload className="w-6 h-6 text-blue-400" />
                  ) : (
                    <Shield className="w-6 h-6 text-blue-400" />
                  )}
                </div>
                <span className="text-sm">
                  {previewUrl ? "Cambiar logo" : "Subir logo del clan"}
                </span>
                <span className="text-xs text-gray-500">
                  JPG, PNG o WEBP (max 5MB)
                </span>
              </>
            )}
          </button>
        </div>

        <p className="text-xs text-gray-500 text-center">
          Podrás ajustar el encuadre del logo antes de subirlo
        </p>
      </div>

      {/* Editor de recorte */}
      <ImageCropEditor
        isOpen={isEditorOpen}
        imageSrc={editingSrc}
        title="Ajustar Logo del Clan"
        onConfirm={handleConfirmCrop}
        onCancel={handleCancelEdit}
      />
    </div>
  );
}
