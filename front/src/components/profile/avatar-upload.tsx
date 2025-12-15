"use client";

import { useRef, useState, useEffect } from "react";
import { Camera, Loader2, User, X, Trash2 } from "lucide-react";
import { updateAvatar, deleteAvatar } from "@/lib/services/user";
import { notify } from "@/lib/services/notification.service";

/**
 * Propiedades del componente AvatarUpload
 */
interface AvatarUploadProps {
  currentAvatarUrl?: string | null; // URL del avatar actual del usuario
  nickname: string; // Nickname del usuario para mostrar la inicial si no tiene avatar
  onAvatarChange?: (avatarUrl: string | null) => void; // Callback cuando el avatar cambia
  size?: "sm" | "md" | "lg"; // Tamaño del avatar a mostrar
}

/**
 * Componente para subir y editar avatares de usuario
 * 
 * Funcionalidades:
 * - Permite seleccionar una imagen del dispositivo
 * - Editor visual para recortar y ajustar la imagen (zoom y pan)
 * - Validación de tipo y tamaño de archivo (máx 5MB)
 * - Previsualización en tiempo real del recorte
 * - Subida con barra de progreso
 * - Eliminación de avatar con confirmación
 * 
 * Detalles técnicos:
 * - Usa canvas HTML5 para el procesamiento de imagen
 * - Renderiza a 500x500px antes de subir
 * - Mantiene proporción cover (la imagen siempre llena el viewport)
 * - Sistema de coordenadas: trabaja en píxeles CSS del editor (300x300)
 */
export function AvatarUpload({ 
  currentAvatarUrl, 
  nickname, 
  onAvatarChange,
  size = "md" 
}: AvatarUploadProps) {
  // Estados para el proceso de subida
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null | undefined>(currentAvatarUrl);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Estados para el editor de imagen
  const [editingSrc, setEditingSrc] = useState<string | null>(null); // DataURL de la imagen a editar
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  
  // Referencias para manipulación del DOM y canvas
  const imgRef = useRef<HTMLImageElement | null>(null); // Imagen cargada en memoria
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Estados para transformaciones de imagen (zoom y pan)
  const [imgNaturalW, setImgNaturalW] = useState(0); // Ancho natural de la imagen original
  const [imgNaturalH, setImgNaturalH] = useState(0); // Alto natural de la imagen original
  const [scaleBase, setScaleBase] = useState(1); // Escala base para hacer "cover" (llenar viewport)
  const [scale, setScale] = useState(1); // Zoom adicional aplicado por el usuario
  const [offset, setOffset] = useState({ x: 0, y: 0 }); // Desplazamiento (pan) de la imagen
  
  // Referencias para el sistema de arrastre (drag)
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const offsetStartRef = useRef({ x: 0, y: 0 });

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
   * Abre el selector de archivos del sistema
   */
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  /**
   * Maneja la selección de archivo por parte del usuario
   * Valida tipo y tamaño, luego carga la imagen en el editor
   */
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Validar que sea una imagen
    if (!file.type.startsWith("image/")) {
      notify.error("Por favor selecciona una imagen válida");
      return;
    }
    
    // Validar tamaño máximo de 5MB
    if (file.size > 5 * 1024 * 1024) {
      notify.error("La imagen no debe superar los 5MB");
      return;
    }

    // Leer el archivo como DataURL para mostrarlo en el editor
    const reader = new FileReader();
    reader.onload = () => {
      setEditingSrc(reader.result as string);
      setIsEditorOpen(true);
      // Limpiar el input para permitir seleccionar el mismo archivo de nuevo
      try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
    };
    reader.readAsDataURL(file);
  };

  /**
   * Inicializa las métricas de la imagen cuando se carga una nueva
   * Calcula la escala base para que la imagen cubra el viewport (efecto cover)
   * y centra la imagen inicialmente
   */
  useEffect(() => {
    if (!editingSrc) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImgNaturalW(img.naturalWidth);
      setImgNaturalH(img.naturalHeight);

      // Calcular escala base para cubrir el viewport (300x300px)
      // Usa Math.max para asegurar que la imagen siempre llene el viewport
      const viewport = 300;
      const base = Math.max(viewport / img.naturalWidth, viewport / img.naturalHeight);
      setScaleBase(base);
      setScale(1); // Reset del zoom

      // Centrar la imagen en el viewport
      const displayW = img.naturalWidth * base;
      const displayH = img.naturalHeight * base;
      setOffset({ x: (viewport - displayW) / 2, y: (viewport - displayH) / 2 });
    };
    img.src = editingSrc;
  }, [editingSrc]);

  /**
   * Inicia el arrastre de la imagen (pan)
   * Captura el pointer para recibir eventos incluso fuera del elemento
   */
  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    draggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    offsetStartRef.current = { ...offset };
  };

  /**
   * Actualiza la posición de la imagen durante el arrastre
   */
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const newX = offsetStartRef.current.x + dx;
    const newY = offsetStartRef.current.y + dy;
    clampAndSetOffset(newX, newY);
  };

  /**
   * Finaliza el arrastre y libera la captura del pointer
   */
  const handlePointerUp = (e: React.PointerEvent) => {
    draggingRef.current = false;
    try { (e.target as Element).releasePointerCapture(e.pointerId); } catch {}
  };

  /**
   * Aplica límites al offset para que la imagen no se pueda arrastrar
   * fuera del viewport. Si la imagen es más pequeña que el viewport,
   * permite centrarla. Si es más grande, asegura que siempre cubra el viewport.
   */
  function clampAndSetOffset(x: number, y: number) {
    if (!imgRef.current) {
      setOffset({ x, y });
      return;
    }
    const viewport = 300;
    const dispW = imgRef.current.naturalWidth * scaleBase * scale;
    const dispH = imgRef.current.naturalHeight * scaleBase * scale;

    // Calcular rangos permitidos
    // Si la imagen es más grande que el viewport: rango [viewport - dispW, 0]
    // Si la imagen es más pequeña: rango [0, viewport - dispW]
    const minX = Math.min(0, viewport - dispW);
    const maxX = Math.max(0, viewport - dispW);
    const minY = Math.min(0, viewport - dispH);
    const maxY = Math.max(0, viewport - dispH);

    const clampedX = Math.max(minX, Math.min(x, 0));
    const clampedY = Math.max(minY, Math.min(y, 0));
    setOffset({ x: clampedX, y: clampedY });
  }

  /**
   * Confirma el recorte y sube la imagen al servidor
   * 
   * Proceso:
   * 1. Renderiza la vista actual del editor (300x300) en un canvas temporal
   * 2. Escala ese canvas a 500x500 (tamaño final)
   * 3. Convierte a JPEG con calidad 92%
   * 4. Sube al servidor con seguimiento de progreso
   * 5. Actualiza el avatar si la subida es exitosa
   */
  const handleConfirmCrop = async () => {
    if (!imgRef.current) return;
    setIsUploading(true);
    try {
      const canvasSize = 500; // Tamaño final que espera el backend
      const viewport = 300; // Tamaño del viewport del editor

      // Paso 1: Crear canvas temporal con la vista actual del editor
      const vp = document.createElement("canvas");
      vp.width = viewport;
      vp.height = viewport;
      const vctx = vp.getContext("2d");
      if (!vctx) throw new Error("Canvas not supported");

      // Fondo negro
      vctx.fillStyle = "#000";
      vctx.fillRect(0, 0, viewport, viewport);

      // Calcular escala de visualización total (base * zoom)
      const displayScale = scaleBase * scale;

      // Dibujar la imagen completa escalada y posicionada según offset
      const destW = imgRef.current.naturalWidth * displayScale;
      const destH = imgRef.current.naturalHeight * displayScale;

      vctx.drawImage(
        imgRef.current,
        0,
        0,
        imgRef.current.naturalWidth,
        imgRef.current.naturalHeight,
        offset.x,
        offset.y,
        destW,
        destH
      );

      // Paso 2: Crear canvas final escalando el viewport a 500x500
      const canvas = document.createElement("canvas");
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvasSize, canvasSize);

      // Escalar el viewport al tamaño final
      ctx.drawImage(vp, 0, 0, viewport, viewport, 0, 0, canvasSize, canvasSize);

      // Convertir a DataURL JPEG
      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

      // Mostrar previsualización antes de subir
      setPreviewDataUrl(dataUrl);

      // Subir al servidor con callback de progreso
      const response = await updateAvatar(dataUrl, (percent) => {
        setUploadProgress(percent);
      });

      if (response?.success) {
        const newUrl = response.data.avatarUrl;
        setAvatarUrl(newUrl);
        if (onAvatarChange) onAvatarChange(newUrl);
        setIsEditorOpen(false);
        setEditingSrc(null);
        setUploadProgress(null);
        setPreviewDataUrl(null);
      } else {
        throw new Error(response?.error || "Upload failed");
      }
    } catch (err: any) {
      console.error("Error uploading cropped avatar:", err);
      notify.error(err?.message || "Error al subir la imagen");
    } finally {
      setIsUploading(false);
    }
  };

  

  // Always draw the editor canvas to match the viewport drawing
  useEffect(() => {
    if (!editingSrc || !imgRef.current) return;
    const img = imgRef.current;
    const viewport = 300;
    const displayScale = scaleBase * scale;

    const c = editorCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    // clear and draw
    ctx.clearRect(0, 0, viewport, viewport);
    ctx.fillStyle = '#000'; ctx.fillRect(0,0,viewport,viewport);
    const destW = img.naturalWidth * displayScale;
    const destH = img.naturalHeight * displayScale;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, offset.x, offset.y, destW, destH);

    // draw overlay circle (same as DOM overlay)
    ctx.strokeStyle = 'rgba(59,130,246,0.25)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(viewport/2, viewport/2, (viewport/2)-1.5, 0, Math.PI*2); ctx.stroke();
  }, [editingSrc, offset.x, offset.y, scale, scaleBase]);

  const handleCancelEdit = () => {
    setIsEditorOpen(false);
    setEditingSrc(null);
    // reset file input so user can re-open selector immediately
    try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
  };

  // Delete current avatar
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
        } catch (err: any) {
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

      {/* trigger */}
      <button
        onClick={handleAvatarClick}
        className="absolute inset-0 bg-black/0 rounded-full flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
        aria-label="Cambiar foto de perfil"
      >
        <Camera className="w-5 h-5 text-white/80" />
      </button>

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

      {/* delete button */}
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

      {/* Editor modal */}
      {isEditorOpen && editingSrc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-slate-900 rounded shadow-lg p-4 w-full max-w-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-white font-semibold">Ajustar foto de perfil</h3>
              <div className="flex items-center gap-2">
                <button onClick={handleCancelEdit} className="text-gray-300 hover:text-white">
                  <X />
                </button>
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="mx-auto">
                <div
                  ref={containerRef}
                  className="relative bg-black rounded overflow-hidden"
                  style={{ width: 300, height: 300, touchAction: 'none' }}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                >
                  {/* background image positioned via inline styles */}
                  <canvas
                    ref={editorCanvasRef}
                    width={300}
                    height={300}
                    style={{
                      position: 'absolute',
                      left: 0,
                      top: 0,
                      width: 300,
                      height: 300,
                      userSelect: 'none',
                      pointerEvents: 'none'
                    }}
                  />
                  {/* circle overlay */}
                  <div className="absolute inset-0 rounded-full ring-2 ring-blue-400/30 pointer-events-none" />
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-3">
                <label className="text-gray-300 text-sm">Zoom</label>
                <input
                  type="range"
                  min={1}
                  max={3}
                  step={0.01}
                  value={scale}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setScale(v);
                    // when zoom changes clamp offset
                    clampAndSetOffset(offset.x, offset.y);
                  }}
                />

                <div className="flex gap-2">
                  <button onClick={handleConfirmCrop} disabled={isUploading} className="px-4 py-2 bg-blue-600 rounded text-white">
                    {isUploading ? <Loader2 className="inline-block w-4 h-4 animate-spin" /> : 'Confirmar y Subir'}
                  </button>
                  <button onClick={handleCancelEdit} disabled={isUploading} className="px-4 py-2 bg-slate-700 rounded text-gray-200">
                    Cancelar
                  </button>
                  
                </div>

                <p className="text-gray-400 text-sm">Arrastra la imagen para centrarla dentro del círculo.</p>

                {previewDataUrl && (
                  <div className="mt-3">
                    <p className="text-gray-300 text-sm mb-1">Preview antes de subir</p>
                    <img src={previewDataUrl} alt="preview" className="w-24 h-24 object-cover rounded" />
                  </div>
                )}

                {uploadProgress !== null && (
                  <div className="mt-3 w-full bg-slate-800 rounded-full h-3 overflow-hidden">
                    <div style={{ width: `${uploadProgress}%` }} className="h-3 bg-blue-500 transition-all" />
                  </div>
                )}

                
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
