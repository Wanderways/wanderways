import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { compareConsistency, Consistency, foundToCount, isBetter, isCounted, Result, TimeTrial } from '@wanderways/game-core';
import { ExportedSector, ExportedTerritory } from '@wanderways/geo-data';

import { inSectors } from 'src/app/shared/utils/in-sectors';
import { minutesAndSeconds } from 'src/app/shared/utils/minutes-and-seconds';
import { resultText } from 'src/app/shared/utils/result-text';

export interface FinishedGame {
  game: TimeTrial;
  territories: readonly ExportedTerritory[];
  /** Those of a large map, in the order of the game. */
  sectors?: readonly ExportedSector[];
  result: Result;
  /** The best result on this map before this game, if any. */
  formerBest?: Result;
  /** Of the territories asked in enough games, this one included if it counts. */
  consistency: ReadonlyMap<string, Consistency>;
}

/** What the player wants to do next. */
export type EndScreenChoice = 'play-again' | 'back-to-maps' | 'see-map';

@Component({
  selector: 'app-end-screen',
  templateUrl: './end-screen.component.html',
  styleUrls: ['./end-screen.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
  host: { '[class.won]': "status === 'won'" }
})
export class EndScreenComponent {
  readonly status = this.finished.game.status;
  readonly foundCount = this.finished.result.found;
  readonly total = this.finished.result.total;
  readonly timeUsed = minutesAndSeconds(this.finished.result.seconds);
  readonly formerBest = this.finished.formerBest && resultText(this.finished.formerBest);
  readonly isBest = isBetter(this.finished.result, this.finished.formerBest);
  readonly isCounted = isCounted(this.finished.game);
  readonly foundToCount = foundToCount(this.total);
  readonly hasConsistency = this.finished.consistency.size > 0;
  readonly parts = this.mostMissedFirst();
  readonly columns = this.hasConsistency ? 3 : 2;

  constructor(@Inject(MAT_DIALOG_DATA) private finished: FinishedGame) { }

  /** The sectors where the player misses the most territories come first, the very first being open. */
  private mostMissedFirst(): Part[] {
    const parts = inSectors(this.finished.territories, this.finished.sectors).map(({ sector, territories }) => {
      const rows = this.missedFirst(territories);
      return { sector, rows, foundCount: rows.filter(({ found }) => found).length, open: !sector };
    });
    const missedIn = ({ rows, foundCount }: Part) => rows.length - foundCount;
    parts.sort((one, other) => missedIn(other) - missedIn(one));
    if (missedIn(parts[0]) > 0) parts[0].open = true;
    return parts;
  }

  /** In each half, what the player finds the least often comes first: to learn, or to be proud of. */
  private missedFirst(territories: readonly ExportedTerritory[]): Row[] {
    const found = new Set(this.finished.game.found);
    const rows = territories.map(({ id, name, answers }) => ({
      id,
      name,
      answer: answers[0] === name ? undefined : answers[0],
      found: found.has(id),
      consistency: this.finished.consistency.get(id)
    })).sort((one, other) => compareConsistency(one.consistency, other.consistency));
    return [...rows.filter(row => !row.found), ...rows.filter(row => row.found)];
  }
}

interface Part {
  /** Undefined when the list is not split. */
  sector?: ExportedSector;
  rows: Row[];
  foundCount: number;
  open: boolean;
}

interface Row {
  id: string;
  name: string;
  /** Only when the player had to enter something else than the name, such as a capital. */
  answer?: string;
  found: boolean;
  consistency?: Consistency;
}
