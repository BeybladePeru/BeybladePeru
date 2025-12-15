"use client";

import { useRef, useState, useEffect } from "react";
import { Camera, Loader2, User, X, Trash2 } from "lucide-react";
import { updateAvatar, deleteAvatar } from "@/lib/services/user";

interface AvatarUploadProps {
  currentAvatarUrl?: string | null;
  nickname: string;
  onAvatarChange?: (avatarUrl: string | null) => void;
  size?: "sm" | "md" | "lg";
}

export function AvatarUpload({ 
  currentAvatarUrl, 
  nickname, 
  onAvatarChange,
  size = "md" 
}: AvatarUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null | undefined>(currentAvatarUrl);
  const [editingSrc, setEditingSrc] = useState<string | null>(null); // dataURL to edit
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  

  // image state for editor
  const imgRef = useRef<HTMLImageElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [imgNaturalW, setImgNaturalW] = useState(0);
  const [imgNaturalH, setImgNaturalH] = useState(0);
  const [scaleBase, setScaleBase] = useState(1); // base scale to fit
  const [scale, setScale] = useState(1); // additional zoom multiplier
  const [offset, setOffset] = useState({ x: 0, y: 0 });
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

  // Open file selector
  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  // When file picked -> load into editor (dataURL)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Por favor selecciona una imagen válida");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert("La imagen no debe superar los 5MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setEditingSrc(reader.result as string);
      setIsEditorOpen(true);
      // clear input so selecting the same file later still triggers onChange
      try { if (fileInputRef.current) fileInputRef.current.value = ""; } catch {}
    };
    reader.readAsDataURL(file);
  };

  // Initialize image metrics when editingSrc changes
  useEffect(() => {
    if (!editingSrc) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImgNaturalW(img.naturalWidth);
      setImgNaturalH(img.naturalHeight);

      // compute base scale so image covers viewport (cover)
      const viewport = 300; // editor viewport px (CSS) - will scale down visually
      const base = Math.max(viewport / img.naturalWidth, viewport / img.naturalHeight);
      setScaleBase(base);
      setScale(1);

      // center image
      const displayW = img.naturalWidth * base;
      const displayH = img.naturalHeight * base;
      setOffset({ x: (viewport - displayW) / 2, y: (viewport - displayH) / 2 });
    };
    img.src = editingSrc;
  }, [editingSrc]);

  // Drag handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    draggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    offsetStartRef.current = { ...offset };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    const newX = offsetStartRef.current.x + dx;
    const newY = offsetStartRef.current.y + dy;
    clampAndSetOffset(newX, newY);
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    draggingRef.current = false;
    try { (e.target as Element).releasePointerCapture(e.pointerId); } catch {}
  };

  function clampAndSetOffset(x: number, y: number) {
    if (!imgRef.current) {
      setOffset({ x, y });
      return;
    }
    const viewport = 300;
    const dispW = imgRef.current.naturalWidth * scaleBase * scale;
    const dispH = imgRef.current.naturalHeight * scaleBase * scale;

    // min and max allow the image to be dragged or centered.
    // If the displayed image is larger than the viewport, the range
    // will be [viewport - dispW, 0] (negative..0) so it always covers.
    // If the displayed image is smaller than the viewport, the range
    // will be [0, viewport - dispW] (0..positive) allowing centering.
    const minX = Math.min(0, viewport - dispW);
    const maxX = Math.max(0, viewport - dispW);
    const minY = Math.min(0, viewport - dispH);
    const maxY = Math.max(0, viewport - dispH);

    const clampedX = Math.max(minX, Math.min(x, 0));
    const clampedY = Math.max(minY, Math.min(y, 0));
    setOffset({ x: clampedX, y: clampedY });
  }

  // Confirm: render canvas using current transform and upload
  const handleConfirmCrop = async () => {
    if (!imgRef.current) return;
    setIsUploading(true);
    try {
      const canvasSize = 500; // match backend/cloudinary target

      // Approach: render exactly what's visible in the editor viewport
      // to an offscreen canvas sized `viewport` (300x300), then scale
      // that canvas up to the final `canvasSize`. This reproduces the
      // visual result 1:1 and avoids small math mismatches.
      const viewport = 300;

      // create viewport canvas and draw the scaled image at the current offset
      const vp = document.createElement("canvas");
      vp.width = viewport;
      vp.height = viewport;
      const vctx = vp.getContext("2d");
      if (!vctx) throw new Error("Canvas not supported");

      // Clear
      vctx.fillStyle = "#000";
      vctx.fillRect(0, 0, viewport, viewport);

      const displayScale = scaleBase * scale; // how natural pixels map to CSS/display px

      // Draw the entire natural image scaled by displayScale into the viewport canvas
      // at position (offset.x, offset.y) — these are CSS pixels used by the editor.
      const destW = imgRef.current.naturalWidth * displayScale;
      const destH = imgRef.current.naturalHeight * displayScale;

      // drawImage with source = full natural image, dest = positioned/scaled in viewport coords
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

      // Now scale the viewport canvas to the final canvas for upload
      const canvas = document.createElement("canvas");
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvasSize, canvasSize);

      ctx.drawImage(vp, 0, 0, viewport, viewport, 0, 0, canvasSize, canvasSize);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

      // set preview before upload
      setPreviewDataUrl(dataUrl);

      // Call API with progress callback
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
      alert(err?.message || "Error al subir la imagen");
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
    const ok = confirm('¿Eliminar foto de perfil?');
    if (!ok) return;
    setIsDeleting(true);
    try {
      const resp = await deleteAvatar();
      if (resp?.success) {
        setAvatarUrl(null);
        if (onAvatarChange) onAvatarChange(null);
      } else {
        throw new Error(resp?.error || 'Error al eliminar avatar');
      }
    } catch (err: any) {
      console.error('Error deleting avatar', err);
      alert(err?.message || 'Error al eliminar la foto de perfil');
    } finally {
      setIsDeleting(false);
    }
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
