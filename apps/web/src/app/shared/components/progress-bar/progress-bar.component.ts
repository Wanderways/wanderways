import { Component, Input, ChangeDetectionStrategy } from '@angular/core';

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
  @Input() progressBarWidth = "100px"
  stages = [
    {
      range: [0, 30],
      state: "low"
    },
    {
      range: [31, 60],
      state: "medium"
    },
    {
      range: [61, 100],
      state: "found"
    }
  ]

  get currentPercentage(): number {
    return this.getAsPercentage(this.currentFound, this.objective);
  }

  get currentStage(): string {
    return this.stages.find(({ range: [from, to] }) =>
      from <= this.currentPercentage && to >= this.currentPercentage
    )?.state ?? "error";
  }

  private getAsPercentage(currentFound: number, objective: number): number {
    if (objective < 0 || currentFound > objective) return -1;
    if (objective === 0) return 0;

    return Math.floor((currentFound / objective) * 100);
  }
}
