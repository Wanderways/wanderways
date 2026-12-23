import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { weeklySelection } from './weekly-selection';

const SELECTION_SIZE = 4;

@Component({
  selector: 'app-home',
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class HomeComponent {
  selection$: Observable<MapSummary[]> = this.mapCatalogService.getMaps$().pipe(
    map(maps => weeklySelection(maps, SELECTION_SIZE, Date.now()))
  );

  constructor(private mapCatalogService: MapCatalogService) { }
}
