import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

/** The line of a continent or a region in a list of territories: its count, and what opens it. */
@Component({
  selector: 'app-sector-line[name]',
  templateUrl: './sector-line.component.html',
  styleUrls: ['./sector-line.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class SectorLineComponent {
  @Input() name = '';
  @Input() found = 0;
  @Input() total = 0;
  @Input() open = false;
  @Output() toggled = new EventEmitter<void>();
}
