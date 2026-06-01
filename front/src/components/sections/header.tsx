"use client";

import Link from "next/link";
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
  totalPoints?: number;
}

export function Header() {
  const [mounted, setMounted] = useState(false);
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isGeneracionesOpen, setIsGeneracionesOpen] = useState(false);
  const [isReglamentoOpen, setIsReglamentoOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Inicialización síncrona desde localStorage para evitar el parpadeo del botón de login
  const [isAuth, setIsAuth] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return !!localStorage.getItem("auth_token");
  });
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
            totalPoints: (response.accumulatedGlobalPoints || 0) + (response.bonusPoints || 0),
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

  // Necesario para evitar hydration mismatch: el servidor no tiene
  // acceso a localStorage, así que renderiza un placeholder neutro
  // hasta que el componente se monte en el cliente.
  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <>
      <header className="bg-black/80 backdrop-blur-md border-b border-blue-600/20 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-2">
          <div className="flex items-center justify-between gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 cursor-pointer flex-shrink-0">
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
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center flex-1 justify-center gap-8 xl:gap-12">
              <Link
                href="/"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Inicio
              </Link>
              <div
                className="relative"
                onMouseEnter={() => setIsReglamentoOpen(true)}
                onMouseLeave={() => setIsReglamentoOpen(false)}
              >
                <Link
                  href="/reglamento"
                  className="text-gray-300 hover:text-blue-400 transition-colors flex items-center gap-1"
                >
                  Reglamento
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${isReglamentoOpen ? "rotate-180" : ""
                      }`}
                  />
                </Link>
                {isReglamentoOpen && (
                  <div className="absolute top-full left-0 pt-2">
                    <div className="bg-black border border-blue-600/20 shadow-lg min-w-[200px] py-2 rounded-sm">
                      <Link
                        href="/reglamento/estandar"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Estándar
                      </Link>
                      <Link
                        href="/reglamento/equipos"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Equipos
                      </Link>
                      <Link
                        href="/reglamento/no-meta"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        No Meta
                      </Link>
                      <Link
                        href="/reglamento/full-attack"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Full Attack
                      </Link>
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
                      <Link
                        href="/generations/bakuten-shoot"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Bakuten Shoot
                      </Link>
                      <Link
                        href="/generations/metal-saga"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Metal Saga
                      </Link>
                      <Link
                        href="/generations/burst"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Beyblade Burst
                      </Link>
                      <Link
                        href="/generations/beyblade-x"
                        className="block px-4 py-2 text-gray-300 hover:text-blue-400 hover:bg-blue-600/10 transition-colors"
                      >
                        Beyblade X
                      </Link>
                    </div>
                  </div>
                )}
              </div>
              <Link
                href="/events"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Eventos
              </Link>
              <Link
                href="/ranking"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Ranking
              </Link>
              <Link
                href="/factions"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Facciones
              </Link>
              <Link
                href="/clans"
                className="text-gray-300 hover:text-blue-400 transition-colors"
              >
                Clanes
              </Link>
            </nav>

            {/* Desktop Auth Button */}
            <div className="hidden lg:block flex-shrink-0">
              {!mounted ? (
                // Placeholder neutro: mismo en servidor y cliente → sin hydration error
                <div className="w-10 h-10 rounded-full bg-slate-700 animate-pulse" />
              ) : isAuth ? (
                userProfile ? (
                  <UserDropdown user={userProfile} />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-700 animate-pulse" />
                )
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
                <Link
                  href="/"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Inicio
                </Link>
                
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
                      <Link
                        href="/reglamento"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        General
                      </Link>
                      <Link
                        href="/reglamento/estandar"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Estándar
                      </Link>
                      <Link
                        href="/reglamento/equipos"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Equipos
                      </Link>
                      <Link
                        href="/reglamento/no-meta"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        No Meta
                      </Link>
                      <Link
                        href="/reglamento/full-attack"
                        className="block text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Full Attack
                      </Link>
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
                      <Link
                        href="/generations/bakuten-shoot"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Bakuten Shoot
                      </Link>
                      <Link
                        href="/generations/metal-saga"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Metal Saga
                      </Link>
                      <Link
                        href="/generations/burst"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Beyblade Burst
                      </Link>
                      <Link
                        href="/generations/beyblade-x"
                        className="text-gray-400 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Beyblade X
                      </Link>
                    </div>
                  )}
                </div>

                <Link
                  href="/events"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Eventos
                </Link>
                <Link
                  href="/ranking"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Ranking
                </Link>
                <Link
                  href="/factions"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Facciones
                </Link>
                <Link
                  href="/clans"
                  className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Clanes
                </Link>

                {/* Mobile Auth Section */}
                <div className="mt-4 pt-4 border-t border-blue-600/20">
                  {!mounted ? (
                    <div className="h-10" />
                  ) : isAuth && userProfile ? (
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
                      <Link
                        href="/dashboard"
                        className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        Mi Perfil
                      </Link>
                      {userProfile.role === "ADMIN" && (
                        <Link
                          href="/admin"
                          className="text-gray-300 hover:text-blue-400 transition-colors py-2"
                          onClick={() => setIsMobileMenuOpen(false)}
                        >
                          Panel Admin
                        </Link>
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
