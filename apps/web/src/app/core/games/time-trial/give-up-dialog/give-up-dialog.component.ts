import { Component, ChangeDetectionStrategy } from '@angular/core';

/** Closes with true when the player confirms. */
@Component({
  selector: 'app-give-up-dialog',
  templateUrl: './give-up-dialog.component.html',
  styleUrls: ['./give-up-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class GiveUpDialogComponent { }
