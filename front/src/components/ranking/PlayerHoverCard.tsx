/**
 * PlayerHoverCard - Card de preview del perfil del jugador
 * Se muestra al hacer hover sobre el nombre
 */

"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { User, Trophy, Calendar } from "lucide-react";

interface PlayerHoverCardProps {
  userId: string;
  nickname: string;
  profileImage: string | null;
  beybladeId?: string;
  totalPoints?: number;
  eventsPlayed?: number;
  children: React.ReactNode;
}

export function PlayerHoverCard({
  userId,
  nickname,
  profileImage,
  beybladeId,
  totalPoints,
  eventsPlayed,
  children
}: PlayerHoverCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const [mounted, setMounted] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const triggerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    // Calcular posición del elemento trigger
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      setPosition({
        top: rect.bottom + 4, 
        left: rect.left
      });
    }
    
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    // Delay de 200ms antes de cerrar
    timeoutRef.current = setTimeout(() => {
      setIsHovered(false);
    }, 200);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <>
      <div 
        ref={triggerRef}
        className="relative inline-block"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {children}
      </div>
      
      {mounted && isHovered && createPortal(
        <div 
          className="fixed z-[9999] w-64 bg-slate-900 border border-blue-500/30 rounded-sm shadow-2xl p-4 backdrop-blur-sm"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`
          }}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* Profile Preview */}
          <div className="flex items-start gap-3 mb-4">
            {profileImage ? (
              <img
                src={profileImage}
                alt={nickname}
                className="w-16 h-16 rounded-full object-cover border-2 border-blue-500/50"
              />
            ) : (
              <div className="w-16 h-16 rounded-full bg-slate-700 border-2 border-blue-500/50 flex items-center justify-center">
                <User className="w-8 h-8 text-blue-300" />
              </div>
            )}
            <div className="flex-1">
              <h4 className="text-white font-semibold text-lg">{nickname}</h4>
              <p className="text-gray-400 text-sm">{beybladeId || `ID: ${userId}`}</p>
            </div>
          </div>

          {/* Stats */}
          {(totalPoints !== undefined || eventsPlayed !== undefined) && (
            <div className="space-y-2 mb-4 pb-4 border-b border-blue-500/20">
              {totalPoints !== undefined && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 flex items-center gap-2">
                    <Trophy className="w-4 h-4" />
                    Puntos Totales
                  </span>
                  <span className="text-blue-400 font-semibold">{totalPoints}</span>
                </div>
              )}
              {eventsPlayed !== undefined && (
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400 flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    Eventos Jugados
                  </span>
                  <span className="text-blue-400 font-semibold">{eventsPlayed}</span>
                </div>
              )}
            </div>
          )}

          {/* Ver Perfil Button */}
          <a
            href={`/profile/${userId}`}
            className="block w-full bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/30 py-2 rounded-sm text-center font-medium transition-colors"
          >
            Ver Perfil
          </a>
        </div>,
        document.body
      )}
    </>
  );
}
