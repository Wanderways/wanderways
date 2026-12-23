import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { minutesAndSeconds } from '../../utils/minutes-and-seconds';

const STAGES = [
  { upTo: 30, color: "red" },
  { upTo: 60, color: "orange" },
  { upTo: 100, color: "var(--map-land-found)" }
];

/** Displays the remaining time, without measuring it. */
@Component({
  selector: 'app-timer[durationMs][remainingMs]',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TimerComponent {
  @Input() durationMs = 0;
  @Input() remainingMs = 0;

  readonly RAYON = 90;
  readonly CIRCUMFERENCE = Math.PI * 2 * this.RAYON;

  /** Rounded up, so that 00:00 only shows once the time is over. */
  get readableValue(): string {
    return minutesAndSeconds(Math.ceil(this.remainingMs / 1000));
  }

  get percentage(): number {
    return this.durationMs ? (this.remainingMs / this.durationMs) * 100 : 100;
  }

  get color(): string {
    return STAGES.find(({ upTo }) => this.percentage <= upTo)!.color;
  }
}
