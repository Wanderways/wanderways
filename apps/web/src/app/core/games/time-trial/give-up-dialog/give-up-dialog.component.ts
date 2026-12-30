import { Component, Inject, ChangeDetectionStrategy } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

/** Closes with true when the player confirms. */
@Component({
  selector: 'app-give-up-dialog',
  templateUrl: './give-up-dialog.component.html',
  styleUrls: ['./give-up-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class GiveUpDialogComponent {
  /** @param missingToCount How many more territories make the game count, none once below 1. */
  constructor(@Inject(MAT_DIALOG_DATA) readonly missingToCount: number) { }
}
