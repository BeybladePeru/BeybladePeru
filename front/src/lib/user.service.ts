/**
 * Servicio de Usuario - Principio de Single Responsibility
 * Maneja operaciones relacionadas con usuarios
 */

import { BaseService } from "./base.service";

export interface UserSearchResult {
  id: string;
  nickname: string;
  profileImage: string | null;
}

/**
 * Servicio de búsqueda y gestión de usuarios
 */
export class UserService extends BaseService {
  /**
   * Buscar usuarios por nickname
   * @param query - Término de búsqueda
   * @param token - Token de autenticación
   */
  async searchUsers(query: string, token: string): Promise<UserSearchResult[]> {
    if (query.length < 2) {
      return [];
    }

    return this.get<UserSearchResult[]>(
      `/api/user/search?query=${query}`,
      this.withAuth(token)
    );
  }

  /**
   * Obtener perfil de usuario por ID
   */
  async getUserById(userId: string, token: string): Promise<any> {
    return this.get<any>(`/api/user/${userId}`, this.withAuth(token));
  }
}

// Exportar instancia singleton
export const userService = new UserService();
