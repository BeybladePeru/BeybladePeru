import { prisma } from "../lib/prisma";

/**
 * Attach a global eventsPlayed count to each object in `items`.
 * `getUserId` extracts the numeric userId from each item.
 */
export async function attachEventsPlayedByUserId<T extends Record<string, any>>(
  items: T[],
  getUserId: (item: T) => number
): Promise<T[]> {
  const userIds = Array.from(new Set(items.map((it) => getUserId(it)).filter(Boolean)));
  if (userIds.length === 0) return items;

  const counts = await prisma.eventResult.groupBy({
    by: ["userId"],
    where: { userId: { in: userIds } },
    _count: { id: true },
  });

  const map = new Map(counts.map((c) => [c.userId, c._count.id]));

  for (const it of items) {
    const uid = getUserId(it);
    (it as any).eventsPlayed = map.get(uid) ?? 0;
  }

  return items;
}

export default { attachEventsPlayedByUserId };
