import { Injectable, OnDestroy } from '@angular/core';
import { enterText, giveUp, newTimeTrial, Reaction, remainingMs, TerritoryToFind, tick, TimeTrial } from '@wanderways/game-core';
import { interval, Subject, Subscription } from 'rxjs';

const REFRESH_MS = 250;

export function isOver({ status }: TimeTrial): boolean {
  return status !== 'ready' && status !== 'playing';
}

/** Runs one time trial: keeps its current state and gives the real time to the rules. */
@Injectable()
export class TimeTrialService implements OnDestroy {
  game: TimeTrial = newTimeTrial([]);
  remainingMs = 0;
  /** Emits once per game, when it is won or lost. */
  readonly ended$ = new Subject<TimeTrial>();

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

  giveUp(): void {
    const now = Date.now();
    this.update(giveUp(this.game, now), now);
  }

  /** Gives up without emitting: the player is leaving the page. */
  leave(): TimeTrial {
    this.clock?.unsubscribe();
    this.clock = undefined;
    this.game = giveUp(this.game, Date.now());
    return this.game;
  }

  ngOnDestroy(): void {
    this.clock?.unsubscribe();
    this.ended$.complete();
  }

  private update(game: TimeTrial, now: number): void {
    const wasPlaying = this.game.status === 'playing';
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

    if (wasPlaying && isOver(game)) this.ended$.next(game);
  }
}
