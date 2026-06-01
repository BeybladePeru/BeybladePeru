/**
 * ImageCropEditor - Editor compartido para recortar imágenes con formato circular
 * 
 * Funcionalidades:
 * - Editor visual para recortar y ajustar la imagen (zoom y pan)
 * - Renderiza viewport de 300x300px, output final de 500x500px
 * - Sistema de coordenadas en píxeles CSS del editor
 * - Mantiene proporción cover (la imagen siempre llena el viewport)
 * 
 * Usado por: AvatarUpload, ClanLogoUpload
 */

"use client";

import { useRef, useState, useEffect } from "react";
import { X, Loader2 } from "lucide-react";

interface ImageCropEditorProps {
  isOpen: boolean;
  imageSrc: string | null;
  title?: string;
  onConfirm: (croppedDataUrl: string) => Promise<void>;
  onCancel: () => void;
}

export function ImageCropEditor({
  isOpen,
  imageSrc,
  title = "Ajustar imagen",
  onConfirm,
  onCancel,
}: ImageCropEditorProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  
  // Referencias
  const imgRef = useRef<HTMLImageElement | null>(null);
  const editorCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Estados para transformaciones (zoom y pan)
  const [imgNaturalW, setImgNaturalW] = useState(0);
  const [imgNaturalH, setImgNaturalH] = useState(0);
  const [scaleBase, setScaleBase] = useState(1);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  
  // Referencias para arrastre
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0 });
  const offsetStartRef = useRef({ x: 0, y: 0 });

  /**
   * Inicializa las métricas de la imagen cuando se carga una nueva
   * Calcula la escala base para que la imagen cubra el viewport (efecto cover)
   * y centra la imagen inicialmente
   */
  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImgNaturalW(img.naturalWidth);
      setImgNaturalH(img.naturalHeight);

      // Calcular escala base para cubrir el viewport (300x300px)
      const viewport = 300;
      const base = Math.max(viewport / img.naturalWidth, viewport / img.naturalHeight);
      setScaleBase(base);
      setScale(1);

      // Centrar la imagen en el viewport
      const displayW = img.naturalWidth * base;
      const displayH = img.naturalHeight * base;
      setOffset({ x: (viewport - displayW) / 2, y: (viewport - displayH) / 2 });
    };
    img.src = imageSrc;
  }, [imageSrc]);

  /**
   * Inicia el arrastre de la imagen (pan)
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
   * Finaliza el arrastre
   */
  const handlePointerUp = (e: React.PointerEvent) => {
    draggingRef.current = false;
    try { (e.target as Element).releasePointerCapture(e.pointerId); } catch {}
  };

  /**
   * Aplica límites al offset para que la imagen no se pueda arrastrar
   * fuera del viewport
   */
  function clampAndSetOffset(x: number, y: number) {
    if (!imgRef.current) {
      setOffset({ x, y });
      return;
    }
    const viewport = 300;
    const dispW = imgRef.current.naturalWidth * scaleBase * scale;
    const dispH = imgRef.current.naturalHeight * scaleBase * scale;

    const minX = Math.min(0, viewport - dispW);
    const maxX = Math.max(0, viewport - dispW);
    const minY = Math.min(0, viewport - dispH);
    const maxY = Math.max(0, viewport - dispH);

    const clampedX = Math.max(minX, Math.min(x, 0));
    const clampedY = Math.max(minY, Math.min(y, 0));
    setOffset({ x: clampedX, y: clampedY });
  }

  /**
   * Renderiza el canvas en tiempo real
   */
  useEffect(() => {
    if (!imageSrc || !imgRef.current) return;
    const img = imgRef.current;
    const viewport = 300;
    const displayScale = scaleBase * scale;

    const c = editorCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, viewport, viewport);
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, viewport, viewport);
    const destW = img.naturalWidth * displayScale;
    const destH = img.naturalHeight * displayScale;
    ctx.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight, offset.x, offset.y, destW, destH);

    // Círculo overlay
    ctx.strokeStyle = 'rgba(59,130,246,0.25)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(viewport / 2, viewport / 2, (viewport / 2) - 1.5, 0, Math.PI * 2);
    ctx.stroke();
  }, [imageSrc, offset.x, offset.y, scale, scaleBase]);

  /**
   * Genera el canvas recortado y llama al callback de confirmación
   */
  const handleConfirm = async () => {
    if (!imgRef.current) return;
    setIsProcessing(true);
    try {
      const canvasSize = 500;
      const viewport = 300;

      // Canvas temporal con vista del editor
      const vp = document.createElement("canvas");
      vp.width = viewport;
      vp.height = viewport;
      const vctx = vp.getContext("2d");
      if (!vctx) throw new Error("Canvas not supported");

      vctx.fillStyle = "#000";
      vctx.fillRect(0, 0, viewport, viewport);

      const displayScale = scaleBase * scale;
      const destW = imgRef.current.naturalWidth * displayScale;
      const destH = imgRef.current.naturalHeight * displayScale;

      vctx.drawImage(
        imgRef.current,
        0, 0,
        imgRef.current.naturalWidth,
        imgRef.current.naturalHeight,
        offset.x, offset.y,
        destW, destH
      );

      // Canvas final 500x500
      const canvas = document.createElement("canvas");
      canvas.width = canvasSize;
      canvas.height = canvasSize;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas not supported");

      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvasSize, canvasSize);
      ctx.drawImage(vp, 0, 0, viewport, viewport, 0, 0, canvasSize, canvasSize);

      const dataUrl = canvas.toDataURL("image/jpeg", 0.92);

      // Llamar al callback de confirmación
      await onConfirm(dataUrl);
    } catch (error) {
      console.error("Error processing crop:", error);
      throw error;
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen || !imageSrc) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="bg-slate-900 rounded-lg shadow-xl p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold text-lg">{title}</h3>
          <button
            onClick={onCancel}
            disabled={isProcessing}
            className="text-gray-300 hover:text-white disabled:opacity-50"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-6">
          {/* Canvas editor */}
          <div className="mx-auto">
            <div
              className="relative bg-black rounded-lg overflow-hidden"
              style={{ width: 300, height: 300, touchAction: 'none' }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
            >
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
              {/* Círculo overlay */}
              <div className="absolute inset-0 rounded-full ring-2 ring-blue-400/40 pointer-events-none" />
            </div>
          </div>

          {/* Controles */}
          <div className="flex-1 flex flex-col gap-4">
            <div>
              <label className="text-gray-300 text-sm block mb-2">Zoom</label>
              <input
                type="range"
                min={1}
                max={3}
                step={0.01}
                value={scale}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setScale(v);
                  clampAndSetOffset(offset.x, offset.y);
                }}
                className="w-full"
                disabled={isProcessing}
              />
            </div>

            <p className="text-gray-400 text-sm">
              Arrastra la imagen para posicionarla dentro del círculo
            </p>

            <div className="flex gap-3 mt-4">
              <button
                onClick={handleConfirm}
                disabled={isProcessing}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Procesando...
                  </>
                ) : (
                  'Confirmar'
                )}
              </button>
              <button
                onClick={onCancel}
                disabled={isProcessing}
                className="px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg text-gray-200 font-medium disabled:opacity-50"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
