"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, User, X, Trash2 } from "lucide-react";
import { updateAvatar, deleteAvatar } from "@/lib/services/user";
import { notify } from "@/lib/services/notification.service";
import { ImageCropEditor } from "@/components/ui/ImageCropEditor";
import { toApiError } from "@/lib/utils/error-utils";

/**
 * Propiedades del componente AvatarUpload
 */
interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  nickname: string;
  onAvatarChange?: (avatarUrl: string | null) => void;
  size?: "sm" | "md" | "lg";
}

/**
 * Componente para subir y editar avatares de usuario
 * 
 * Funcionalidades:
 * - Permite seleccionar una imagen del dispositivo
 * - Editor visual para recortar y ajustar la imagen (usando ImageCropEditor)
 * - Validación de tipo y tamaño de archivo (máx 5MB)
 * - Subida con barra de progreso
 * - Eliminación de avatar con confirmación
 */
export function AvatarUpload({ 
  currentAvatarUrl, 
  nickname, 
  onAvatarChange,
  size = "md" 
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null | undefined>(currentAvatarUrl);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Estados para el editor de imagen
  const [editingSrc, setEditingSrc] = useState<string | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const sizeClasses = {
    sm: "w-16 h-16",
    md: "w-24 h-24",
    lg: "w-32 h-32"
  };

  const iconSizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-16 h-16"
  };

  /**
   * Abre el selector de archivos del sistema
   */
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Maneja la selección de archivo por parte del usuario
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
   * Confirma el recorte y sube la imagen al servidor
   */
  const handleConfirmCrop = async (croppedDataUrl: string) => {
    setIsUploading(true);
    try {
      const response = await updateAvatar(croppedDataUrl, (percent) => {
        setUploadProgress(percent);
      });

      if (response?.success) {
        const newUrl = response.data.avatarUrl;
        setAvatarUrl(newUrl);
        if (onAvatarChange) onAvatarChange(newUrl);
        setIsEditorOpen(false);
        setEditingSrc(null);
        setUploadProgress(null);
        notify.success("Avatar actualizado correctamente");
      } else {
        throw new Error(response?.error || "Upload failed");
      }
    } catch (caught) {
      const err = toApiError(caught);
      console.error("Error uploading cropped avatar:", err);
      notify.error(err?.message || "Error al subir la imagen");
    } finally {
      setIsUploading(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditorOpen(false);
    setEditingSrc(null);
    try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
  };

  /**
   * Elimina el avatar actual
   */
  const handleDeleteAvatar = async () => {
    if (!avatarUrl) return;
    
    notify.confirm({
      title: "Eliminar foto de perfil",
      message: "¿Estás seguro de eliminar tu foto de perfil?",
      confirmText: "Eliminar",
      onConfirm: async () => {
        setIsDeleting(true);
        try {
          const resp = await deleteAvatar();
          if (resp?.success) {
            setAvatarUrl(null);
            if (onAvatarChange) onAvatarChange(null);
            notify.success("Foto de perfil eliminada");
          } else {
            throw new Error(resp?.error || 'Error al eliminar avatar');
          }
        } catch (caught) {
          const err = toApiError(caught);
          console.error('Error deleting avatar', err);
          notify.error(err?.message || 'Error al eliminar la foto de perfil');
        } finally {
          setIsDeleting(false);
        }
      },
    });
  };

  return (
    <div className="relative">
      <div className={`${sizeClasses[size]} bg-blue-500/10 rounded-full flex items-center justify-center border-2 border-blue-400 overflow-hidden`}>
        {avatarUrl ? (
          <img src={avatarUrl} alt={nickname} className="w-full h-full rounded-full object-cover" />
        ) : (
          <User className={`${iconSizes[size]} text-blue-400`} />
        )}
      </div>

      {/* Botón para cambiar foto */}
      <button
        onClick={handleAvatarClick}
        className="absolute inset-0 bg-black/0 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
        aria-label="Cambiar foto de perfil"
      >
        <Camera className="w-5 h-5 text-white/80" />
      </button>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

      {/* Botón eliminar */}
      {avatarUrl && (
        <button
          onClick={handleDeleteAvatar}
          disabled={isDeleting}
          aria-label="Eliminar foto de perfil"
          className="absolute bottom-0 right-0 translate-x-1/4 translate-y-1/4 bg-red-600 text-white rounded-full p-1 shadow hover:bg-red-700"
        >
          {isDeleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
        </button>
      )}

      {/* Barra de progreso durante la subida */}
      {uploadProgress !== null && uploadProgress < 100 && (
        <div className="absolute -bottom-8 left-0 right-0 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
          <div style={{ width: `${uploadProgress}%` }} className="h-2 bg-blue-500 transition-all" />
        </div>
      )}

      {/* Editor de recorte */}
      <ImageCropEditor
        isOpen={isEditorOpen}
        imageSrc={editingSrc}
        title="Ajustar foto de perfil"
        onConfirm={handleConfirmCrop}
        onCancel={handleCancelEdit}
      />
    </div>
  );
}
