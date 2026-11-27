"use client";

import { useState } from "react";
import { X, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { validateLoginForm, validateRegisterForm } from "@/lib/validations/auth.validation";
import type { LoginData, RegisterData } from "@/lib/services/auth";
import { ForgotPasswordModal } from "./forgot-password-modal";
import { toApiError } from "@/lib/utils/error-utils";

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = "login" | "register";

export function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const { login, register, isLoading, error, clearError } = useAuth();

  // Estados para formulario de login
  const [loginForm, setLoginForm] = useState<LoginData>({
    email: "",
    password: "",
  });

  // Estados para formulario de registro
  const [registerForm, setRegisterForm] = useState<RegisterData>({
    email: "",
    password: "",
    confirmPassword: "",
    nickname: "",
    firstName: "",
    lastName: "",
  });

  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  /**
   * Maneja el submit del formulario de login
   * Valida campos antes de enviar la petición
   */
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors({});
    clearError();

    const validation = validateLoginForm(loginForm.email, loginForm.password);

    if (!validation.isValid) {
      const errors: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errors[err.field] = err.message;
      });
      setValidationErrors(errors);
      return;
    }

    try {
      await login(loginForm);
      // Login exitoso - cerrar modal y recargar página
      onClose();
      window.location.reload();
    } catch (caught) {
      const err = toApiError(caught);
      // Error de login - mantener modal abierto, limpiar solo contraseña
      
      // Si requiere verificación, redirigir a página de verificación
      if (err.requiresVerification && err.userId) {
        onClose();
        window.location.href = `/verify-email?userId=${err.userId}`;
        return;
      }
      
      setLoginForm({ ...loginForm, password: "" });
      // Asegurarse de que el modal permanezca abierto (no llamar onClose)
    }
  };

  /**
   * Maneja el submit del formulario de registro
   * Valida todos los campos requeridos
   */
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors({});
    clearError();

    const validation = validateRegisterForm(
      registerForm.email,
      registerForm.password,
      registerForm.confirmPassword,
      registerForm.nickname,
      registerForm.firstName,
      registerForm.lastName
    );

    if (!validation.isValid) {
      const errors: Record<string, string> = {};
      validation.errors.forEach((err) => {
        errors[err.field] = err.message;
      });
      setValidationErrors(errors);
      return;
    }

    try {
      await register(registerForm);
      onClose();
    } catch (err) {
      // Error manejado por el hook
    }
  };

  /**
   * Cambia entre modo login y registro
   * Limpia errores y formularios al cambiar
   */
  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setValidationErrors({});
    clearError();
  };

  /**
   * Cierra el modal y limpia estados
   */
  const handleClose = () => {
    onClose();
    setValidationErrors({});
    clearError();
    setMode("login");
    setShowForgotPassword(false);
  };

  /**
   * Abre el modal de recuperación de contraseña
   */
  const handleOpenForgotPassword = () => {
    setShowForgotPassword(true);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" style={{ display: isOpen && !showForgotPassword ? 'flex' : 'none' }}>
        <div
          className="bg-slate-900 p-8 rounded-sm max-w-md w-full border border-blue-600/30 relative"
          onClick={(e) => e.stopPropagation()}
        >
        {/* Botón de cerrar */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
          type="button"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header con tabs */}
        <div className="mb-6">
          <div className="flex gap-4 border-b border-blue-600/20">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`pb-3 px-1 font-semibold transition-colors ${
                mode === "login"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              Iniciar Sesión
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`pb-3 px-1 font-semibold transition-colors ${
                mode === "register"
                  ? "text-blue-400 border-b-2 border-blue-400"
                  : "text-gray-400 hover:text-gray-300"
              }`}
            >
              Registrarse
            </button>
          </div>
        </div>

        {/* Mensaje de error global */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Formulario de Login */}
        {mode === "login" && (
          <form className="space-y-4" onSubmit={handleLoginSubmit}>
            <div>
              <label className="block text-gray-300 mb-2 text-sm">Email</label>
              <input
                type="email"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className={`w-full bg-black text-white px-4 py-2 rounded border ${
                  validationErrors.email
                    ? "border-red-500/50 focus:border-red-400"
                    : "border-blue-600/50 focus:border-blue-400"
                } focus:outline-none transition-colors`}
                placeholder="tu@email.com"
                autoComplete="email"
                disabled={isLoading}
              />
              {validationErrors.email && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Contraseña</label>
              <input
                type="password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className={`w-full bg-black text-white px-4 py-2 rounded border ${
                  validationErrors.password
                    ? "border-red-500/50 focus:border-red-400"
                    : "border-blue-600/50 focus:border-blue-400"
                } focus:outline-none transition-colors`}
                placeholder="••••••••"
                disabled={isLoading}
              />
              {validationErrors.password && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.password}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-2 rounded transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Iniciando sesión...
                </>
              ) : (
                "Iniciar Sesión"
              )}
            </button>

            {/* Enlace a "Olvidé mi contraseña" */}
            <button
              type="button"
              onClick={handleOpenForgotPassword}
              className="w-full text-gray-400 hover:text-blue-400 text-sm transition-colors"
              disabled={isLoading}
            >
              ¿Olvidaste tu contraseña?
            </button>
          </form>
        )}

        {/* Formulario de Registro */}
        {mode === "register" && (
          <form className="space-y-4" onSubmit={handleRegisterSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-300 mb-2 text-sm">Nombre</label>
                <input
                  type="text"
                  value={registerForm.firstName}
                  onChange={(e) => setRegisterForm({ ...registerForm, firstName: e.target.value })}
                  className={`w-full bg-black text-white px-4 py-2 rounded border ${
                    validationErrors.firstName
                      ? "border-red-500/50 focus:border-red-400"
                      : "border-blue-600/50 focus:border-blue-400"
                  } focus:outline-none transition-colors`}
                  placeholder="Juan"
                  disabled={isLoading}
                />
                {validationErrors.firstName && (
                  <p className="text-red-400 text-xs mt-1">{validationErrors.firstName}</p>
                )}
              </div>

              <div>
                <label className="block text-gray-300 mb-2 text-sm">Apellido</label>
                <input
                  type="text"
                  value={registerForm.lastName}
                  onChange={(e) => setRegisterForm({ ...registerForm, lastName: e.target.value })}
                  className={`w-full bg-black text-white px-4 py-2 rounded border ${
                    validationErrors.lastName
                      ? "border-red-500/50 focus:border-red-400"
                      : "border-blue-600/50 focus:border-blue-400"
                  } focus:outline-none transition-colors`}
                  placeholder="Pérez"
                  disabled={isLoading}
                />
                {validationErrors.lastName && (
                  <p className="text-red-400 text-xs mt-1">{validationErrors.lastName}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Nickname</label>
              <input
                type="text"
                value={registerForm.nickname}
                onChange={(e) => setRegisterForm({ ...registerForm, nickname: e.target.value })}
                className={`w-full bg-black text-white px-4 py-2 rounded border ${
                  validationErrors.nickname
                    ? "border-red-500/50 focus:border-red-400"
                    : "border-blue-600/50 focus:border-blue-400"
                } focus:outline-none transition-colors`}
                placeholder="beyblader123"
                disabled={isLoading}
              />
              {validationErrors.nickname && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.nickname}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Email</label>
              <input
                type="email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({ ...registerForm, email: e.target.value })}
                className={`w-full bg-black text-white px-4 py-2 rounded border ${
                  validationErrors.email
                    ? "border-red-500/50 focus:border-red-400"
                    : "border-blue-600/50 focus:border-blue-400"
                } focus:outline-none transition-colors`}
                placeholder="tu@email.com"
                autoComplete="email"
                disabled={isLoading}
              />
              {validationErrors.email && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Contraseña</label>
              <input
                type="password"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({ ...registerForm, password: e.target.value })}
                className={`w-full bg-black text-white px-4 py-2 rounded border ${
                  validationErrors.password
                    ? "border-red-500/50 focus:border-red-400"
                    : "border-blue-600/50 focus:border-blue-400"
                } focus:outline-none transition-colors`}
                placeholder="••••••••"
                disabled={isLoading}
              />
              {validationErrors.password && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.password}</p>
              )}
              <p className="text-gray-500 text-xs mt-1">Mínimo 8 caracteres, incluye letras y números</p>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Confirmar Contraseña</label>
              <input
                type="password"
                value={registerForm.confirmPassword}
                onChange={(e) => setRegisterForm({ ...registerForm, confirmPassword: e.target.value })}
                className={`w-full bg-black text-white px-4 py-2 rounded border ${
                  validationErrors.confirmPassword
                    ? "border-red-500/50 focus:border-red-400"
                    : "border-blue-600/50 focus:border-blue-400"
                } focus:outline-none transition-colors`}
                placeholder="••••••••"
                disabled={isLoading}
              />
              {validationErrors.confirmPassword && (
                <p className="text-red-400 text-xs mt-1">{validationErrors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-2 rounded transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Registrando...
                </>
              ) : (
                "Crear Cuenta"
              )}
            </button>
          </form>
        )}
      </div>
      </div>

      {/* Modal de recuperación de contraseña */}
      <ForgotPasswordModal
        isOpen={showForgotPassword}
        onClose={() => setShowForgotPassword(false)}
      />
    </>
  );
}
