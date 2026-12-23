/** What remains of a text once case, accents and separators are set aside. */
export interface Spelling {
  letters: string;
  /** Positions in `letters` where a space, hyphen or apostrophe was written. */
  breaks: readonly number[];
}

const LIGATURES: Record<string, string> = { œ: 'oe', æ: 'ae', ß: 'ss', ø: 'o', đ: 'd', ł: 'l', ı: 'i' };

const SAINT: Record<string, readonly string[]> = {
  saint: ['st'],
  sankt: ['st'],
  sainte: ['ste'],
  st: ['saint'],
  ste: ['sainte'],
};

function wordsOf(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[œæßøđłı]/g, (letter) => LIGATURES[letter] ?? letter)
    .split(/[^\p{Letter}\p{Number}]+/u)
    .filter(Boolean);
}

function join(words: readonly string[]): Spelling {
  const breaks: number[] = [];
  let letters = '';
  for (const word of words) {
    if (letters) breaks.push(letters.length);
    letters += word;
  }
  return { letters, breaks };
}

export function spell(text: string): Spelling {
  return join(wordsOf(text));
}

/** Every way to write an answer: "Saint" may be shortened to "St", and the other way round. */
export function spellingsOf(answer: string): Spelling[] {
  const variants = wordsOf(answer).reduce<string[][]>(
    (starts, word) =>
      starts.flatMap((start) => [word, ...(SAINT[word] ?? [])].map((form) => [...start, form])),
    [[]],
  );
  return variants.map(join);
}

/** Separators may be left out, but not added: "loir et" is not the beginning of "Loiret". */
function hasOnlyBreaksOf(typed: Spelling, answer: Spelling): boolean {
  return typed.breaks.every((position) => answer.breaks.includes(position));
}

export function matches(typed: Spelling, answer: Spelling): boolean {
  return typed.letters === answer.letters && hasOnlyBreaksOf(typed, answer);
}

export function isBeginningOf(typed: Spelling, answer: Spelling): boolean {
  return (
    typed.letters.length < answer.letters.length &&
    answer.letters.startsWith(typed.letters) &&
    hasOnlyBreaksOf(typed, answer)
  );
}
