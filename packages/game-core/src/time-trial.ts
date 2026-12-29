import { AnswerBook, type TerritoryToFind } from './answer-book';
import { spell } from './spelling';

const MS_PER_TERRITORY = 6_000;

export type TimeTrialStatus = 'ready' | 'playing' | 'won' | 'timed-out' | 'given-up';

/**
 * A game at a given moment. It never changes: each function below returns the next one.
 * Times are in milliseconds and always given by the caller, so the rules own no clock.
 */
export interface TimeTrial {
  readonly answers: AnswerBook;
  readonly status: TimeTrialStatus;
  readonly durationMs: number;
  /** Ids of the found territories, in the order they were found. */
  readonly found: readonly string[];
  readonly startedAt?: number;
  readonly endedAt?: number;
}

export type Reaction =
  | { readonly type: 'none' }
  | { readonly type: 'found'; readonly territoryIds: readonly string[] }
  | { readonly type: 'already-found'; readonly territoryIds: readonly string[] };

export interface Turn {
  readonly game: TimeTrial;
  readonly reaction: Reaction;
}

const NO_REACTION: Reaction = { type: 'none' };

export function newTimeTrial(territories: readonly TerritoryToFind[]): TimeTrial {
  const answers = new AnswerBook(territories);
  return { answers, status: 'ready', durationMs: answers.size * MS_PER_TERRITORY, found: [] };
}

/** Takes the whole content of the input field into account, after each keystroke. */
export function enterText(current: TimeTrial, text: string, now: number): Turn {
  const typed = spell(text);
  if (!typed.letters) return { game: current, reaction: NO_REACTION };

  const game = start(tick(current, now), now);
  if (game.status !== 'playing') return { game, reaction: NO_REACTION };

  const designated = game.answers.territoriesFor(typed);
  if (designated.length === 0) return { game, reaction: NO_REACTION };

  const discovered = designated.filter((id) => !game.found.includes(id));
  if (discovered.length > 0) {
    return { game: find(game, discovered, now), reaction: { type: 'found', territoryIds: discovered } };
  }

  // "Loire" again: the player may be on the way to "Loiret".
  const mayGoOn = game.answers.territoriesStartingWith(typed).some((id) => !game.found.includes(id));
  return { game, reaction: mayGoOn ? NO_REACTION : { type: 'already-found', territoryIds: designated } };
}

/** Ends the game once its time is over. */
export function tick(game: TimeTrial, now: number): TimeTrial {
  if (game.status !== 'playing' || remainingMs(game, now) > 0) return game;
  return { ...game, status: 'timed-out', endedAt: (game.startedAt ?? now) + game.durationMs };
}

export function giveUp(current: TimeTrial, now: number): TimeTrial {
  const game = tick(current, now);
  return game.status === 'playing' ? { ...game, status: 'given-up', endedAt: now } : game;
}

export function elapsedMs(game: TimeTrial, now: number): number {
  if (game.startedAt === undefined) return 0;
  // Never negative: the clock of the device may be set back during the game.
  return Math.max(0, Math.min((game.endedAt ?? now) - game.startedAt, game.durationMs));
}

export function remainingMs(game: TimeTrial, now: number): number {
  return game.durationMs - elapsedMs(game, now);
}

function start(game: TimeTrial, now: number): TimeTrial {
  return game.status === 'ready' ? { ...game, status: 'playing', startedAt: now } : game;
}

function find(game: TimeTrial, territoryIds: readonly string[], now: number): TimeTrial {
  const found = [...game.found, ...territoryIds];
  return found.length === game.answers.size
    ? { ...game, found, status: 'won', endedAt: now }
    : { ...game, found };
}
