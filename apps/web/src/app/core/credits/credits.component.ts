import { HttpClient } from '@angular/common/http';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';

import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { UPCOMING_PLACES } from 'src/app/shared/utils/upcoming-places';
import { CAPITALS, CODE, COUNTRY_FLAGS, FlagCredit, FONTS, OUTLINES, PICTURES } from './credits';

@Component({
  selector: 'app-credits',
  templateUrl: './credits.component.html',
  styleUrls: ['./credits.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class CreditsComponent {
  readonly pictures = PICTURES;
  readonly outlines = OUTLINES;
  readonly capitals = CAPITALS;
  readonly countryFlags = COUNTRY_FLAGS;
  readonly fonts = FONTS;
  readonly code = CODE;

  readonly flags$: Observable<FlagCredit[]> = this.http.get<FlagCredit[]>('/assets/flags/credits.json');

  private readonly maps$ = this.mapCatalogService.getMaps$().pipe(shareReplay(1));
  /** Maps that play on the same territories share their sources: only the first one is listed. */
  readonly listedMaps$ = this.maps$.pipe(map(maps => maps.filter(({ answer }) => answer === 'name')));
  readonly mapNames$ = this.maps$.pipe(map(maps => namesById([...maps, ...UPCOMING_PLACES])));

  constructor(private http: HttpClient, private mapCatalogService: MapCatalogService, pageMeta: PageMetaService) {
    pageMeta.describe({
      section: 'credits',
      title: $localize`:@@credits-title:Sources and credits`,
      description: $localize`:@@page-credits-description:Where the lists of territories, map outlines, pictures, flags, code and fonts of Wanderways come from.`
    });
  }
}

function namesById(maps: readonly Pick<MapSummary, 'id' | 'name'>[]): Record<string, string> {
  return Object.fromEntries(maps.map(({ id, name }) => [id, name]));
}
