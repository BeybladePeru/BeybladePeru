"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, CheckCircle2, XCircle, Mail } from "lucide-react";
import { verifyEmail } from "@/lib/services/auth";
import api from "@/lib/services/api";
import Link from "next/link";
import { toApiError } from "@/lib/utils/error-utils";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [userId, setUserId] = useState<number | null>(null);
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [showChangeEmail, setShowChangeEmail] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [isChangingEmail, setIsChangingEmail] = useState(false);

  /**
   * Extrae userId de los query params al montar el componente
   */
  useEffect(() => {
    const userIdParam = searchParams.get("userId");
    if (userIdParam) {
      setUserId(parseInt(userIdParam));
    } else {
      setError("ID de usuario no proporcionado");
    }
  }, [searchParams]);

  /**
   * Maneja el envío del código de verificación
   * Valida el código y verifica el email del usuario
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userId) {
      setError("ID de usuario no válido");
      return;
    }

    if (code.length !== 6) {
      setError("El código debe tener 6 dígitos");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await verifyEmail(userId, code);

      if (response.success) {
        setSuccess(true);
        // Redirigir al home después de 2 segundos
        setTimeout(() => {
          router.push("/");
        }, 2000);
      } else {
        setError(response.message || "Error al verificar el email");
      }
    } catch (caught) {
      const err = toApiError(caught);
      const errorMessage = err.response?.data?.error || "Código inválido o expirado";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Reenvía el código de verificación al email del usuario
   */
  const handleResendCode = async () => {
    if (!userId) return;

    setIsResending(true);
    setResendMessage(null);
    setError(null);

    try {
      const response = await api.post("/api/auth/resend-verification", { userId });

      if (response.data.success) {
        setResendMessage("Código reenviado exitosamente. Revisa tu email.");
      } else {
        setError("No se pudo reenviar el código");
      }
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.response?.data?.error || "Error al reenviar el código");
    } finally {
      setIsResending(false);
    }
  };

  /**
   * Maneja cambios en el input del código
   * Solo permite dígitos numéricos
   */
  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(value);
  };

  /**
   * Maneja el cambio de email
   */
  const handleChangeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userId) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      setError("Email inválido");
      return;
    }

    setIsChangingEmail(true);
    setError(null);
    setResendMessage(null);

    try {
      const response = await api.post("/api/auth/change-unverified-email", {
        userId,
        newEmail,
      });

      if (response.data.success) {
        setResendMessage("Email actualizado exitosamente. Hemos enviado un nuevo código de verificación.");
        setShowChangeEmail(false);
        setNewEmail("");
        setCode("");
      }
    } catch (caught) {
      const err = toApiError(caught);
      setError(err.response?.data?.error || "Error al cambiar el email");
    } finally {
      setIsChangingEmail(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-black via-blue-950 to-black flex items-center justify-center p-4">
      <div className="bg-slate-900 p-8 rounded-sm max-w-md w-full border border-blue-600/30">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-full mb-4">
            <Mail className="w-8 h-8 text-blue-400" />
          </div>
          <h1 className="text-white text-2xl font-bold mb-2">Verifica tu Email</h1>
          <p className="text-gray-400 text-sm">
            Hemos enviado un código de 6 dígitos a tu correo electrónico
          </p>
        </div>

        {/* Mensaje de éxito */}
        {success && (
          <div className="mb-4 p-4 bg-green-500/10 border border-green-500/50 rounded flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-green-400 font-semibold">Email verificado exitosamente</p>
              <p className="text-green-400/80 text-sm mt-1">Redirigiendo al inicio...</p>
            </div>
          </div>
        )}

        {/* Mensaje de error */}
        {error && !success && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500/50 rounded flex items-start gap-3">
            <XCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {/* Mensaje de reenvío exitoso */}
        {resendMessage && (
          <div className="mb-4 p-4 bg-blue-500/10 border border-blue-500/50 rounded">
            <p className="text-blue-400 text-sm">{resendMessage}</p>
          </div>
        )}

        {!success && (
          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Código de Verificación
              </label>
              <input
                type="text"
                name="verification-code"
                autoComplete="off"
                inputMode="numeric"
                spellCheck={false}
                value={code}
                onChange={handleCodeChange}
                className="w-full bg-black text-white px-4 py-3 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors text-center text-2xl tracking-widest font-mono"
                placeholder="000000"
                maxLength={6}
                disabled={isLoading || showChangeEmail}
                autoFocus
              />
              <p className="text-gray-500 text-xs mt-2 text-center">
                Ingresa el código de 6 dígitos que recibiste por email
              </p>
            </div>

            {!showChangeEmail ? (
              <>
                <button
                  type="submit"
                  disabled={isLoading || code.length !== 6}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-3 rounded transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Verificando...
                    </>
                  ) : (
                    "Verificar Email"
                  )}
                </button>

                <div className="text-center space-y-2">
                  <p className="text-gray-400 text-sm">¿No recibiste el código?</p>
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={handleResendCode}
                      disabled={isResending}
                      className="text-blue-400 hover:text-blue-300 text-sm transition-colors disabled:text-gray-500 disabled:cursor-not-allowed"
                    >
                      {isResending ? "Reenviando..." : "Reenviar código"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowChangeEmail(true)}
                      className="text-blue-400 hover:text-blue-300 text-sm transition-colors disabled:text-gray-500 disabled:cursor-not-allowed"
                    >
                      ¿Email incorrecto? Cambiar dirección de correo
                    </button>
                  </div>
                </div>
              </>
            ) : null}
          </form>
        )}

        {/* Formulario de cambio de email */}
        {showChangeEmail && !success && (
          <form onSubmit={handleChangeEmail} className="space-y-4">
            <div>
              <label className="block text-gray-300 mb-2 text-sm font-medium">
                Nueva Dirección de Email
              </label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                className="w-full bg-black text-white px-4 py-3 rounded border border-blue-600/50 focus:border-blue-400 focus:outline-none transition-colors"
                placeholder="nuevo@email.com"
                disabled={isChangingEmail}
                autoFocus
              />
              <p className="text-gray-500 text-xs mt-2">
                Se enviará un nuevo código de verificación a esta dirección
              </p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setShowChangeEmail(false);
                  setNewEmail("");
                  setError(null);
                }}
                disabled={isChangingEmail}
                className="flex-1 bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 disabled:cursor-not-allowed text-white py-3 rounded transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isChangingEmail || !newEmail}
                className="flex-1 bg-gradient-to-r from-blue-500 to-blue-700 hover:from-blue-600 hover:to-blue-800 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white py-3 rounded transition-colors flex items-center justify-center gap-2"
              >
                {isChangingEmail ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Cambiando...
                  </>
                ) : (
                  "Cambiar Email"
                )}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-gray-400 hover:text-gray-300 text-sm transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    }>
      <VerifyEmailContent />
    </Suspense>
  );
}
