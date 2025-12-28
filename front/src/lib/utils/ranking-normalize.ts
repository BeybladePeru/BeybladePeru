export function normalizeRankingItem(item: any) {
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
    position: item.position,
  };
}

export default { normalizeRankingItem };
