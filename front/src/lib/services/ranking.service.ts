/**
 * Servicio de Rankings - Principio de Single Responsibility
 * Maneja todas las operaciones relacionadas con rankings
 */

import { BaseService } from "./base.service";
import type { RawRankingItem } from "@/lib/utils/ranking-normalize";

export interface RankingEntry {
  position: number;
  userId: string;
  nickname: string;
  profileImage: string | null;
  totalPoints: number;
  points?: number; // Para rankings de evento
  email?: string | null;
  eventsPlayed: number;
  customRankingPoints: number;
}

export interface ClanRankingEntry {
  clanId: number;
  name: string;
  slug: string;
  logoUrl: string | null;
  memberCount: number;
  totalPoints: number;
}

export interface CustomRanking {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  isPublished: boolean;
  createdAt: string;
  _count?: {
    participants: number;
  };
}

/** Ranking personalizado con sus participantes; P permite tipar el participante segun la pagina */
export type CustomRankingDetail<P = RawRankingItem> = CustomRanking & {
  participants: P[];
};

export interface EventWithRanking {
  id: string;
  title: string;
  slug: string;
  date: string;
}

/**
 * Interface Segregation: Servicios separados por tipo de ranking
 */

// Servicio de Ranking Global
export class GlobalRankingService extends BaseService {
  async getGlobalRanking(): Promise<RankingEntry[]> {
    return this.get<RankingEntry[]>("/api/ranking/global");
  }

  async getRankingByCategory(category: string): Promise<RankingEntry[]> {
    return this.get<RankingEntry[]>(`/api/ranking/category/${category}`);
  }

  async getUserPosition(userId: string): Promise<{ position: number; totalPoints: number }> {
    const result = await this.get<{ position: number; totalPoints: number }>(
      `/api/ranking/user/${userId}/position`
    );
    return result || { position: 0, totalPoints: 0 };
  }

  async getClanRanking(): Promise<ClanRankingEntry[]> {
    return this.get<ClanRankingEntry[]>("/api/ranking/clanes");
  }
}

// Servicio de Rankings Personalizados
export class CustomRankingService extends BaseService {
  async getPublishedRankings(): Promise<CustomRanking[]> {
    return this.get<CustomRanking[]>("/api/custom-rankings/published");
  }

  async getAllRankings(token: string): Promise<CustomRanking[]> {
    return this.get<CustomRanking[]>("/api/custom-rankings", this.withAuth(token));
  }

  async getRankingBySlug<P = RawRankingItem>(slug: string, token?: string): Promise<CustomRankingDetail<P>> {
    const options = token ? this.withAuth(token) : {};
    return this.get<CustomRankingDetail<P>>(`/api/custom-rankings/${slug}`, options);
  }

  async createRanking(data: { name: string; description: string; isPublished: boolean }, token: string) {
    return this.post<CustomRanking>("/api/custom-rankings", data, this.withAuth(token));
  }

  async updateRanking(id: string, data: Partial<CustomRanking>, token: string) {
    return this.put<CustomRanking>(`/api/custom-rankings/${id}`, data, this.withAuth(token));
  }

  async deleteRanking(id: string, token: string) {
    return this.delete<unknown>(`/api/custom-rankings/${id}`, this.withAuth(token));
  }

  async addParticipant(rankingId: string, userId: string, points: number, token: string) {
    return this.post<unknown>(
      `/api/custom-rankings/${rankingId}/participants`,
      { userId, points },
      this.withAuth(token)
    );
  }

  async updateParticipantPoints(rankingId: string, userId: string, points: number, token: string) {
    return this.put<unknown>(
      `/api/custom-rankings/${rankingId}/participants/${userId}`,
      { points },
      this.withAuth(token)
    );
  }

  async removeParticipant(rankingId: string, userId: string, token: string) {
    return this.delete<unknown>(
      `/api/custom-rankings/${rankingId}/participants/${userId}`,
      this.withAuth(token)
    );
  }
}

// Servicio de Resultados de Eventos
export class EventResultService extends BaseService {
  async getEventRanking(eventId: string): Promise<RankingEntry[]> {
    return this.get<RankingEntry[]>(`/api/event-results/${eventId}/ranking`);
  }

  async getEventParticipants<T = RawRankingItem>(eventId: string, token: string): Promise<T[]> {
    return this.get<T[]>(
      `/api/event-results/${eventId}/participants`,
      this.withAuth(token)
    );
  }

  async addParticipantResult(eventId: string, userId: string, points: number, token: string) {
    return this.post<unknown>(
      `/api/event-results/${eventId}/participants`,
      { userId, points },
      this.withAuth(token)
    );
  }

  async updateParticipantPoints(eventId: string, userId: string, points: number, token: string) {
    return this.put<unknown>(
      `/api/event-results/${eventId}/participants/${userId}`,
      { points },
      this.withAuth(token)
    );
  }

  async batchUpdateResults(eventId: string, results: Array<{ userId: string; points: number }>, token: string) {
    return this.post<unknown>(
      `/api/event-results/${eventId}/batch-update`,
      { results },
      this.withAuth(token)
    );
  }

  async deleteParticipantResult(eventId: string, userId: string, token: string) {
    return this.delete<unknown>(
      `/api/event-results/${eventId}/participants/${userId}`,
      this.withAuth(token)
    );
  }
}

// Factory Pattern: Crea instancias de servicios
export class RankingServiceFactory {
  private static globalInstance: GlobalRankingService | null = null;
  private static customInstance: CustomRankingService | null = null;
  private static eventResultInstance: EventResultService | null = null;

  static getGlobalRankingService(): GlobalRankingService {
    if (!this.globalInstance) {
      this.globalInstance = new GlobalRankingService();
    }
    return this.globalInstance;
  }

  static getCustomRankingService(): CustomRankingService {
    if (!this.customInstance) {
      this.customInstance = new CustomRankingService();
    }
    return this.customInstance;
  }

  static getEventResultService(): EventResultService {
    if (!this.eventResultInstance) {
      this.eventResultInstance = new EventResultService();
    }
    return this.eventResultInstance;
  }
}

// Exportar instancias para uso directo (Singleton)
export const globalRankingService = RankingServiceFactory.getGlobalRankingService();
export const customRankingService = RankingServiceFactory.getCustomRankingService();
export const eventResultService = RankingServiceFactory.getEventResultService();
