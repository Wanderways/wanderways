import { Injectable } from '@angular/core';
import { isBetter, Result } from '@wanderways/game-core';

import { inBrowser } from 'src/app/shared/utils/window-width';

/** The only thing the site keeps about the player: the page "Learn more" says so. Never rename it, or results would be lost. */
const KEY = 'wanderways.best-results';

/**
 * The best result of the player on each map, in this browser only.
 * The browser may refuse to keep anything: the game goes on without it.
 */
@Injectable({ providedIn: 'root' })
export class BestResultsService {
  /** A result out of another number of territories cannot be compared any more: the map has changed. */
  of(mapId: string, total: number): Result | undefined {
    const result = this.read()[mapId];
    return isResult(result) && result.total === total ? result : undefined;
  }

  /** Keeps this result if it is the best one, and returns the best one until then. */
  keep(mapId: string, result: Result): Result | undefined {
    const former = this.of(mapId, result.total);
    if (isBetter(result, former)) this.write({ ...this.read(), [mapId]: result });
    return former;
  }

  get isEmpty(): boolean {
    return Object.keys(this.read()).length === 0;
  }

  erase(): void {
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Nothing could be kept either.
    }
  }

  /** Read again each time: another tab may have kept a result. */
  private read(): Record<string, unknown> {
    if (!inBrowser()) return {};
    try {
      const results: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
      return typeof results === 'object' && results !== null && !Array.isArray(results) ? { ...results } : {};
    } catch {
      return {};
    }
  }

  private write(results: Record<string, unknown>): void {
    try {
      localStorage.setItem(KEY, JSON.stringify(results));
    } catch {
      // Private browsing or no room left.
    }
  }
}

function isResult(value: unknown): value is Result {
  const { found, total, seconds } = (value ?? {}) as Partial<Result>;
  return [found, total, seconds].every(value => Number.isInteger(value) && value! >= 0);
}
