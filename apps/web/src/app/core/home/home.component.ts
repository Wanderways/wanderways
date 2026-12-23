import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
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

  constructor(private mapCatalogService: MapCatalogService, pageMeta: PageMetaService) {
    pageMeta.describe({
      section: 'home',
      title: $localize`:@@home-catch-phrase:To learn maps the fun way`,
      description: $localize`:@@page-home-description:Free and open source game to learn maps: type the names of countries, departments or prefectures from memory, and watch them colour in on the map.`
    });
  }
}
