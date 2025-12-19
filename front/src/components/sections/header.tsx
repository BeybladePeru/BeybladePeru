"use client";

import { LogIn, ChevronDown } from "lucide-react";
import { useState, useEffect } from "react";
import { LoginModal } from "@/components/sections/login-modal";
import { UserDropdown } from "@/components/ui/user-dropdown";
import { isAuthenticated, getProfile } from "@/lib/services/auth";

interface UserProfile {
  nickname: string;
  email: string;
  avatarUrl?: string;
  role?: string;
}

export function Header() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isGeneracionesOpen, setIsGeneracionesOpen] = useState(false);
  const [isAuth, setIsAuth] = useState(false);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);

  /**
   * Verifica si el usuario está autenticado y carga su perfil
   */
  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = isAuthenticated();

      if (!authenticated) {
        setIsAuth(false);
        setUserProfile(null);
        return;
      }

      setIsAuth(true);

      try {
        const response = await getProfile();

        // Validar que la respuesta tenga los datos necesarios
        if (response && response.nickname && response.email) {
          setUserProfile({
            nickname: response.nickname,
            email: response.email,
            avatarUrl: response.avatarUrl || undefined,
            role: response.role || "USER",
          });
        } else {
          console.error("Perfil incompleto:", response);
          // Token inválido - limpiar localStorage
          localStorage.removeItem("auth_token");
          setIsAuth(false);
          setUserProfile(null);
        }
      } catch (error) {
        console.error("Error al cargar perfil:", error);
        // Token expirado o inválido - limpiar localStorage
        localStorage.removeItem("auth_token");
        setIsAuth(false);
        setUserProfile(null);
      }
    };

    checkAuth();
  }, []);

  return (
    <>
      <header className="bg-black/80 backdrop-blur-md border-b border-blue-600/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between gap-8">
            <a href="/" className="flex items-center gap-3 cursor-pointer">
              <div className="bg-white rounded p-0 flex items-center justify-center">
                <img 
                  src="/oficial.svg" 
                  alt="Logo Beyblade Peru" 
                  className="w-18 h-18 object-contain"
                />
              </div>
              <span className="text-white text-xl font-semibold">Federación Peruana de Beyblade</span>
            </a>

            <nav className="hidden md:flex items-center flex-1 justify-center gap-12">
              <a
                href="/"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Inicio
              </a>
              <a
                href="/#como-se-juega"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                ¿Cómo se juega?
              </a>
              <div
                className="relative"
                onMouseEnter={() => setIsGeneracionesOpen(true)}
                onMouseLeave={() => setIsGeneracionesOpen(false)}
              >
                <button className="text-gray-300 hover:text-blue-400 transition-colors flex items-center gap-1">
                  Generaciones
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${isGeneracionesOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>
                {isGeneracionesOpen && (
                  <div className="absolute top-full left-0 pt-2">
                    <div className="bg-black border border-blue-600/20 shadow-lg min-w-[200px] py-2 rounded-sm">
                      <a
                        href="/generations/bakuten-shoot"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Bakuten Shoot
                      </a>
                      <a
                        href="/generations/metal-saga"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Metal Saga
                      </a>
                      <a
                        href="/generations/burst"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Beyblade Burst
                      </a>
                      <a
                        href="/generations/beyblade-x"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Beyblade X
                      </a>
                    </div>
                  </div>
                )}
              </div>
              <a
                href="/events"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Eventos
              </a>
              <a
                href="/ranking"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Ranking
              </a>
            </nav>

            {isAuth && userProfile ? (
              <UserDropdown user={userProfile} />
            ) : (
              <button
                onClick={() => setIsLoginOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-6 py-2 rounded flex items-center gap-2 transition-colors"
              >
                <LogIn className="w-4 h-4" />
                Iniciar Sesión
              </button>
            )}
          </div>
        </div>
      </header>

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </>
  );
}
