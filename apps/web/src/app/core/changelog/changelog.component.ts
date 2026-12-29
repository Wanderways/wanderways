import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component } from '@angular/core';

import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { releaseNotesUrl } from 'src/app/shared/utils/site-version';
import { CHANGELOG } from './changelog';

/** The versions of 2023 have a tag, but no notes. */
const WITHOUT_NOTES = ['0.2.5'];

/** Loaded only when it is opened: its texts grow with each version. */
@Component({
  selector: 'app-changelog',
  templateUrl: './changelog.component.html',
  styleUrls: ['./changelog.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DatePipe]
})
export class ChangelogComponent {
  readonly entries = CHANGELOG.map(entry => ({ ...entry, notes: WITHOUT_NOTES.includes(entry.version) ? undefined : releaseNotesUrl(entry.version) }));

  constructor(pageMeta: PageMetaService) {
    pageMeta.describe({
      section: 'changelog',
      title: $localize`:@@changelog-title:Changelog`,
      description: $localize`:@@page-changelog-description:What changes in Wanderways, version by version: new maps, improvements to the game and technical choices.`
    });
  }
}
