"use client";

import { useState } from "react";
import { X, Loader2, AlertCircle, CheckCircle, Mail, KeyRound } from "lucide-react";
import api from "@/lib/services/api";
import { toApiError } from "@/lib/utils/error-utils";

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Step = "request" | "verify" | "success";

export function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const [step, setStep] = useState<Step>("request");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  
  // Step 1: Request reset
  const [email, setEmail] = useState("");
  
  // Step 2: Verify code and new password
  const [userId, setUserId] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  if (!isOpen) return null;

  /**
   * Solicita el código de recuperación
   */
  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Por favor ingresa tu email");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Email inválido");
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post("/api/auth/request-password-reset", { email });
      
      if (response.data.success) {
        // El backend siempre responde exitosamente por seguridad
        // Pasamos al siguiente paso
        setStep("verify");
      }
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.response?.data?.error || "Error al enviar el código");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Verifica el código y actualiza la contraseña
   */
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validaciones
    if (!code.trim()) {
      setError("Por favor ingresa el código");
      return;
    }

    if (!newPassword.trim()) {
      setError("Por favor ingresa la nueva contraseña");
      return;
    }

    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    setIsLoading(true);

    try {
      // Primero necesitamos obtener el userId del email
      // Para esto, usaremos un endpoint temporal o haremos la validación
      const response = await api.post("/api/auth/reset-password", {
        email,
        code,
        newPassword,
      });

      if (response.data.success) {
        setStep("success");
      }
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.response?.data?.error || "Error al cambiar la contraseña");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Cierra el modal y resetea estados
   */
  const handleClose = () => {
    onClose();
    setStep("request");
    setEmail("");
    setCode("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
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

        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-blue-400" />
            Recuperar Contraseña
          </h2>
        </div>

        {/* Mensaje de error global */}
        {error && (
          <div className="mb-4 p-3 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Step 1: Solicitar código */}
        {step === "request" && (
          <form className="space-y-4" onSubmit={handleRequestReset}>
            <p className="text-gray-300 text-sm mb-4">
              Ingresa tu email y te enviaremos un código de verificación para restablecer tu contraseña.
            </p>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black text-white px-4 py-2 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors"
                placeholder="tu@email.com"
                disabled={isLoading}
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-2 rounded transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <Mail className="w-4 h-4" />
                  Enviar Código
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Verificar código y nueva contraseña */}
        {step === "verify" && (
          <form className="space-y-4" onSubmit={handleResetPassword}>
            <div className="mb-4 p-3 bg-blue-500/10 border border-blue-500/50 rounded">
              <p className="text-blue-400 text-sm">
                Hemos enviado un código de verificación a <strong>{email}</strong>
              </p>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Código de Verificación</label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="w-full bg-black text-white px-4 py-2 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors text-center text-2xl tracking-widest font-mono"
                placeholder="XXXXXX"
                maxLength={6}
                disabled={isLoading}
                autoFocus
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Nueva Contraseña</label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-black text-white px-4 py-2 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors"
                placeholder="••••••••"
                disabled={isLoading}
              />
              <p className="text-gray-500 text-xs mt-1">Mínimo 8 caracteres</p>
            </div>

            <div>
              <label className="block text-gray-300 mb-2 text-sm">Confirmar Contraseña</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-black text-white px-4 py-2 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors"
                placeholder="••••••••"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-2 rounded transition-colors flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Actualizando...
                </>
              ) : (
                "Cambiar Contraseña"
              )}
            </button>

            <button
              type="button"
              onClick={() => setStep("request")}
              className="w-full text-gray-400 hover:text-white text-sm transition-colors"
              disabled={isLoading}
            >
              ← Volver a solicitar código
            </button>
          </form>
        )}

        {/* Step 3: Éxito */}
        {step === "success" && (
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-400" />
              </div>
            </div>

            <h3 className="text-xl font-semibold text-white">
              ¡Contraseña Actualizada!
            </h3>

            <p className="text-gray-300">
              Tu contraseña ha sido cambiada exitosamente. Ya puedes iniciar sesión con tu nueva contraseña.
            </p>

            <button
              onClick={handleClose}
              className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white py-2 rounded transition-colors"
            >
              Cerrar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
