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
    
    // Si es 403, puede ser por falta de permisos o email no verificado
    // El manejo específico de requiresVerification se hace en useAuth/login-modal
    // Solo rechazar el error aquí para que lo manejen los componentes
    if (error.response?.status === 403) {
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
