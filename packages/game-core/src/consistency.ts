import type { TimeTrial } from './time-trial';

/** The last counted games in which a territory was asked, the oldest first: whether it was found in each. */
export type LastGames = readonly boolean[];

/** "Found 7 times out of the last 10". */
export interface Consistency {
  readonly found: number;
  readonly asked: number;
}

const KEPT_GAMES = 10;
/** Once is not a habit: the end screen already tells whether the territory was found. */
const FEWEST_GAMES = 2;

/** How many territories must be found for a game given up to count: a quarter of them. */
export function foundToCount(total: number): number {
  return Math.ceil(total / 4);
}

/** Whether a finished game tells what the player knows: one given up at once would make every territory look unknown. */
export function isCounted({ status, found, answers }: TimeTrial): boolean {
  if (status === 'given-up') return found.length > 0 && found.length >= foundToCount(answers.size);
  return status === 'won' || (status === 'timed-out' && found.length > 0);
}

export function addGame(lastGames: LastGames, found: boolean): LastGames {
  return [...lastGames, found].slice(-KEPT_GAMES);
}

/** Undefined as long as there are too few games to tell. */
export function consistencyOf(lastGames: LastGames): Consistency | undefined {
  if (lastGames.length < FEWEST_GAMES) return undefined;
  return { found: lastGames.filter(Boolean).length, asked: lastGames.length };
}

/** To sort territories: the least often found first, those without enough games last. */
export function compareConsistency(one: Consistency | undefined, other: Consistency | undefined): number {
  if (!one || !other) return Number(!one) - Number(!other);
  return one.found / one.asked - other.found / other.asked;
}
