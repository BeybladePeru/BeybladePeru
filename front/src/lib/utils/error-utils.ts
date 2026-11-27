/**
 * Tipado de errores capturados en bloques catch.
 *
 * En TypeScript, la variable de un catch es `unknown`. Antes se anotaba como `any`
 * para acceder a `err.response.data.error` (errores de axios) o a propiedades
 * agregadas a mano (`requiresVerification`, `userId`). `toApiError` conserva ese
 * acceso con un tipo explícito y sin perder las propiedades del objeto original.
 */

export interface ApiErrorResponseData {
  error?: string;
  message?: string;
  requiresVerification?: boolean;
  userId?: string;
  [key: string]: unknown;
}

export type ApiError = Error & {
  response?: {
    status?: number;
    data?: ApiErrorResponseData;
  };
  requiresVerification?: boolean;
  userId?: string;
  email?: string;
  code?: string;
};

export function toApiError(error: unknown): ApiError {
  if (error instanceof Error) return error as ApiError;
  if (typeof error === "object" && error !== null) {
    const message = typeof (error as { message?: unknown }).message === "string"
      ? (error as { message: string }).message
      : "Error desconocido";
    return Object.assign(new Error(message), error) as ApiError;
  }
  return new Error(typeof error === "string" ? error : "Error desconocido") as ApiError;
}
