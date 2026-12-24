import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ExportedTerritory } from '@wanderways/geo-data';

import { flagUrl } from 'src/app/shared/utils/flag-url';

/** One line about a territory, above the answer field: its flag, the answer, and what goes with it. */
@Component({
  selector: 'app-found-territory',
  templateUrl: './found-territory.component.html',
  styleUrls: ['./found-territory.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class FoundTerritoryComponent {
  @Input({ required: true }) set territory(territory: ExportedTerritory) {
    this.flag = flagUrl(territory.id);
    this.answer = territory.answers[0];
    this.other = [territory.name, territory.capital].find(text => text && text !== this.answer);
  }

  @Output() closed = new EventEmitter<void>();

  /** Undefined when the territory has no flag. */
  flag?: string;
  answer = '';
  /** The main city on a map of names, the territory on a map of capitals. */
  other?: string;
}
