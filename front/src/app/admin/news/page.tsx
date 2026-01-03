/**
 * Página de administración de noticias
 * 
 * Permite al admin:
 * - Ver todas las noticias
 * - Subir nuevas imágenes
 * - Eliminar noticias existentes
 * 
 * Mantiene el estilo visual del panel admin
 */

"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Plus, Trash2, Calendar, Eye } from "lucide-react";
import { getAllNews, createNews, deleteNews, type News } from "@/lib/services/news";
import { NewsImageUpload } from "@/components/admin/NewsImageUpload";
import { notify } from "@/lib/services/notification.service";

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");

  useEffect(() => {
    loadNews();
  }, []);

  /**
   * Carga todas las noticias
   */
  const loadNews = async () => {
    try {
      setIsLoading(true);
      const data = await getAllNews();
      setNews(data);
    } catch (error) {
      console.error("Error cargando noticias:", error);
      notify.error("Error al cargar las noticias");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Maneja la creación de una nueva noticia
   */
  const handleCreateNews = async () => {
    if (!uploadedImageUrl) {
      notify.error("Debes subir una imagen primero");
      return;
    }

    try {
      await createNews({
        coverUrl: uploadedImageUrl,
      });
      notify.success("Noticia creada exitosamente");
      setShowUploadModal(false);
      setUploadedImageUrl("");
      await loadNews();
    } catch (error) {
      console.error("Error creando noticia:", error);
      notify.error("Error al crear la noticia");
    }
  };

  /**
   * Maneja la eliminación de una noticia
   */
  const handleDelete = (newsId: number) => {
    notify.confirm({
      title: "Eliminar noticia",
      message: "¿Estás seguro de eliminar esta noticia? Esta acción no se puede deshacer.",
      confirmText: "Eliminar",
      onConfirm: async () => {
        try {
          await deleteNews(newsId);
          notify.success("Noticia eliminada correctamente");
          await loadNews();
        } catch (error) {
          console.error("Error eliminando noticia:", error);
          notify.error("Error al eliminar la noticia");
        }
      },
    });
  };

  /**
   * Formatea la fecha
   */
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("es-PE", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  if (isLoading) {
    return (
      <div className="p-4 md:p-8">
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-400">Cargando noticias...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl md:text-3xl font-bold text-white mb-2 flex items-center gap-3">
          <ImageIcon className="w-8 h-8 text-blue-400" />
          Gestión de Noticias
        </h1>
        <p className="text-gray-400">
          Administra las imágenes del carrusel de últimas noticias
        </p>
      </div>

      {/* Barra de acciones */}
      <div className="mb-6 flex justify-between items-center">
        <div className="text-gray-300">
          Total: <span className="font-semibold text-white">{news.length}</span> noticias
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
        >
          <Plus className="w-5 h-5" />
          Subir Nueva Noticia
        </button>
      </div>

      {/* Grid de noticias */}
      {news.length === 0 ? (
        <div className="text-center py-12 bg-slate-900 border border-blue-600/30 rounded-lg">
          <ImageIcon className="w-24 h-24 text-blue-400/30 mx-auto mb-4" />
          <p className="text-gray-400 text-lg mb-4">
            No hay noticias publicadas aún
          </p>
          <button
            onClick={() => setShowUploadModal(true)}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Subir tu primera noticia →
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <div
              key={item.id}
              className="bg-slate-900 border border-blue-600/30 rounded-lg overflow-hidden hover:border-blue-400/50 transition-all group"
            >
              {/* Imagen */}
              <div className="relative aspect-video bg-slate-800">
                {item.coverUrl ? (
                  <img
                    src={item.coverUrl}
                    alt={`Noticia ${item.id}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-12 h-12 text-gray-600" />
                  </div>
                )}
                
                {/* Badge de publicado */}
                <div className="absolute top-2 right-2">
                  {item.published ? (
                    <span className="flex items-center gap-1 px-2 py-1 bg-green-500/90 text-white text-xs rounded">
                      <Eye className="w-3 h-3" />
                      Publicado
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-gray-500/90 text-white text-xs rounded">
                      Oculto
                    </span>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="p-4">
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-3">
                  <Calendar className="w-4 h-4" />
                  {formatDate(item.createdAt)}
                </div>

                {/* Acciones */}
                <button
                  onClick={() => handleDelete(item.id)}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Eliminar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal de subida */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-blue-600/30 rounded-lg max-w-2xl w-full p-6">
            <h2 className="text-2xl font-bold text-white mb-6">
              Subir Nueva Noticia
            </h2>

            <NewsImageUpload
              onImageUploaded={(url) => setUploadedImageUrl(url)}
              currentImageUrl={uploadedImageUrl}
              onRemove={() => setUploadedImageUrl("")}
            />

            <div className="flex gap-3 mt-6">
              <button
                onClick={handleCreateNews}
                disabled={!uploadedImageUrl}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Publicar Noticia
              </button>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setUploadedImageUrl("");
                }}
                className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
