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

export interface UserStats {
  totalUsers: number;
  totalAdmins: number;
  newUsers: number;
}

export interface User {
  id: number;
  bleyderId: string;
  nickname: string;
  email: string;
  avatarUrl: string | null;
  points: number;
  eventPoints: number;
  customRankingPoints: number;
  bonusPoints: number;
  createdAt: string;
}

export interface UsersResponse {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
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
   * Obtener estadísticas de usuarios
   */
  async getUserStats(token: string): Promise<UserStats> {
    return this.get<UserStats>("/api/user/stats", this.withAuth(token));
  }

  /**
   * Obtener lista de todos los usuarios con paginación
   */
  async getAllUsers(token: string, search?: string, page: number = 1, limit: number = 20): Promise<UsersResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    
    if (search) {
      params.append("search", search);
    }

    return this.get<UsersResponse>(
      `/api/user/all?${params.toString()}`,
      this.withAuth(token)
    );
  }

  /**
   * Eliminar usuario por ID
   */
  async deleteUser(userId: number, token: string): Promise<void> {
    return this.delete<void>(`/api/user/${userId}`, this.withAuth(token));
  }

  /**
   * Actualizar puntos bonus de un usuario
   */
  async updateUserPoints(userId: number, bonusPoints: number, token: string): Promise<User> {
    return this.put<User>(
      `/api/user/${userId}/points`,
      { bonusPoints },
      this.withAuth(token)
    );
  }

  /**
   * Obtener perfil de usuario por ID
   */
  async getUserById(userId: string, token: string): Promise<User> {
    return this.get<User>(`/api/user/${userId}`, this.withAuth(token));
  }

  /**
   * Obtener usuarios por facción
   */
  async getUsersByFaction(factionId: number, token: string): Promise<User[]> {
    return this.get<User[]>(`/api/user/faction/${factionId}`, this.withAuth(token));
  }

  /**
   * Remover usuario de facción (setear factionId a null)
   */
  async removeFromFaction(userId: number, token: string): Promise<void> {
    await this.delete<unknown>(`/api/user/${userId}/faction`, this.withAuth(token));
  }
}

// Exportar instancia singleton
export const userService = new UserService();
