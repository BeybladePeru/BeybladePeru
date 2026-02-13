"use client";

import { LogIn, ChevronDown, Menu, X } from "lucide-react";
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
  const [isReglamentoOpen, setIsReglamentoOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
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
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <a href="/" className="flex items-center gap-2 sm:gap-3 cursor-pointer flex-shrink-0">
              <div className="bg-white rounded p-0 flex items-center justify-center">
                <img 
                  src="/oficial.svg" 
                  alt="Logo Beyblade Peru" 
                  className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
                />
              </div>
              <span className="text-white text-sm sm:text-xl font-semibold hidden sm:block">
                Federación Peruana de Beyblade
              </span>
              <span className="text-white text-sm font-semibold sm:hidden">
                Federación Peruana de Beyblade
              </span>
            </a>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center flex-1 justify-center gap-8 xl:gap-12">
              <a
                href="/"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Inicio
              </a>
              <div
                className="relative"
                onMouseEnter={() => setIsReglamentoOpen(true)}
                onMouseLeave={() => setIsReglamentoOpen(false)}
              >
                <a
                  href="/reglamento"
                  className="text-gray-300 hover:text-blue-400 transition-colors flex items-center gap-1"
                >
                  Reglamento
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${isReglamentoOpen ? "rotate-180" : ""
                      }`}
                  />
                </a>
                {isReglamentoOpen && (
                  <div className="absolute top-full left-0 pt-2">
                    <div className="bg-black border border-blue-600/20 shadow-lg min-w-[200px] py-2 rounded-sm">
                      <a
                        href="/reglamento/estandar"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Estándar
                      </a>
                      <a
                        href="/reglamento/equipos"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Equipos
                      </a>
                      <a
                        href="/reglamento/no-meta"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        No Meta
                      </a>
                      <a
                        href="/reglamento/full-attack"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Full Attack
                      </a>
                    </div>
                  </div>
                )}
              </div>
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
              <a
                href="/factions"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Facciones
              </a>
              <a
                href="/clans"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Clanes
              </a>
            </nav>

            {/* Desktop Auth Button */}
            <div className="hidden lg:block flex-shrink-0">
              {isAuth && userProfile ? (
                <UserDropdown user={userProfile} />
              ) : (
                <button
                  onClick={() => setIsLoginOpen(true)}
                  className="bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-4 xl:px-6 py-2 rounded flex items-center gap-2 transition-colors text-sm xl:text-base"
                >
                  <LogIn className="w-4 h-4" />
                  Iniciar Sesión
                </button>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden text-white p-2 hover:bg-blue-600/20 rounded transition-colors"
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation Menu - Overlay */}
          {isMobileMenuOpen && (
            <>
            {/* Backdrop borroso */}
            <div 
              className="lg:hidden fixed inset-0 bg-black/70 backdrop-blur-md z-30" 
              onClick={() => setIsMobileMenuOpen(false)}
              style={{ top: '72px' }}
            />
            {/* Menú */}
            <div className="lg:hidden absolute top-full left-0 right-0 bg-slate-900/95 z-40">
              <nav className="flex flex-col gap-4 px-6 py-6 max-h-[calc(100vh-72px)] overflow-y-auto">
                <a
                  href="/"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Inicio
                </a>
                
                {/* Mobile Reglamento Dropdown */}
                <div>
                  <button
                    onClick={() => setIsReglamentoOpen(!isReglamentoOpen)}
                    className="text-gray-300 hover:text-blue-400 transition-colors flex items-center gap-2 py-2 w-full"
                  >
                    Reglamento
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isReglamentoOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {isReglamentoOpen && (
                    <div className="ml-4 mt-2 space-y-2">
                      <a
                        href="/reglamento"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        General
                      </a>
                      <a
                        href="/reglamento/estandar"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Estándar
                      </a>
                      <a
                        href="/reglamento/equipos"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Equipos
                      </a>
                      <a
                        href="/reglamento/no-meta"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        No Meta
                      </a>
                      <a
                        href="/reglamento/full-attack"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Full Attack
                      </a>
                    </div>
                  )}
                </div>
                
                {/* Mobile Generaciones Dropdown */}
                <div>
                  <button
                    onClick={() => setIsGeneracionesOpen(!isGeneracionesOpen)}
                    className="text-gray-300 hover:text-blue-400 transition-colors flex items-center gap-2 py-2 w-full"
                  >
                    Generaciones
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${isGeneracionesOpen ? "rotate-180" : ""
                        }`}
                    />
                  </button>
                  {isGeneracionesOpen && (
                    <div className="ml-4 mt-2 flex flex-col gap-2">
                      <a
                        href="/generations/bakuten-shoot"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Bakuten Shoot
                      </a>
                      <a
                        href="/generations/metal-saga"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Metal Saga
                      </a>
                      <a
                        href="/generations/burst"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Beyblade Burst
                      </a>
                      <a
                        href="/generations/beyblade-x"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Beyblade X
                      </a>
                    </div>
                  )}
                </div>

                <a
                  href="/events"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Eventos
                </a>
                <a
                  href="/ranking"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Ranking
                </a>
                <a
                  href="/factions"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Facciones
                </a>
                <a
                  href="/clans"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Clanes
                </a>

                {/* Mobile Auth Section */}
                <div className="mt-4 pt-4 border-t border-blue-600/20">
                  {isAuth && userProfile ? (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-3">
                        {userProfile.avatarUrl ? (
                          <img
                            src={userProfile.avatarUrl}
                            alt={userProfile.nickname}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center">
                            <span className="text-white font-semibold">
                              {userProfile.nickname.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        )}
                        <div>
                          <p className="text-white font-medium">{userProfile.nickname}</p>
                          <p className="text-gray-400 text-sm">{userProfile.email}</p>
                        </div>
                      </div>
                      <a
                        href="/dashboard"
                        className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Mi Perfil
                      </a>
                      {userProfile.role === "ADMIN" && (
                        <a
                          href="/admin"
                          className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Panel Admin
                        </a>
                      )}
                      <button
                        onClick={() => {
                          localStorage.removeItem("auth_token");
                          setIsAuth(false);
                          setUserProfile(null);
                          setIsMobileMenuOpen(false);
                          window.location.href = "/";
                        }}
                        className="text-left text-red-400 hover:text-red-300 transition-colors py-2"
                      >
                        Cerrar Sesión
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setIsLoginOpen(true);
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white px-6 py-3 rounded flex items-center justify-center gap-2 transition-colors"
                    >
                      <LogIn className="w-4 h-4" />
                      Iniciar Sesión
                    </button>
                  )}
                </div>
              </nav>
            </div>
            </>
          )}
        </div>
      </header>

      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </>
  );
}
