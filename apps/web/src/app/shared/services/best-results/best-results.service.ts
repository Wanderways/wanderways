import { Injectable } from '@angular/core';
import { isBetter, Result } from '@wanderways/game-core';

import { eraseKept, keepInBrowser, readKept } from 'src/app/shared/utils/kept-in-browser';

/** Never rename it, or results would be lost. */
const KEY = 'wanderways.best-results';

/** The best result of the player on each map, in this browser only. */
@Injectable({ providedIn: 'root' })
export class BestResultsService {
  /** A result out of another number of territories cannot be compared any more: the map has changed. */
  of(mapId: string, total: number): Result | undefined {
    const result = readKept(KEY)[mapId];
    return isResult(result) && result.total === total ? result : undefined;
  }

  /** Keeps this result if it is the best one, and returns the best one until then. */
  keep(mapId: string, result: Result): Result | undefined {
    const former = this.of(mapId, result.total);
    if (isBetter(result, former)) keepInBrowser(KEY, { ...readKept(KEY), [mapId]: result });
    return former;
  }

  get isEmpty(): boolean {
    return Object.keys(readKept(KEY)).length === 0;
  }

  erase(): void {
    eraseKept(KEY);
  }
}

function isResult(value: unknown): value is Result {
  const { found, total, seconds } = (value ?? {}) as Partial<Result>;
  return [found, total, seconds].every(value => Number.isInteger(value) && value! >= 0);
}
