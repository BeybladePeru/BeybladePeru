"use client";

import { usePathname, useRouter } from "next/navigation";
import { Trophy, Users, LogOut, Home, User, Award, Image, Shield, Flag } from "lucide-react";
import { logout } from "@/lib/services/auth";

interface AdminSidebarProps {
  user: {
    nickname: string;
    email: string;
    avatarUrl?: string;
    role: string;
  };
  onCloseMobile?: () => void;
}

export function AdminSidebar({ user, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  /**
   * Obtiene las iniciales del usuario
   */
  const getInitials = (nickname: string): string => {
    if (!nickname || nickname.length === 0) return "??";
    return nickname.substring(0, Math.min(2, nickname.length)).toUpperCase();
  };

  /**
   * Maneja el logout
   */
  const handleLogout = () => {
    logout();
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  /**
   * Navega a una ruta
   */
  const navigateTo = (path: string) => {
    router.push(path);
    // Cerrar sidebar en móvil después de navegar
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  /**
   * Verifica si la ruta está activa
   */
  const isActive = (path: string) => {
    return pathname === path;
  };

  // Validación de seguridad
  if (!user || !user.nickname) {
    return null;
  }

  return (
    <aside className="w-64 bg-slate-900 border-r border-blue-600/30 flex flex-col h-screen sticky top-0">
      {/* Header con perfil de usuario */}
      <div className="p-6 border-b border-blue-600/20">
        <h2 className="text-blue-400 text-sm font-semibold uppercase tracking-wider mb-4">
          Administrar
        </h2>
        
        {/* Perfil del usuario - clickeable */}
        <button
          onClick={() => navigateTo("/admin/profile")}
          className="flex items-center gap-3 w-full hover:bg-slate-800/30 p-2 rounded-lg transition-colors"
        >
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white font-semibold flex-shrink-0">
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

          {/* Info del usuario */}
          <div className="flex-1 min-w-0 text-left">
            <p className="text-white font-medium truncate">{user.nickname}</p>
            <p className="text-gray-400 text-xs truncate">{user.role}</p>
          </div>
        </button>
      </div>

      {/* Navegación */}
      <nav className="flex-1 p-4 space-y-2">
        <button
          onClick={() => navigateTo("/admin/profile")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive("/admin/profile")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <User className="w-5 h-5" />
          <span className="font-medium">Mi Perfil</span>
        </button>

        <button
          onClick={() => navigateTo("/admin/events")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive("/admin/events")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <Trophy className="w-5 h-5" />
          <span className="font-medium">Eventos</span>
        </button>

        <button
          onClick={() => navigateTo("/admin/news")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive("/admin/news")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <Image className="w-5 h-5" />
          <span className="font-medium">Noticias</span>
        </button>

        <button
          onClick={() => navigateTo("/admin/rankings")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            pathname?.startsWith("/admin/rankings")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <Award className="w-5 h-5" />
          <span className="font-medium">Rankings</span>
        </button>

        <button
          onClick={() => navigateTo("/admin/factions")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive("/admin/factions")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <Shield className="w-5 h-5" />
          <span className="font-medium">Facciones</span>
        </button>

        <button
          onClick={() => navigateTo("/admin/clans")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive("/admin/clans")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <Flag className="w-5 h-5" />
          <span className="font-medium">Clanes</span>
        </button>

        <button
          onClick={() => navigateTo("/admin/users")}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
            isActive("/admin/users")
              ? "bg-blue-600 text-white"
              : "text-gray-300 hover:bg-slate-800/50 hover:text-white"
          }`}
        >
          <Users className="w-5 h-5" />
          <span className="font-medium">Usuarios</span>
        </button>
      </nav>

      {/* Footer con acciones */}
      <div className="p-4 border-t border-blue-600/20 space-y-2">
        <button
          onClick={() => navigateTo("/")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-slate-800/50 hover:text-white transition-colors"
        >
          <Home className="w-5 h-5" />
          <span className="font-medium">Volver al sitio</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Cerrar Sesión</span>
        </button>
      </div>
    </aside>
  );
}
