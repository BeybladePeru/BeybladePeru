/**
 * Tipos TypeScript para el sistema de clanes
 */

export type ClanStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ClanRole = "LIDER" | "SUBLIDER" | "VETERANO" | "MIEMBRO" | "RECLUTA";
export type ClanPostType = "TEXT" | "IMAGE" | "MIXED";
export type ClanRequestStatus = "PENDING" | "ACCEPTED" | "REJECTED";

export interface Clan {
  id: number;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  status: ClanStatus;
  accumulatedPoints: number;
  createdAt: string;
  updatedAt: string;
  _count?: {
    members: number;
    posts: number;
    activityLogs: number;
  };
  members?: ClanMember[];
}

export interface ClanMember {
  id: number;
  clanId: number;
  userId: number;
  role: ClanRole;
  joinedAt: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    nickname: string;
    avatarUrl?: string;
    bleyderId: string;
    email?: string; // Incluido para admin
  };
}

export interface ClanPost {
  id: number;
  clanId: number;
  authorId: number;
  type: ClanPostType;
  content?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: number;
    nickname: string;
    avatarUrl?: string;
    bleyderId: string;
    email?: string;
  };
}

export interface ClanJoinRequest {
  id: number;
  clanId: number;
  userId: number;
  status: ClanRequestStatus;
  message?: string;
  createdAt: string;
  updatedAt: string;
  user?: {
    id: number;
    nickname: string;
    avatarUrl?: string;
    bleyderId: string;
    email?: string;
  };
}

export interface ClanActivityLog {
  id: number;
  clanId: number;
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

export interface ClanStats {
  clan: Clan;
  stats: {
    totalMembers: number;
    totalPoints: number;
    totalEvents: number;
    totalPosts: number;
    totalActivities: number;
  };
  topContributors: {
    user?: {
      id: number;
      nickname: string;
      avatarUrl?: string;
      bleyderId: string;
    };
    totalPoints: number;
  }[];
}

// DTOs para peticiones
export interface CreateClanRequest {
  name: string;
  description?: string;
  logoUrl?: string;
}

export interface AddClanMemberRequest {
  userId: number;
  role?: ClanRole;
}

export interface UpdateMemberRoleRequest {
  role: ClanRole;
}

export interface CreateClanPostRequest {
  type: ClanPostType;
  content?: string;
  imageUrl?: string;
}

export interface CreateJoinRequestPayload {
  message?: string;
}
