import { isBeginningOf, matches, spellingsOf, type Spelling } from './spelling';

export interface TerritoryToFind {
  readonly id: string;
  /** Accepted answers, in any order. */
  readonly answers: readonly string[];
}

/** The accepted answers of a map, prepared once so that each keystroke stays cheap. */
export class AnswerBook {
  private readonly entries: readonly { id: string; spellings: Spelling[] }[];

  constructor(territories: readonly TerritoryToFind[]) {
    this.entries = territories.map(({ id, answers }) => ({ id, spellings: answers.flatMap(spellingsOf) }));
  }

  get size(): number {
    return this.entries.length;
  }

  /** Territories designated by this answer: usually one, but the two Kingstons share theirs. */
  territoriesFor(typed: Spelling): string[] {
    return this.idsWhere((spelling) => matches(typed, spelling));
  }

  /** Territories with an answer that starts like this one and goes on. */
  territoriesStartingWith(typed: Spelling): string[] {
    return this.idsWhere((spelling) => isBeginningOf(typed, spelling));
  }

  /** Whether this text is an answer of these territories, only the beginning of one, or neither. */
  progressOf(typed: Spelling, ids: readonly string[]): 'complete' | 'beginning' | 'none' {
    const spellings = this.entries.filter(({ id }) => ids.includes(id)).flatMap((entry) => entry.spellings);
    if (spellings.some((spelling) => matches(typed, spelling))) return 'complete';
    return spellings.some((spelling) => isBeginningOf(typed, spelling)) ? 'beginning' : 'none';
  }

  private idsWhere(accepts: (spelling: Spelling) => boolean): string[] {
    return this.entries.filter(({ spellings }) => spellings.some(accepts)).map(({ id }) => id);
  }
}
