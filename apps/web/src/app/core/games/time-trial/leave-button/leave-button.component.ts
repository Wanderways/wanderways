import { ChangeDetectionStrategy, Component, EventEmitter, Output } from '@angular/core';

/** The arrow out of the game: in the corner of the map on a computer, in the card of the score on a phone. */
@Component({
  selector: 'app-leave-button',
  templateUrl: './leave-button.component.html',
  styleUrls: ['./leave-button.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class LeaveButtonComponent {
  @Output() leave = new EventEmitter<void>();
}
