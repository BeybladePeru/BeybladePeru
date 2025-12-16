/**
 * Componente para subir imágenes de noticias
 * 
 * Características:
 * - Drag & drop de imágenes
 * - Preview antes de subir
 * - Upload a Cloudinary
 * - Validación de formato y tamaño
 */

"use client";

import { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon } from "lucide-react";
import api from "@/lib/services/api";
import { notify } from "@/lib/services/notification.service";

interface NewsImageUploadProps {
  onImageUploaded: (url: string) => void;
  currentImageUrl?: string;
  onRemove?: () => void;
}

export function NewsImageUpload({
  onImageUploaded,
  currentImageUrl,
  onRemove,
}: NewsImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(currentImageUrl || null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Valida el archivo antes de subir
   */
  const validateFile = (file: File): boolean => {
    // Validar tipo
    if (!file.type.startsWith("image/")) {
      notify.error("El archivo debe ser una imagen");
      return false;
    }

    // Validar tamaño (máx 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      notify.error("La imagen no debe superar los 5MB");
      return false;
    }

    return true;
  };

  /**
   * Maneja la subida del archivo
   */
  const handleFileUpload = async (file: File) => {
    if (!validateFile(file)) return;

    try {
      setIsUploading(true);

      // Preview inmediato
      const reader = new FileReader();
      reader.onloadend = async () => {
        setPreview(reader.result as string);
        
        // Subir a Cloudinary
        try {
          const base64Image = reader.result as string;
          const response = await api.post("/api/upload/event-image", {
            image: base64Image,
          });
          
          const cloudinaryUrl = response.data.data.imageUrl;
          onImageUploaded(cloudinaryUrl);
          notify.success("Imagen subida correctamente");
        } catch (error) {
          console.error("Error subiendo imagen:", error);
          notify.error("Error al subir la imagen");
          setPreview(null);
        } finally {
          setIsUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Error procesando imagen:", error);
      notify.error("Error al procesar la imagen");
      setPreview(null);
      setIsUploading(false);
    }
  };

  /**
   * Maneja el cambio de input
   */
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  /**
   * Maneja el drag & drop
   */
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  /**
   * Elimina la imagen actual
   */
  const handleRemove = () => {
    setPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onRemove?.();
  };

  return (
    <div className="space-y-4">
      {/* Preview de la imagen */}
      {preview ? (
        <div className="relative rounded-lg overflow-hidden border-2 border-blue-600/30 bg-slate-900">
          <img
            src={preview}
            alt="Preview"
            className="w-full h-auto max-h-96 object-contain"
          />
          <button
            type="button"
            onClick={handleRemove}
            className="absolute top-2 right-2 p-2 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
            disabled={isUploading}
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>
      ) : (
        /* Zona de subida */
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={() => fileInputRef.current?.click()}
          className={`
            border-2 border-dashed rounded-lg p-12 text-center cursor-pointer
            transition-all duration-200
            ${
              isDragging
                ? "border-blue-400 bg-blue-500/10"
                : "border-blue-600/30 hover:border-blue-400/50 bg-slate-900/50"
            }
            ${isUploading ? "opacity-50 cursor-not-allowed" : ""}
          `}
        >
          <div className="flex flex-col items-center gap-4">
            {isUploading ? (
              <>
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-300">Subiendo imagen...</p>
              </>
            ) : (
              <>
                <div className="p-4 bg-blue-500/20 rounded-full">
                  <Upload className="w-8 h-8 text-blue-400" />
                </div>
                <div>
                  <p className="text-white font-medium mb-1">
                    Arrastra una imagen aquí o haz clic para seleccionar
                  </p>
                  <p className="text-gray-400 text-sm">
                    Formatos: JPG, PNG, GIF (máx. 5MB)
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Input oculto */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        className="hidden"
        disabled={isUploading}
      />
    </div>
  );
}
