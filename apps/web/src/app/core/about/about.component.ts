import { Component, ChangeDetectionStrategy } from '@angular/core';

import { CREDITS_PATH } from 'src/app/shared/addresses/addresses';

@Component({
  selector: 'app-about',
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class AboutComponent {
  readonly creditsLink = `/${CREDITS_PATH}`;
  readonly repository = 'https://github.com/Wanderways/wanderways';
}
