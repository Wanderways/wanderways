import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
// The world in 128 pixels, written in the page itself. Both pictures are a single grey, whose transparency has few levels to be light.
import TINY_WORLD from './tiny-world.webp' with { loader: 'dataurl' };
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
  readonly tinyWorld = `url(${TINY_WORLD})`;
  /** The real picture lets the tiny one show through the seas: it is removed then, or when the site starts if the picture came first. */
  isWorldLoaded = false;

  selection$: Observable<MapSummary[]> = this.mapCatalogService.getMaps$().pipe(
    map(maps => weeklySelection(maps.filter(({ photosFrom }) => !photosFrom), SELECTION_SIZE, Date.now()))
  );

  constructor(private mapCatalogService: MapCatalogService, pageMeta: PageMetaService) {
    pageMeta.describe({
      section: 'home',
      title: $localize`:@@home-catch-phrase:To learn maps the fun way`,
      description: $localize`:@@page-home-description:Free and open source game to learn maps: type the names of countries, departments or prefectures from memory, and watch them colour in on the map.`
    });
  }
}
