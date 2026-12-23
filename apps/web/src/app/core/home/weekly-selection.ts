const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** The first Monday after 1 January 1970, which was a Thursday. */
const FIRST_MONDAY_MS = 4 * 24 * 60 * 60 * 1000;

/** Picks a few maps, moving on through the list every Monday (UTC). */
export function weeklySelection<T>(maps: readonly T[], size: number, now: number): T[] {
  const week = Math.floor((now - FIRST_MONDAY_MS) / WEEK_MS);
  return Array.from(
    { length: Math.min(size, maps.length) },
    (_, index) => maps[(week * size + index) % maps.length]
  );
}
