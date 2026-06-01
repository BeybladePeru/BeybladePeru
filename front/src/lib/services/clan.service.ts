/**
 * Servicio de Clanes - Principio de Single Responsibility
 * Maneja todas las operaciones relacionadas con clanes
 */

import { BaseService } from "./base.service";
import {
  Clan,
  ClanMember,
  ClanPost,
  ClanJoinRequest,
  ClanActivityLog,
  ClanStats,
  CreateClanRequest,
  AddClanMemberRequest,
  UpdateMemberRoleRequest,
  CreateClanPostRequest,
  CreateJoinRequestPayload,
} from "@/types/clan";

/**
 * Servicio para gestión de clanes
 */
export class ClanService extends BaseService {
  // ============================================
  // CRUD BÁSICO
  // ============================================

  /**
   * Obtener todos los clanes aprobados
   */
  async getAllClans(): Promise<Clan[]> {
    return this.get<Clan[]>("/api/clans");
  }

  /**
   * Obtener ranking de clanes (ordenado por puntos)
   */
  async getClanRanking(): Promise<Clan[]> {
    return this.get<Clan[]>("/api/clans/ranking");
  }

  /**
   * Obtener clan por slug
   */
  async getClanBySlug(slug: string): Promise<Clan> {
    return this.get<Clan>(`/api/clans/${slug}`);
  }

  /**
   * Crear solicitud de clan
   * Requiere autenticación
   */
  async createClanRequest(data: CreateClanRequest, token: string): Promise<Clan> {
    return this.post<Clan>("/api/clans/request", data, this.withAuth(token));
  }

  /**
   * Abandonar clan
   * Requiere autenticación
   */
  async leaveClan(token: string): Promise<{ message: string }> {
    return this.post<{ message: string }>("/api/clans/leave", {}, this.withAuth(token));
  }

  /**
   * Verificar si el usuario puede abandonar el clan
   */
  async canLeaveClan(token: string): Promise<{ canLeave: boolean; daysRemaining?: number }> {
    return this.get<{ canLeave: boolean; daysRemaining?: number }>(
      "/api/clans/me/can-leave",
      this.withAuth(token)
    );
  }

  /**
   * Verifica si el usuario ya pertenece a algún clan.
   * Se usa para ocultar el botón de crear clan si ya tiene membresía.
   */
  async getMyMembership(token: string): Promise<{ hasClan: boolean }> {
    return this.get<{ hasClan: boolean }>("/api/clans/me/membership", this.withAuth(token));
  }

  /**
   * Actualizar información del clan (descripción y logo)
   * Solo el líder puede realizar esta acción
   */
  async updateClan(
    clanId: number,
    data: { description?: string; logoUrl?: string },
    token: string
  ): Promise<Clan> {
    return this.put<Clan>(`/api/clans/${clanId}`, data, this.withAuth(token));
  }

  /**
   * Transferir liderazgo a otro miembro (Solo líder)
   */
  async transferLeadership(clanId: number, newLeaderId: number, token: string): Promise<{ success: boolean }> {
    return this.put<{ success: boolean }>(
      `/api/clans/${clanId}/transfer-leadership`,
      { userId: newLeaderId },
      this.withAuth(token)
    );
  }

  // ============================================
  // GESTIÓN DE MIEMBROS
  // ============================================

  /**
   * Añadir miembro al clan (Líder/Sublíder)
   */
  async addMember(clanId: number, data: AddClanMemberRequest, token: string): Promise<ClanMember> {
    return this.post<ClanMember>(`/api/clans/${clanId}/members`, data, this.withAuth(token));
  }

  /**
   * Expulsar miembro del clan (Solo líder)
   */
  async removeMember(clanId: number, userId: number, token: string): Promise<{ message: string }> {
    return this.delete<{ message: string }>(
      `/api/clans/${clanId}/members/${userId}`,
      this.withAuth(token)
    );
  }

  /**
   * Cambiar rol de un miembro (Solo líder)
   */
  async updateMemberRole(
    clanId: number,
    userId: number,
    data: UpdateMemberRoleRequest,
    token: string
  ): Promise<ClanMember> {
    return this.put<ClanMember>(
      `/api/clans/${clanId}/members/${userId}/role`,
      data,
      this.withAuth(token)
    );
  }

  // ============================================
  // SOLICITUDES DE INGRESO
  // ============================================

  /**
   * Crear solicitud para unirse a un clan
   */
  async createJoinRequest(
    slug: string,
    data: CreateJoinRequestPayload,
    token: string
  ): Promise<ClanJoinRequest> {
    return this.post<ClanJoinRequest>(`/api/clans/${slug}/join-request`, data, this.withAuth(token));
  }

  /**
   * Obtener solicitudes de ingreso del clan (Líder/Sublíder)
   */
  async getJoinRequests(clanId: number, token: string): Promise<ClanJoinRequest[]> {
    return this.get<ClanJoinRequest[]>(
      `/api/clans/${clanId}/join-requests`,
      this.withAuth(token)
    );
  }

  /**
   * Aceptar solicitud de ingreso (Líder/Sublíder)
   */
  async acceptJoinRequest(requestId: number, token: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(
      `/api/clans/join-requests/${requestId}/accept`,
      {},
      this.withAuth(token)
    );
  }

  /**
   * Rechazar solicitud de ingreso (Líder/Sublíder)
   */
  async rejectJoinRequest(requestId: number, token: string): Promise<{ success: boolean }> {
    return this.post<{ success: boolean }>(
      `/api/clans/join-requests/${requestId}/reject`,
      {},
      this.withAuth(token)
    );
  }

  // ============================================
  // MURO DEL CLAN
  // ============================================

  /**
   * Obtener publicaciones del muro del clan
   */
  async getClanPosts(clanId: number, limit: number = 50): Promise<ClanPost[]> {
    return this.get<ClanPost[]>(`/api/clans/${clanId}/posts?limit=${limit}`);
  }

  /**
   * Crear publicación en el muro (Solo miembros)
   */
  async createPost(clanId: number, data: CreateClanPostRequest, token: string): Promise<ClanPost> {
    return this.post<ClanPost>(`/api/clans/${clanId}/posts`, data, this.withAuth(token));
  }

  /**
   * Eliminar publicación (Autor o líder)
   */
  async deletePost(postId: number, token: string): Promise<{ message: string }> {
    return this.delete<{ message: string }>(`/api/clans/posts/${postId}`, this.withAuth(token));
  }

  // ============================================
  // ACTIVIDAD Y ESTADÍSTICAS
  // ============================================

  /**
   * Obtener historial de actividad de un clan
   */
  async getClanActivity(clanId: number, limit: number = 50): Promise<ClanActivityLog[]> {
    return this.get<ClanActivityLog[]>(`/api/clans/${clanId}/activity?limit=${limit}`);
  }

  /**
   * Obtener estadísticas de un clan
   */
  async getClanStats(clanId: number): Promise<ClanStats> {
    return this.get<ClanStats>(`/api/clans/${clanId}/stats`);
  }

  // ============================================
  // ADMIN
  // ============================================

  /**
   * Obtener solicitudes de clanes pendientes (Admin)
   */
  async getClanRequests(token: string): Promise<Clan[]> {
    return this.get<Clan[]>("/api/clans/admin/requests", this.withAuth(token));
  }

  /**
   * Aprobar clan (Admin)
   */
  async approveClan(clanId: number, token: string): Promise<Clan> {
    return this.post<Clan>(
      `/api/clans/admin/${clanId}/approve`,
      {},
      this.withAuth(token)
    );
  }

  /**
   * Rechazar clan (Admin)
   */
  async rejectClan(clanId: number, token: string): Promise<{ message: string }> {
    return this.post<{ message: string }>(
      `/api/clans/admin/${clanId}/reject`,
      {},
      this.withAuth(token)
    );
  }

  /**
   * Eliminar clan (Admin)
   */
  async deleteClan(clanId: number, token: string): Promise<{ message: string }> {
    return this.delete<{ message: string }>(
      `/api/clans/admin/${clanId}`,
      this.withAuth(token)
    );
  }
}

// Exportar instancia singleton
export const clanService = new ClanService();
