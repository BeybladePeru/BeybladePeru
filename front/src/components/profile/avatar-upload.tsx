"use client";

import { useRef, useState } from "react";
import { Camera, Loader2, User, X } from "lucide-react";
import { updateAvatar } from "@/lib/user";

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  nickname: string;
  onAvatarChange?: (avatarUrl: string) => void;
  size?: "sm" | "md" | "lg";
}

export function AvatarUpload({ 
  currentAvatarUrl, 
  nickname, 
  onAvatarChange,
  size = "md" 
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(currentAvatarUrl);
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const cameraSizes = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-8 h-8"
  };

  /**
   * Abre el selector de archivo
   */
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Maneja la carga de la foto de perfil
   */
  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validar tipo de archivo
    if (!file.type.startsWith('image/')) {
      alert('Por favor selecciona una imagen válida');
      return;
    }

    // Validar tamaño (máximo 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('La imagen no debe superar los 5MB');
      return;
    }

    setIsUploading(true);

    try {
      // Convertir a base64
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        
        try {
          // Subir a Cloudinary vía backend
          const response = await updateAvatar(base64String);
          
          if (response.success) {
            const newAvatarUrl = response.data.avatarUrl;
            setAvatarUrl(newAvatarUrl);
            
            // Notificar al componente padre
            if (onAvatarChange) {
              onAvatarChange(newAvatarUrl);
            }
            
            alert('✅ Foto de perfil actualizada correctamente');
          } else {
            throw new Error(response.error || 'Error al actualizar avatar');
          }
        } catch (apiError: any) {
          console.error('Error al subir avatar:', apiError);
          alert(apiError.response?.data?.error || 'Error al actualizar la foto de perfil');
        } finally {
          setIsUploading(false);
        }
      };
      reader.onerror = () => {
        alert('Error al leer la imagen');
        setIsUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error al cargar avatar:', error);
      alert('Error al cargar la imagen');
      setIsUploading(false);
    }
  };

  return (
    <div className="relative group">
      <div className={`${sizeClasses[size]} bg-blue-500/10 rounded-full flex items-center justify-center border-2 border-blue-400 overflow-hidden`}>
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt={nickname}
            className="w-full h-full rounded-full object-cover"
          />
        ) : (
          <User className={`${iconSizes[size]} text-blue-400`} />
        )}
      </div>
      
      {/* Overlay para cambiar foto */}
      <button
        onClick={handleAvatarClick}
        disabled={isUploading}
        className="absolute inset-0 bg-black/60 rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer disabled:cursor-not-allowed"
        title="Cambiar foto de perfil"
      >
        {isUploading ? (
          <Loader2 className={`${cameraSizes[size]} text-white animate-spin`} />
        ) : (
          <>
            <Camera className={`${cameraSizes[size]} text-white`} />
            <span className="text-white text-xs mt-1">Cambiar</span>
          </>
        )}
      </button>
      
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        className="hidden"
      />
    </div>
  );
}
