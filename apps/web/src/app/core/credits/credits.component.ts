import { HttpClient } from '@angular/common/http';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import { MapSummary } from '@wanderways/geo-data';
import { combineLatest, Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { lightFlagUrl } from 'src/app/shared/utils/flag-url';
import { UPCOMING_PLACES } from 'src/app/shared/utils/upcoming-places';
import { CAPITALS, CODE, COUNTRY_FLAGS, FlagCredit, FONTS, OUTLINES, PICTURES } from './credits';

interface CreditLists {
  maps: MapSummary[];
  mapNames: Record<string, string>;
  flags: FlagCredit[];
}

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
  readonly lightFlagUrl = lightFlagUrl;

  /**
   * All at once: each list would push the rest of the page down when it comes.
   * If a file cannot be loaded, the other credits are still shown.
   */
  readonly lists$: Observable<CreditLists> = combineLatest([
    this.mapCatalogService.getMaps$().pipe(catchError(() => of<MapSummary[]>([]))),
    this.http.get<FlagCredit[]>('/assets/flags/credits.json').pipe(catchError(() => of<FlagCredit[]>([])))
  ]).pipe(map(([maps, flags]) => ({
    // Maps that play on the same territories share their sources: only the first one is listed.
    maps: maps.filter(({ answer }) => answer === 'name'),
    mapNames: namesById([...maps, ...UPCOMING_PLACES]),
    flags
  })));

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
