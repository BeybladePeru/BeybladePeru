/**
 * Página de administración de noticias con reordenamiento drag-and-drop
 * 
 * Permite al admin:
 * - Ver todas las noticias
 * - Subir nuevas imágenes
 * - Eliminar noticias existentes
 * - Reordenar noticias arrastrando (drag-and-drop)
 * 
 * El orden se guarda automáticamente actualizando los timestamps
 */

"use client";

import { useEffect, useState } from "react";
import { Image as ImageIcon, Plus, Trash2, Calendar, Eye, GripVertical } from "lucide-react";
import { getAllNews, createNews, deleteNews, reorderNews, type News } from "@/lib/services/news";
import { NewsImageUpload } from "@/components/admin/NewsImageUpload";
import { notify } from "@/lib/services/notification.service";

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>("");
  
  // Estado para drag-and-drop
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);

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

  /**
   * Inicia el arrastre de una noticia
   */
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
  };

  /**
   * Maneja cuando se arrastra sobre otra noticia
   */
  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDraggedOverIndex(index);
  };

  /**
   * Limpia el estado cuando se sale del área de arrastre
   */
  const handleDragLeave = () => {
    setDraggedOverIndex(null);
  };

  /**
   * Limpia el estado cuando termina el arrastre (sin importar donde)
   */
  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDraggedOverIndex(null);
  };

  /**
   * Finaliza el arrastre y reordena las noticias
   */
  const handleDrop = async (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null);
      setDraggedOverIndex(null);
      return;
    }

    // Crear una copia del array para reordenar
    const newOrder = [...news];
    const draggedItem = newOrder[draggedIndex];
    
    // Remover el item de su posición original
    newOrder.splice(draggedIndex, 1);
    
    // Insertar en la nueva posición
    newOrder.splice(dropIndex, 0, draggedItem);
    
    // Actualizar el estado localmente para feedback inmediato
    setNews(newOrder);
    setDraggedIndex(null);
    setDraggedOverIndex(null);

    // Enviar el nuevo orden al servidor
    try {
      const orderedIds = newOrder.map(item => item.id);
      await reorderNews(orderedIds);
      notify.success("Orden actualizado correctamente");
    } catch (error) {
      console.error("Error reordenando noticias:", error);
      notify.error("Error al actualizar el orden");
      await loadNews();
    }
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
          Arrastra las noticias para cambiar su orden en el carrusel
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
          {news.map((item, index) => (
            <div
              key={item.id}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDragOver={(e) => handleDragOver(e, index)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, index)}
              onDragEnd={handleDragEnd}
              className={`
                bg-slate-900 border rounded-lg overflow-hidden transition-all group cursor-move
                ${draggedIndex === index ? 'opacity-40 scale-95' : 'opacity-100'}
                ${draggedOverIndex === index ? 'border-blue-400 shadow-lg shadow-blue-500/20' : 'border-blue-600/30'}
                hover:border-blue-400/50
              `}
            >
              {/* Indicador de drag */}
              <div className="bg-slate-800 px-3 py-2 flex items-center justify-between border-b border-blue-600/20">
                <div className="flex items-center gap-2 text-blue-400 text-sm">
                  <GripVertical className="w-4 h-4" />
                  <span>Posición {index + 1}</span>
                </div>
                {index === 0 && (
                  <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-1 rounded">
                    Primera
                  </span>
                )}
              </div>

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

      {/* Ayuda */}
      {news.length > 0 && (
        <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
          <p className="text-sm text-gray-300">
            <strong className="text-blue-300">Tip:</strong> Arrastra las noticias para cambiar su orden. 
            La primera noticia será la que se muestre primero en el carrusel de inicio.
          </p>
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
