import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { ExportedTerritory } from '@wanderways/geo-data';

import { flagRatio, territoryFlagUrl } from 'src/app/shared/utils/flag-url';

/** One line about a territory, over the bottom of a map: its flag, the answer, and what goes with it. */
@Component({
  selector: 'app-territory-line',
  templateUrl: './territory-line.component.html',
  styleUrls: ['./territory-line.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class TerritoryLineComponent {
  @Input({ required: true }) set territory(territory: ExportedTerritory) {
    this.flag = territoryFlagUrl(territory);
    this.flagRatio = flagRatio(territory.id);
    this.answer = territory.answers[0];
    this.other = [territory.name, territory.capital].find(text => text && text !== this.answer);
  }

  @Output() closed = new EventEmitter<void>();

  /** Undefined when the territory has no flag, or when it cannot be loaded. */
  flag?: string;
  /** Keeps the place of the flag before it arrives. */
  flagRatio = 1;
  answer = '';
  /** The main city on a map of names, the territory on a map of capitals. */
  other?: string;
}
