import { elapsedMs, type TimeTrial } from './time-trial';

/** What is worth remembering of a finished game. */
export interface Result {
  readonly found: number;
  readonly total: number;
  /** Whole seconds, as they are shown: two games that look the same are equal. */
  readonly seconds: number;
}

export function resultOf(game: TimeTrial, now: number): Result {
  return { found: game.found.length, total: game.answers.size, seconds: Math.floor(elapsedMs(game, now) / 1000) };
}

/** The most territories found, then the shortest time. Nothing found is not a result. */
export function isBetter(result: Result, former: Result | undefined): boolean {
  if (result.found === 0) return false;
  if (!former || result.found !== former.found) return result.found > (former?.found ?? 0);
  return result.seconds < former.seconds;
}
