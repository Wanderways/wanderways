import { Component, ChangeDetectionStrategy } from '@angular/core';

import { CREDITS_PATH } from 'src/app/shared/addresses/addresses';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';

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

  constructor(pageMeta: PageMetaService) {
    pageMeta.describe({
      section: 'about',
      title: $localize`:@@sidenav-learn-more:Learn more`,
      description: $localize`:@@page-about-description:How to play Wanderways, how your privacy is respected, and how to take part.`
    });
  }
}
