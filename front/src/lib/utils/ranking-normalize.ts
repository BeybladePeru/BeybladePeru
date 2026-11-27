/**
 * Formas en que el backend devuelve un participante de ranking: con los datos
 * del usuario en la raiz (ranking global) o anidados en `user` (rankings de
 * evento o de comunidad), y con `avatarUrl` o `profileImage` segun el endpoint.
 */
export interface RawRankingUser {
  id?: string | number;
  nickname?: string;
  avatarUrl?: string | null;
  profileImage?: string | null;
  email?: string | null;
  eventsPlayed?: number;
  bleyderId?: string;
}

export interface RawRankingItem extends RawRankingUser {
  userId?: string | number;
  totalPoints?: number;
  points?: number;
  position?: number;
  customRankingPoints?: number;
  user?: RawRankingUser;
}

export interface NormalizedRankingItem {
  userId: string;
  nickname: string;
  profileImage: string | null;
  bleyderId?: string;
  email?: string | null;
  eventsPlayed: number;
  points: number;
  totalPoints: number;
  customRankingPoints: number;
  position: number;
}

export function normalizeRankingItem(item: RawRankingItem): NormalizedRankingItem {
  const profileImage = item.profileImage || item.avatarUrl || item.user?.avatarUrl || item.user?.profileImage || null;
  const email = item.email ?? item.user?.email ?? undefined;
  const eventsPlayed = item.eventsPlayed ?? item.user?.eventsPlayed ?? 0;

  // Para rankings de comunidad, totalPoints es la suma calculada en backend (points + manualPoints + bonusPoints)
  // Para eventos individuales, points es el puntaje del evento
  const totalPoints = item.totalPoints ?? item.points ?? 0;
  const points = item.points ?? totalPoints;

  return {
    userId: (item.userId || item.user?.id || "").toString(),
    nickname: item.nickname || item.user?.nickname || "",
    profileImage,
    bleyderId: item.bleyderId || item.user?.bleyderId,
    email,
    eventsPlayed,
    points,
    totalPoints,
    customRankingPoints: item.customRankingPoints ?? 0,
    // Las paginas reasignan la posicion despues de ordenar
    position: item.position ?? 0,
  };
}

const rankingNormalize = { normalizeRankingItem };
export default rankingNormalize;
