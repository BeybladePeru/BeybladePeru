/**
 * Servicio de Facciones - Principio de Single Responsibility
 * Maneja todas las operaciones relacionadas con facciones
 */

import { BaseService } from "./base.service";
import {
  Faction,
  FactionActivityLog,
  FactionStats,
  JoinFactionRequest,
  ChangeFactionRequest,
} from "@/types/faction";

/**
 * Servicio para gestión de facciones
 */
export class FactionService extends BaseService {
  /**
   * Obtener todas las facciones
   */
  async getAllFactions(): Promise<Faction[]> {
    return this.get<Faction[]>("/api/factions");
  }

  /**
   * Obtener ranking de facciones (ordenado por puntos)
   */
  async getFactionRanking(): Promise<Faction[]> {
    return this.get<Faction[]>("/api/factions/ranking");
  }

  /**
   * Obtener facción por ID
   */
  async getFactionById(id: number): Promise<Faction> {
    return this.get<Faction>(`/api/factions/${id}`);
  }

  /**
   * Unirse a una facción (primera vez)
   * Requiere autenticación
   */
  async joinFaction(data: JoinFactionRequest, token: string): Promise<Faction> {
    return this.post<Faction>("/api/factions/join", data, this.withAuth(token));
  }

  /**
   * Cambiar de facción (después de 1 año)
   * Requiere autenticación
   */
  async changeFaction(data: ChangeFactionRequest, token: string): Promise<Faction> {
    return this.put<Faction>("/api/factions/change", data, this.withAuth(token));
  }

  /**
   * Verificar si el usuario puede cambiar de facción
   */
  async canChangeFaction(token: string): Promise<{ canChange: boolean; daysRemaining?: number }> {
    return this.get<{ canChange: boolean; daysRemaining?: number }>(
      "/api/factions/me/can-change",
      this.withAuth(token)
    );
  }

  /**
   * Obtener historial de actividad de una facción
   */
  async getFactionActivity(factionId: number, limit: number = 50): Promise<FactionActivityLog[]> {
    return this.get<FactionActivityLog[]>(`/api/factions/${factionId}/activity?limit=${limit}`);
  }

  /**
   * Obtener estadísticas de una facción
   */
  async getFactionStats(factionId: number): Promise<FactionStats> {
    return this.get<FactionStats>(`/api/factions/${factionId}/stats`);
  }

  /**
   * Resetear temporada de facciones (Admin)
   * Reinicia puntos acumulados de todas las facciones
   */
  async resetSeason(token: string): Promise<{ message: string }> {
    return this.post<{ message: string }>(
      "/api/factions/admin/reset-season",
      {},
      this.withAuth(token)
    );
  }
}

// Exportar instancia singleton
export const factionService = new FactionService();
