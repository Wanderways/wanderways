import { Injectable } from '@angular/core';
import { addGame, Consistency, consistencyOf, LastGames } from '@wanderways/game-core';
import { ExportedMap } from '@wanderways/geo-data';

import { asRecord, eraseKept, keepInBrowser, readKept } from 'src/app/shared/utils/kept-in-browser';

/** Never rename it, or what the player did would be lost. */
const KEY = 'wanderways.consistency';

/** What the player has to enter: the name of a territory and its capital are learnt apart. */
type Answer = ExportedMap['answer'];

/**
 * Whether the player found each territory in their last games, in this browser only.
 * Shared between the maps: Kenya is the same on the map of Africa and on that of the world.
 * Kept as {"name": {"KE": "0111"}}, the oldest game first.
 */
@Injectable({ providedIn: 'root' })
export class ConsistencyService {
  /** Of the territories with enough games only. */
  of(answer: Answer, territoryIds: readonly string[]): ReadonlyMap<string, Consistency> {
    const kept = asRecord(readKept(KEY)[answer]);
    const known = new Map<string, Consistency>();
    for (const id of territoryIds) {
      const consistency = consistencyOf(decode(kept[id]));
      if (consistency) known.set(id, consistency);
    }
    return known;
  }

  /** Takes a counted game into account. */
  add(answer: Answer, territoryIds: readonly string[], found: readonly string[]): void {
    const all = readKept(KEY);
    const kept = asRecord(all[answer]);
    const foundIds = new Set(found);
    for (const id of territoryIds) kept[id] = encode(addGame(decode(kept[id]), foundIds.has(id)));
    keepInBrowser(KEY, { ...all, [answer]: kept });
  }

  get isEmpty(): boolean {
    return Object.keys(readKept(KEY)).length === 0;
  }

  erase(): void {
    eraseKept(KEY);
  }
}

function encode(lastGames: LastGames): string {
  return lastGames.map(found => found ? '1' : '0').join('');
}

function decode(value: unknown): LastGames {
  return typeof value === 'string' && /^[01]{1,10}$/.test(value) ? [...value].map(game => game === '1') : [];
}
