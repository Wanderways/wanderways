const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
/** The first Monday after 1 January 1970, which was a Thursday. */
const FIRST_MONDAY_MS = 4 * 24 * 60 * 60 * 1000;

/**
 * Picks a few maps, others every Monday (UTC). The list is cut into as many parts as maps to show, and each part gives one:
 * the maps of a place follow each other in the list, so the maps of a week come from different places.
 */
export function weeklySelection<T>(maps: readonly T[], size: number, now: number): T[] {
  const week = Math.floor((now - FIRST_MONDAY_MS) / WEEK_MS);
  const parts = Math.min(size, maps.length);
  const startOf = (part: number) => Math.floor(part * maps.length / parts);
  return Array.from({ length: parts }, (_, part) => {
    const candidates = maps.slice(startOf(part), startOf(part + 1));
    // Every other map, then the ones in between: two weeks in a row do not show the countries,
    // then the capitals of the same places. A place with more than two maps, such as the world, can still come back at once.
    const inOrder = [0, 1].flatMap(first => candidates.filter((_map, index) => index % 2 === first));
    return inOrder[week % inOrder.length];
  });
}
