import { Component, ChangeDetectionStrategy } from '@angular/core';

import { CREDITS_PATH } from 'src/app/shared/addresses/addresses';
import { BestResultsService } from 'src/app/shared/services/best-results/best-results.service';
import { ConsistencyService } from 'src/app/shared/services/consistency/consistency.service';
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

  /** Whether there was something to erase when the page opened: the button stays once used, to keep the focus. */
  readonly hasResults = !(this.bestResults.isEmpty && this.consistency.isEmpty);
  areErased = false;

  constructor(pageMeta: PageMetaService, private bestResults: BestResultsService, private consistency: ConsistencyService) {
    pageMeta.describe({
      section: 'about',
      title: $localize`:@@sidenav-learn-more:Learn more`,
      description: $localize`:@@page-about-description:How to play Wanderways, how your privacy is respected, and how to take part.`
    });
  }

  eraseResults() {
    this.bestResults.erase();
    this.consistency.erase();
    this.areErased = true;
  }
}
