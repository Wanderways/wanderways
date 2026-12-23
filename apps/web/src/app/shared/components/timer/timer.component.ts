import { Component, Input } from '@angular/core';

const STAGES = [
  { upTo: 30, color: "red" },
  { upTo: 60, color: "orange" },
  { upTo: 100, color: "var(--map-land-found)" }
];

/** Displays the remaining time, without measuring it. */
@Component({
  selector: 'app-timer[durationMs][remainingMs]',
  templateUrl: './timer.component.html',
  styleUrls: ['./timer.component.scss']
})
export class TimerComponent {
  @Input() durationMs: number = 0;
  @Input() remainingMs: number = 0;

  readonly RAYON = 90;
  readonly CIRCUMFERENCE = Math.PI * 2 * this.RAYON;

  /** Rounded up, so that 00:00 only shows once the time is over. */
  get readableValue(): string {
    const seconds = Math.ceil(this.remainingMs / 1000);
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
  }

  get percentage(): number {
    return this.durationMs ? (this.remainingMs / this.durationMs) * 100 : 100;
  }

  get color(): string {
    return STAGES.find(({ upTo }) => this.percentage <= upTo)!.color;
  }
}
