import { afterNextRender, Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, inject, Injector, ChangeDetectionStrategy } from '@angular/core';
import { ExportedSector, ExportedTerritory } from '@wanderways/geo-data';

import { inSectors, SectorTerritories } from 'src/app/shared/utils/in-sectors';

interface Part extends SectorTerritories {
  foundCount: number;
}

@Component({
  selector: 'app-data-list[territories]',
  templateUrl: './data-list.component.html',
  styleUrls: ['./data-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class DataListComponent implements OnChanges {
  @ViewChild('dataContainer') dataContainer?: ElementRef<HTMLElement>;
  @Input() territories: readonly ExportedTerritory[] = [];
  /** Those of a large map: a line each, only one being open. */
  @Input() sectors?: readonly ExportedSector[];
  /** In game, territories that are not found yet are shown as blank rows. */
  @Input() inGame = false;
  @Input() found: readonly string[] = [];
  @Input() selected: ExportedTerritory | undefined = undefined;
  @Output() selectedChange = new EventEmitter<ExportedTerritory>();

  parts: Part[] = [];
  private openSector?: string;
  private readonly injector = inject(Injector);

  ngOnChanges({ territories, sectors, found, selected }: SimpleChanges) {
    if (territories || sectors || found) {
      const ids = new Set(this.found);
      this.parts = inSectors(this.territories, this.sectors)
        .map(part => ({ ...part, foundCount: part.territories.filter(({ id }) => ids.has(id)).length }));
    }
    // A new game.
    if (found && this.found.length === 0) this.openSector = undefined;
    if (selected && this.selected) this.show(this.selected);
  }

  /** Opens the sector of a territory and scrolls to it, even if it was already selected. */
  show({ id }: ExportedTerritory) {
    this.openSector = this.sectors?.find(sector => sector.territories.includes(id))?.id;
    // Once the rows of the sector that closes are gone: they would be counted in the position.
    afterNextRender({ read: () => this.scrollToRow(id) }, { injector: this.injector });
  }

  isOpen({ sector }: Part): boolean {
    return !sector || sector.id === this.openSector;
  }

  /** The line stays where it was clicked, even when a long sector closes above it. */
  toggle(part: Part, line: HTMLElement) {
    this.openSector = this.isOpen(part) ? undefined : part.sector?.id;
    const container = this.dataContainer?.nativeElement;
    if (!container) return;
    const place = Math.max(0, line.offsetTop - container.scrollTop);
    afterNextRender({ read: () => container.scrollTo({ top: line.offsetTop - place, behavior: 'instant' }) }, { injector: this.injector });
  }

  isRowDisplayable({ id }: ExportedTerritory): boolean {
    return !this.inGame || this.found.includes(id);
  }

  private scrollToRow(id: string) {
    const row = document.getElementById('data-list-row-' + id);
    const container = this.dataContainer?.nativeElement;
    if (!row || !container) return;
    // The line of its sector stays in sight if there is room for both.
    const sectorRow = row.parentElement?.querySelector<HTMLElement>('.sector-row');
    const lowest = row.offsetTop + row.offsetHeight - container.clientHeight;
    container.scrollTo(0, sectorRow ? Math.max(sectorRow.offsetTop, lowest) : row.offsetTop);
  }
}
