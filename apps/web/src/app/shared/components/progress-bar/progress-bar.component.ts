import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

/** The share of territories found, as a bar. */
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

  get currentPercentage(): number {
    if (this.objective <= 0) return 0;
    return Math.min(100, Math.floor((this.currentFound / this.objective) * 100));
  }
}
