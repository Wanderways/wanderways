import { Result } from '@wanderways/game-core';

import { minutesAndSeconds } from './minutes-and-seconds';

/** Such as "87 / 101 · 09:42", the same in every language. */
export function resultText({ found, total, seconds }: Result): string {
  return `${found} / ${total} · ${minutesAndSeconds(seconds)}`;
}
