import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';
import { elapsedMs, TimeTrial } from '@wanderways/game-core';
import { ExportedTerritory } from '@wanderways/geo-data';

import { minutesAndSeconds } from 'src/app/shared/utils/minutes-and-seconds';

export interface FinishedGame {
  game: TimeTrial;
  territories: readonly ExportedTerritory[];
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
  readonly foundCount = this.finished.game.found.length;
  readonly total = this.finished.territories.length;
  readonly timeUsed = minutesAndSeconds(Math.floor(elapsedMs(this.finished.game, Date.now()) / 1000));
  readonly rows = this.missedFirst();

  constructor(@Inject(MAT_DIALOG_DATA) private finished: FinishedGame) { }

  private missedFirst(): Row[] {
    const found = new Set(this.finished.game.found);
    const rows = this.finished.territories.map(({ id, name, answers }) => ({
      id,
      name,
      answer: answers[0] === name ? undefined : answers[0],
      found: found.has(id)
    }));
    return [...rows.filter(row => !row.found), ...rows.filter(row => row.found)];
  }
}

interface Row {
  id: string;
  name: string;
  /** Only when the player had to enter something else than the name, such as a capital. */
  answer?: string;
  found: boolean;
}
