/**
 * BaseService - Clase base para servicios
 * Principio DRY: Centraliza lógica común de servicios API
 * Principio Single Responsibility: Solo maneja comunicación con API
 */

import api from "./api";
import { AxiosRequestConfig } from "axios";
import { toApiError } from "@/lib/utils/error-utils";

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

/**
 * Clase base abstracta para servicios API
 * Proporciona métodos comunes para peticiones HTTP
 */
export abstract class BaseService {
  /**
   * Realiza una petición GET
   */
  protected async get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await api.get<ApiResponse<T>>(url, config);
      return response.data.data;
    } catch (error) {
      this.handleError(error, "GET", url);
      throw error;
    }
  }

  /**
   * Realiza una petición POST
   */
  protected async post<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      const response = await api.post<ApiResponse<T>>(url, data, config);
      return response.data.data;
    } catch (error) {
      this.handleError(error, "POST", url);
      throw error;
    }
  }

  /**
   * Realiza una petición PUT
   */
  protected async put<T>(
    url: string,
    data?: unknown,
    config?: AxiosRequestConfig
  ): Promise<T> {
    try {
      const response = await api.put<ApiResponse<T>>(url, data, config);
      return response.data.data;
    } catch (error) {
      this.handleError(error, "PUT", url);
      throw error;
    }
  }

  /**
   * Realiza una petición DELETE
   */
  protected async delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    try {
      const response = await api.delete<ApiResponse<T>>(url, config);
      return response.data.data;
    } catch (error) {
      this.handleError(error, "DELETE", url);
      throw error;
    }
  }

  /**
   * Crea configuración con token de autenticación
   */
  protected withAuth(token: string, config?: AxiosRequestConfig): AxiosRequestConfig {
    return {
      ...config,
      headers: {
        ...config?.headers,
        Authorization: `Bearer ${token}`,
      },
    };
  }

  /**
   * Maneja errores de forma consistente
   */
  private handleError(caught: unknown, method: string, url: string): void {
    const error = toApiError(caught);
    const errorMessage = error.response?.data?.error || error.message || "Error desconocido";
    const statusCode = error.response?.status || "N/A";
    
    console.error(`[${method}] ${url} - Status: ${statusCode}`, {
      error: errorMessage,
      details: error.response?.data,
    });
  }
}
