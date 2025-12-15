"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { User, LogOut, Settings, Trophy, Shield } from "lucide-react";
import { logout } from "@/lib/services/auth";

interface UserDropdownProps {
  user: {
    nickname: string;
    email: string;
    avatarUrl?: string;
    role?: string;
  };
}

export function UserDropdown({ user }: UserDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  /**
   * Cierra el dropdown al hacer click fuera
   */
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  /**
   * Maneja el logout
   */
  const handleLogout = () => {
    logout();
  };

  /**
   * Navega al perfil
   */
  const handleGoToProfile = () => {
    setIsOpen(false);
    router.push("/dashboard");
  };

  /**
   * Obtiene las iniciales del usuario
   */
  const getInitials = (nickname: string): string => {
    if (!nickname || nickname.length === 0) return "??";
    return nickname.substring(0, Math.min(2, nickname.length)).toUpperCase();
  };

  // Validación de seguridad
  if (!user || !user.nickname) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Botón trigger */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-800/50 transition-colors"
      >
        {/* Avatar */}
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold text-sm">
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.nickname}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            getInitials(user.nickname)
          )}
        </div>

        {/* Nickname */}
        <span className="text-white font-medium hidden md:block">{user.nickname}</span>
      </button>

      {/* Dropdown menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-slate-900 border border-blue-600/30 rounded-lg shadow-xl overflow-hidden z-50">
          {/* User info header */}
          <div className="px-4 py-3 bg-slate-800/50 border-b border-blue-600/20">
            <p className="text-white font-semibold truncate">{user.nickname}</p>
            <p className="text-gray-400 text-sm truncate">{user.email}</p>
          </div>

          {/* Menu items */}
          <div className="py-2">
            {/* Panel de Admin (solo para admins) */}
            {user.role === "ADMIN" && (
              <button
                onClick={() => {
                  setIsOpen(false);
                  router.push("/admin");
                }}
                className="w-full px-4 py-2 text-left text-blue-400 hover:bg-blue-500/10 transition-colors flex items-center gap-3"
              >
                <Shield className="w-4 h-4" />
                Panel de Admin
              </button>
            )}

            <button
              onClick={handleGoToProfile}
              className="w-full px-4 py-2 text-left text-gray-300 hover:bg-slate-800/50 hover:text-white transition-colors flex items-center gap-3"
            >
              <User className="w-4 h-4" />
              Mi Perfil
            </button>

            <button
              onClick={() => {
                setIsOpen(false);
                // Aquí podrías navegar a una página de torneos
              }}
              className="w-full px-4 py-2 text-left text-gray-300 hover:bg-slate-800/50 hover:text-white transition-colors flex items-center gap-3"
            >
              <Trophy className="w-4 h-4" />
              Mis Torneos
            </button>

            <button
              onClick={() => {
                setIsOpen(false);
                // Aquí podrías navegar a configuración
              }}
              className="w-full px-4 py-2 text-left text-gray-300 hover:bg-slate-800/50 hover:text-white transition-colors flex items-center gap-3"
            >
              <Settings className="w-4 h-4" />
              Configuración
            </button>
          </div>

          {/* Logout */}
          <div className="border-t border-blue-600/20">
            <button
              onClick={handleLogout}
              className="w-full px-4 py-2 text-left text-red-400 hover:bg-red-500/10 transition-colors flex items-center gap-3"
            >
              <LogOut className="w-4 h-4" />
              Cerrar Sesión
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
