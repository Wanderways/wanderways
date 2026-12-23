import { Injectable, OnDestroy } from '@angular/core';
import { enterText, newTimeTrial, Reaction, remainingMs, TerritoryToFind, tick, TimeTrial } from '@wanderways/game-core';
import { interval, Subscription } from 'rxjs';

const REFRESH_MS = 250;

/** Runs one time trial: keeps its current state and gives the real time to the rules. */
@Injectable()
export class TimeTrialService implements OnDestroy {
  game: TimeTrial = newTimeTrial([]);
  remainingMs = 0;

  private clock?: Subscription;

  start(territories: readonly TerritoryToFind[]): void {
    this.update(newTimeTrial(territories), Date.now());
  }

  enterText(text: string): Reaction {
    const now = Date.now();
    const { game, reaction } = enterText(this.game, text, now);
    this.update(game, now);
    return reaction;
  }

  ngOnDestroy(): void {
    this.clock?.unsubscribe();
  }

  private update(game: TimeTrial, now: number): void {
    this.game = game;
    this.remainingMs = remainingMs(game, now);

    if (game.status !== 'playing') {
      this.clock?.unsubscribe();
      this.clock = undefined;
    } else if (!this.clock) {
      this.clock = interval(REFRESH_MS).subscribe(() => {
        const time = Date.now();
        this.update(tick(this.game, time), time);
      });
    }
  }
}
