export function normalizeRankingItem(item: any) {
  const profileImage = item.profileImage || item.avatarUrl || item.user?.avatarUrl || item.user?.profileImage || null;
  const email = item.email ?? item.user?.email ?? undefined;
  const eventsPlayed = item.eventsPlayed ?? item.user?.eventsPlayed ?? 0;
  const points = item.points ?? item.totalPoints ?? 0;
  const totalPoints = item.totalPoints ?? item.totalPoints ?? points;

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
