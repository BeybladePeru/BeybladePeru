/**
 * Funciones de autenticación para el frontend
 */

import api from "./api";

export interface RegisterData {
  email: string;
  password: string;
  confirmPassword: string; // Requerido para validación en backend
  nickname: string;
  firstName: string;
  lastName: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: {
      id: number;
      bleyderId: string;
      email: string;
      nickname: string;
      firstName: string;
      lastName: string;
      role: string;
      emailVerified: boolean;
      createdAt: string;
    };
    token: string;
  };
  message?: string;
}

/**
 * Registrar nuevo usuario
 */
export async function register(data: RegisterData): Promise<AuthResponse> {
  // Enviar datos incluyendo confirmPassword para validación en backend
  const response = await api.post("/api/auth/register", data);
  
  // NO guardar token en registro - solo se guarda después de verificar email y hacer login
  // El token solo se generará cuando el usuario verifique su email y haga login
  
  return response.data;
}

/**
 * Iniciar sesión
 */
export async function login(data: LoginData): Promise<AuthResponse> {
  const response = await api.post("/api/auth/login", data);
  
  // Guardar token en localStorage
  if (response.data.success && response.data.data.token) {
    localStorage.setItem("auth_token", response.data.data.token);
  }
  
  return response.data;
}

/**
 * Verificar email con código
 */
export async function verifyEmail(userId: number, code: string) {
  const response = await api.post("/api/auth/verify-email", { userId, code });
  return response.data;
}

/**
 * Obtener perfil del usuario actual
 */
export async function getProfile() {
  const response = await api.get("/api/auth/me");
  
  // Verificar que la respuesta tenga los datos esperados
  if (response.data && response.data.success && response.data.data) {
    return response.data.data;
  }
  
  throw new Error("No se pudo obtener el perfil del usuario");
}

/**
 * Cerrar sesión
 */
export function logout() {
  localStorage.removeItem("auth_token");
  window.location.href = "/";
}

/**
 * Verificar si el usuario está autenticado
 */
export function isAuthenticated(): boolean {
  return !!localStorage.getItem("auth_token");
}

/**
 * Actualizar perfil del usuario autenticado
 */
export async function updateProfile(data: { nickname: string; firstName: string; lastName: string; email: string; }) {
  const response = await api.put("/api/user/me", data);
  if (response.data && response.data.success && response.data.data) {
    return response.data.data;
  }
  throw new Error(response.data?.error || "No se pudo actualizar el perfil");
}
