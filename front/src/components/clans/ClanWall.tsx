/**
 * ClanWall - Muro del clan con posts
 * 
 * Muestra publicaciones de miembros (texto, imagen, mixto)
 * Permite crear y eliminar posts
 */

"use client";

import { useState, useEffect } from "react";
import { MessageSquare, Image as ImageIcon, Trash2, User2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { clanService } from "@/lib/services/clan.service";
import type { ClanPost } from "@/types/clan";
import { THEME_CLASSES } from "@/lib/constants/theme";
import Image from "next/image";

interface ClanWallProps {
  clanId: number;
  canPost?: boolean;
  canDelete?: boolean;
  currentUserId?: number;
  onCreatePost?: () => void;
}

export function ClanWall({
  clanId,
  canPost = false,
  canDelete = false,
  currentUserId,
  onCreatePost,
}: ClanWallProps) {
  const [posts, setPosts] = useState<ClanPost[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPosts();
  }, [clanId]);

  const loadPosts = async () => {
    try {
      setIsLoading(true);
      const data = await clanService.getClanPosts(clanId);
      setPosts(data);
    } catch (err: any) {
      setError(err.message || "Error al cargar publicaciones");
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (postId: number) => {
    if (!confirm("¿Eliminar esta publicación?")) return;

    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;

      await clanService.deletePost(postId, token);
      setPosts(posts.filter((p) => p.id !== postId));
    } catch (err: any) {
      alert(err.response?.data?.error || "Error al eliminar publicación");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className={`${THEME_CLASSES.CARD_BASE} p-6 animate-pulse`}>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-slate-800 rounded-full"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                <div className="h-20 bg-slate-800 rounded"></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
        <p className="text-red-400 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Botón crear post */}
      {canPost && onCreatePost && (
        <Button variant="primary" onClick={onCreatePost} icon={MessageSquare} className="w-full">
          Nueva Publicación
        </Button>
      )}

      {/* Lista de posts */}
      {posts.length === 0 ? (
        <div className={`${THEME_CLASSES.CARD_BASE} p-8 text-center`}>
          <MessageSquare className="w-12 h-12 text-gray-600 mx-auto mb-3" />
          <p className={THEME_CLASSES.TEXT_TERTIARY}>No hay publicaciones aún</p>
          {canPost && (
            <p className="text-sm text-gray-500 mt-2">Sé el primero en publicar</p>
          )}
        </div>
      ) : (
        posts.map((post) => {
          const isAuthor = post.authorId === currentUserId;
          const canDeletePost = canDelete || isAuthor;

          return (
            <div
              key={post.id}
              className={`${THEME_CLASSES.CARD_BASE} p-6 hover:border-blue-400/30 transition-all`}
            >
              {/* Header */}
              <div className="flex items-start gap-4 mb-4">
                {/* Avatar */}
                <div className="flex-shrink-0">
                  {post.author?.avatarUrl ? (
                    <Image
                      src={post.author.avatarUrl}
                      alt={post.author.nickname}
                      width={48}
                      height={48}
                      className="rounded-full"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center">
                      <User2 className="w-6 h-6 text-gray-500" />
                    </div>
                  )}
                </div>

                {/* Info y acciones */}
                <div className="flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-white">
                        {post.author?.nickname}
                        {isAuthor && (
                          <span className="ml-2 text-xs text-blue-400 font-normal">(Tú)</span>
                        )}
                      </h4>
                      <p className="text-xs text-gray-500">
                        {new Date(post.createdAt).toLocaleString()}
                      </p>
                    </div>

                    {/* Botón eliminar */}
                    {canDeletePost && (
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={Trash2}
                        onClick={() => handleDelete(post.id)}
                      >
                        Eliminar
                      </Button>
                    )}
                  </div>
                </div>
              </div>

              {/* Contenido */}
              {post.content && (
                <p className="text-gray-300 mb-4 whitespace-pre-wrap">{post.content}</p>
              )}

              {/* Imagen */}
              {post.imageUrl && (
                <div className="relative rounded-lg overflow-hidden border border-blue-600/20">
                  <Image
                    src={post.imageUrl}
                    alt="Publicación"
                    width={600}
                    height={400}
                    className="w-full h-auto"
                  />
                </div>
              )}

              {/* Tipo de post */}
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-gray-500">
                {post.type === "IMAGE" && (
                  <>
                    <ImageIcon className="w-3 h-3" />
                    <span>Imagen</span>
                  </>
                )}
                {post.type === "TEXT" && (
                  <>
                    <MessageSquare className="w-3 h-3" />
                    <span>Texto</span>
                  </>
                )}
                {post.type === "MIXED" && (
                  <>
                    <MessageSquare className="w-3 h-3" />
                    <ImageIcon className="w-3 h-3 ml-1" />
                    <span>Texto e Imagen</span>
                  </>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
