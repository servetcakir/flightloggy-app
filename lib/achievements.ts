type Progress = { unlocked: boolean; progress: number; target: number };

/**
 * Picks the badges for the profile card: up to half are earned ones, the rest
 * are the locked ones closest to being earned. When one side is short, the
 * other fills its places, so no place stays empty.
 */
export function pickFeatured<T extends Progress>(achievements: T[], size = 6): T[] {
  const earned = achievements.filter((item) => item.unlocked);
  const locked = achievements
    .filter((item) => !item.unlocked)
    .sort((a, b) => b.progress / b.target - a.progress / a.target);

  const half = Math.ceil(size / 2);
  const earnedCount = Math.min(earned.length, Math.max(half, size - locked.length));

  return [...earned.slice(0, earnedCount), ...locked.slice(0, size - earnedCount)];
}
