import { Component, ElementRef, EventEmitter, Input, OnChanges, Output, SimpleChanges, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { ExportedTerritory } from '@wanderways/geo-data';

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
  /** In game, territories that are not found yet are shown as blank rows. */
  @Input() inGame = false;
  @Input() found: readonly string[] = [];
  @Input() selected: ExportedTerritory | undefined = undefined;
  @Output() selectedChange = new EventEmitter<ExportedTerritory>();

  ngOnChanges({ selected }: SimpleChanges) {
    if (selected && this.selected) this.scrollToRow(this.selected);
  }

  isRowDisplayable({ id }: ExportedTerritory): boolean {
    return !this.inGame || this.found.includes(id);
  }

  private scrollToRow({ id }: ExportedTerritory) {
    const row = document.getElementById('data-list-row-' + id);
    const header = this.dataContainer?.nativeElement.querySelector<HTMLElement>('.table-header');
    // The header stays at the top, over the rows.
    if (row && header) this.dataContainer?.nativeElement.scrollTo(0, row.offsetTop - header.offsetHeight);
  }
}
