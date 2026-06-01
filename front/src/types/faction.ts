/**
 * Tipos TypeScript para el sistema de facciones
 */

export type FactionType = "NORTE" | "CENTRO" | "SUR";

export interface Faction {
  id: number;
  type: FactionType;
  name: string;
  color: string; // Hex color code
  accumulatedPoints: number;
  seasonStartDate: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
  };
  memberCount?: number;
}

export interface FactionActivityLog {
  id: number;
  factionId: number;
  userId: number;
  eventId: number | null;
  points: number;
  createdAt: string;
  user?: {
    nickname: string;
    avatarUrl?: string;
    bleyderId: string;
  };
  event?: {
    name: string;
    slug: string;
    date: string;
  };
}

export interface FactionStats {
  faction: Faction;
  stats: {
    totalMembers: number;
    totalPoints: number;
    totalEvents: number;
    totalActivities: number;
  };
  topContributors: {
    user: {
      id: number;
      nickname: string;
      avatarUrl?: string;
      bleyderId: string;
    };
    totalPoints: number;
  }[];
}

// DTOs para peticiones
export interface JoinFactionRequest {
  factionType: FactionType;
}

export interface ChangeFactionRequest {
  factionType: FactionType;
}
