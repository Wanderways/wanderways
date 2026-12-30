import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { compareConsistency, Consistency, foundToCount, isBetter, isCounted, Result, TimeTrial } from '@wanderways/game-core';
import { ExportedTerritory } from '@wanderways/geo-data';

import { minutesAndSeconds } from 'src/app/shared/utils/minutes-and-seconds';
import { resultText } from 'src/app/shared/utils/result-text';

export interface FinishedGame {
  game: TimeTrial;
  territories: readonly ExportedTerritory[];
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
  readonly rows = this.missedFirst();

  constructor(@Inject(MAT_DIALOG_DATA) private finished: FinishedGame) { }

  /** In each half, what the player finds the least often comes first: to learn, or to be proud of. */
  private missedFirst(): Row[] {
    const found = new Set(this.finished.game.found);
    const rows = this.finished.territories.map(({ id, name, answers }) => ({
      id,
      name,
      answer: answers[0] === name ? undefined : answers[0],
      found: found.has(id),
      consistency: this.finished.consistency.get(id)
    })).sort((one, other) => compareConsistency(one.consistency, other.consistency));
    return [...rows.filter(row => !row.found), ...rows.filter(row => row.found)];
  }
}

interface Row {
  id: string;
  name: string;
  /** Only when the player had to enter something else than the name, such as a capital. */
  answer?: string;
  found: boolean;
  consistency?: Consistency;
}
