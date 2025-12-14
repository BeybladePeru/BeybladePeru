/**
 * Cliente de API para comunicación con el backend
 * Configurado con Axios y base URL desde variables de entorno
 */

import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // Para cookies/CORS con credenciales
});

// Interceptor para agregar token JWT si existe
api.interceptors.request.use(
  (config) => {
    // Si tienes token en localStorage/sessionStorage
    const token = typeof window !== "undefined" ? localStorage.getItem("auth_token") : null;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor para manejar errores globalmente
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Solo redirigir en caso de 401 si NO es un error de login/register
    // Estos endpoints retornan 401 cuando las credenciales son incorrectas, 
    // no cuando el token es inválido
    const isAuthEndpoint = error.config?.url?.includes("/auth/login") || 
                          error.config?.url?.includes("/auth/register");
    
    // Si es error 403 con requiresVerification, redirigir a verify-email
    if (error.response?.status === 403 && error.response?.data?.requiresVerification) {
      if (typeof window !== "undefined") {
        const userId = error.response.data.userId;
        localStorage.removeItem("auth_token");
        window.location.href = `/verify-email?userId=${userId}`;
      }
      return Promise.reject(error);
    }
    
    // Si es 403 pero NO es por verificación, es por permisos - NO cerrar sesión
    if (error.response?.status === 403) {
      // Solo rechazar el error, no redirigir
      return Promise.reject(error);
    }
    
    if (error.response?.status === 401 && !isAuthEndpoint) {
      // Token expirado o inválido - redirigir a home
      if (typeof window !== "undefined") {
        localStorage.removeItem("auth_token");
        window.location.href = "/";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
