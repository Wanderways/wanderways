import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

/** The share of territories found, as a bar, with a mark to reach. */
@Component({
  selector: 'app-progress-bar[currentFound][objective]',
  templateUrl: './progress-bar.component.html',
  styleUrls: ['./progress-bar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ProgressBarComponent {
  @Input() currentFound = 0;
  @Input() objective = 0;

  /** Lights up once this number of territories is found. */
  @Input() mark = 0;

  get markPercentage(): number {
    return this.percentageOf(this.mark);
  }

  get currentPercentage(): number {
    return this.percentageOf(this.currentFound);
  }

  private percentageOf(count: number): number {
    if (this.objective <= 0) return 0;
    return Math.min(100, Math.floor((count / this.objective) * 100));
  }
}
