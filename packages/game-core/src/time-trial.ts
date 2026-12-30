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
  readonly taken?: TakenAnswer;
}

/** The last answer taken from the field. The player may still be typing the end of a longer one: "Washington", then "D.C.". */
interface TakenAnswer {
  readonly territoryIds: readonly string[];
  /** What was typed and is no longer in the field. */
  readonly text: string;
  /** The end of the longer answer, left in the field because another answer starts like it: "Teerã", then "o", like "Oslo". */
  readonly end: string;
}

export type Reaction =
  | { readonly type: 'none' }
  | { readonly type: 'found'; readonly territoryIds: readonly string[] }
  | { readonly type: 'already-found'; readonly territoryIds: readonly string[] }
  /** The end of a longer answer of the territory just found: it leaves the field. */
  | { readonly type: 'completed' };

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
  if (!typed.letters) {
    // The last sign of "D.C." or of a note in brackets, but not an accent waiting for its letter
    const leftOver = current.taken && current.status === 'playing' && /[^\s\p{Diacritic}~]/u.test(text);
    return { game: current, reaction: leftOver ? { type: 'completed' } : NO_REACTION };
  }

  const game = start(tick(current, now), now);
  if (game.status !== 'playing') return { game, reaction: NO_REACTION };

  const designated = game.answers.territoriesFor(typed);
  const taken = { territoryIds: designated, text, end: '' };
  const discovered = designated.filter((id) => !game.found.includes(id));
  if (discovered.length > 0) {
    return { game: { ...find(game, discovered, now), taken }, reaction: { type: 'found', territoryIds: discovered } };
  }

  const turn = goOn(game, text, now);
  if (turn) return turn;
  if (designated.length === 0) return { game, reaction: NO_REACTION };

  // "Loire" again: the player may be on the way to "Loiret".
  const mayGoOn = game.answers.territoriesStartingWith(typed).some((id) => !game.found.includes(id));
  if (mayGoOn) return { game, reaction: NO_REACTION };
  return { game: { ...game, taken }, reaction: { type: 'already-found', territoryIds: designated } };
}

/**
 * The turn of a player who goes on with a longer answer of the territory just found, if that is the case.
 * It never depends on what remains to be found: that would be a hint.
 */
function goOn(game: TimeTrial, text: string, now: number): Turn | undefined {
  const { taken, answers } = game;
  if (!taken) return undefined;

  const progress = answers.progressOf(spell(taken.text + text), taken.territoryIds);
  if (progress === 'beginning') return { game, reaction: NO_REACTION };

  const typed = spell(text);
  const startsAnAnswer = answers.territoriesFor(typed).length + answers.territoriesStartingWith(typed).length > 0;
  if (progress === 'complete') {
    return startsAnAnswer
      ? { game: { ...game, taken: { ...taken, end: text } }, reaction: NO_REACTION }
      : { game: { ...game, taken: { ...taken, text: taken.text + text, end: '' } }, reaction: { type: 'completed' } };
  }

  // "Teerão", then "Madrid": no answer starts with "om", so the "o" may be the end of "Teerão".
  // It stays until "Madrid" is complete: the player may also be correcting a mistake in "Oslo".
  if (!taken.end || !text.startsWith(taken.end) || startsAnAnswer) return undefined;
  const rest = text.slice(taken.end.length);
  const next = enterText({ ...game, taken: { ...taken, text: taken.text + taken.end, end: '' } }, rest, now);
  return next.reaction.type === 'none' ? undefined : next;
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
