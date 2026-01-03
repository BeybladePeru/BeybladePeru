/**
 * Componente de carrusel de últimas noticias
 * 
 * Características:
 * - Muestra imágenes en su aspect ratio nativo
 * - Carrusel con flechas de navegación
 * - Indicadores de posición (dots)
 * - Si hay 1 imagen: centrada sin controles
 * - Si hay 2+: carrusel con navegación
 * - Responsive y accesible
 * - Ordenado por más reciente primero
 */

"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { getPublishedNews, type News } from "@/lib/services/news";

export function LatestNews() {
  const [news, setNews] = useState<News[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  useEffect(() => {
    loadNews();
  }, []);

  /**
   * Carga las últimas noticias publicadas
   */
  const loadNews = async () => {
    try {
      const data = await getPublishedNews(10);
      // Filtrar solo noticias con imagen
      const withImages = data.filter((item) => item.coverUrl);
      setNews(withImages);
    } catch (error) {
      console.error("Error cargando noticias:", error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Navega a la siguiente noticia
   */
  const goToNext = () => {
    setCurrentIndex((prev) => (prev + 1) % news.length);
  };

  /**
   * Navega a la noticia anterior
   */
  const goToPrevious = () => {
    setCurrentIndex((prev) => (prev - 1 + news.length) % news.length);
  };

  /**
   * Navega a una noticia específica
   */
  const goToIndex = (index: number) => {
    setCurrentIndex(index);
  };

  /**
   * Manejo de teclado
   */
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (news.length <= 1) return;

      if (e.key === "ArrowLeft") {
        goToPrevious();
      } else if (e.key === "ArrowRight") {
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [news.length]);

  if (isLoading) {
    return (
      <section className="container mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-white text-4xl font-bold mb-4">Últimas Noticias</h2>
          <p className="text-gray-300 text-lg">
            Mantente al día con las novedades de la comunidad
          </p>
        </div>
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando noticias...</p>
        </div>
      </section>
    );
  }

  if (news.length === 0) {
    return (
      <section className="container mx-auto px-4 py-12 md:py-20">
        <div className="text-center mb-8 md:mb-12">
          <h2 className="text-white text-2xl md:text-4xl font-bold mb-4">Últimas Noticias</h2>
          <p className="text-gray-300 text-base md:text-lg">
            Mantente al día con las novedades de la comunidad
          </p>
        </div>
        <div className="text-center py-12">
          <ImageIcon className="w-24 h-24 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">
            No hay noticias disponibles en este momento
          </p>
        </div>
      </section>
    );
  }

  const hasMultipleNews = news.length > 1;

  /**
   * Abre la imagen en tamaño completo
   */
  const openFullscreen = (imageUrl: string) => {
    setFullscreenImage(imageUrl);
  };

  /**
   * Cierra la vista de imagen completa
   */
  const closeFullscreen = () => {
    setFullscreenImage(null);
  };

  return (
    <section className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-8 md:mb-12">
        <h2 className="text-white text-2xl md:text-4xl font-bold mb-4">Últimas Noticias</h2>
        <p className="text-gray-300 text-base md:text-lg">
          Mantente al día con las novedades de la comunidad
        </p>
      </div>

      <div className="max-w-7xl mx-auto">
        {/* Carrusel tipo ruleta */}
        <div className="relative h-[400px] md:h-[600px] flex items-center justify-center overflow-hidden">
          {news.map((item, index) => {
            // Calcular posición relativa al índice actual
            let position = index - currentIndex;
            
            // Ajustar para comportamiento circular
            if (position < -Math.floor(news.length / 2)) {
              position += news.length;
            } else if (position > Math.floor(news.length / 2)) {
              position -= news.length;
            }

            // Determinar si está visible (centro, izquierda, derecha)
            const isCenter = position === 0;
            const isVisible = Math.abs(position) <= 1;

            if (!isVisible) return null;

            return (
              <div
                key={item.id}
                className="absolute transition-all duration-500 ease-out"
                style={{
                  transform: `
                    translateX(${position * 60}%)
                    scale(${isCenter ? 1 : 0.7})
                  `,
                  opacity: isCenter ? 1 : 0.4,
                  filter: isCenter ? "blur(0px)" : "blur(3px)",
                  zIndex: isCenter ? 20 : 10 - Math.abs(position),
                  pointerEvents: isCenter ? "auto" : "none",
                }}
              >
                <img
                  src={item.coverUrl!}
                  alt={`Noticia ${index + 1}`}
                  onClick={() => isCenter && openFullscreen(item.coverUrl!)}
                  className="max-h-[400px] md:max-h-[600px] w-auto max-w-[90vw] md:max-w-[800px] object-contain rounded-lg shadow-2xl cursor-pointer hover:opacity-90 transition-opacity"
                  style={{ display: "block" }}
                />
              </div>
            );
          })}

          {/* Controles de navegación - Solo si hay múltiples noticias */}
          {hasMultipleNews && (
            <>
              {/* Botón anterior */}
              <button
                onClick={goToPrevious}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-black/70 hover:bg-black/90 text-white rounded-full transition-all hover:scale-110 backdrop-blur-sm z-30"
                aria-label="Noticia anterior"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              {/* Botón siguiente */}
              <button
                onClick={goToNext}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-black/70 hover:bg-black/90 text-white rounded-full transition-all hover:scale-110 backdrop-blur-sm z-30"
                aria-label="Siguiente noticia"
              >
                <ChevronRight className="w-6 h-6" />
              </button>

              {/* Indicadores de posición (dots) */}
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-30">
                {news.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToIndex(index)}
                    className={`w-3 h-3 rounded-full transition-all ${
                      index === currentIndex
                        ? "bg-blue-500 scale-125"
                        : "bg-white/50 hover:bg-white/70"
                    }`}
                    aria-label={`Ir a noticia ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal de imagen completa */}
      {fullscreenImage && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          onClick={closeFullscreen}
        >
          <button
            onClick={closeFullscreen}
            className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-all"
            aria-label="Cerrar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          <img
            src={fullscreenImage}
            alt="Vista completa"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}
