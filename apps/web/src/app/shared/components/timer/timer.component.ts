import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { minutesAndSeconds } from '../../utils/minutes-and-seconds';

/** Yellow, then orange for the last 30 % of the time. */
const STAGES = [
  { upTo: 30, color: 'var(--map-land-missed)' },
  { upTo: 100, color: 'var(--candy-secondary)' }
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

  readonly CIRCUMFERENCE = Math.PI * 2 * 46;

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
