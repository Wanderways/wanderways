import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ExportedMap, ExportedMapGroup, ExportedTerritory, MapSummary } from '@wanderways/geo-data';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { distinctUntilChanged, map, shareReplay, switchMap, tap } from 'rxjs/operators';

import { mapLink } from 'src/app/shared/addresses/addresses';
import { HeaderDisplayService } from 'src/app/shared/services/header-display.service';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { groupFlagUrl } from 'src/app/shared/utils/flag-url';

/** The maps about the same place, such as France: choose one, explore it, and start a game. */
@Component({
  selector: 'app-map-group-page',
  templateUrl: './map-group-page.component.html',
  styleUrls: ['./map-group-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MapGroupPageComponent implements OnInit, OnDestroy {

  readonly group$: Observable<ExportedMapGroup | undefined> = this.route.paramMap.pipe(
    switchMap(params => this.mapCatalogService.getGroup$(params.get('slug') ?? '')),
    tap(group => group && this.pageMeta.describe({ section: 'maps', title: group.name, description: group.description, slugs: group.slugs, mapId: group.maps[0]?.id })),
    shareReplay(1)
  );

  /** The slug of the map chosen by the player, if any: otherwise, the first map of the group. */
  readonly chosenSlug$ = new BehaviorSubject<string | undefined>(undefined);

  readonly chosenMap$: Observable<MapSummary | undefined> = combineLatest([this.group$, this.chosenSlug$]).pipe(
    map(([group, slug]) => group?.maps.find(summary => summary.slug === slug) ?? group?.maps[0]),
    distinctUntilChanged(),
    tap(() => this.selected = undefined),
    shareReplay(1)
  );

  /** The territories of the chosen map, to explore. */
  readonly loadedMap$: Observable<ExportedMap> = this.chosenMap$.pipe(
    switchMap(summary => summary ? this.mapCatalogService.getMap$(summary.slug) : [])
  );

  selected: ExportedTerritory | undefined = undefined;

  constructor(
    private mapCatalogService: MapCatalogService,
    private headerDisplayService: HeaderDisplayService,
    private route: ActivatedRoute,
    private pageMeta: PageMetaService) { }

  ngOnInit(): void {
    setTimeout(() => this.headerDisplayService.setPosition("fixed"));
  }

  ngOnDestroy(): void {
    this.headerDisplayService.setPosition("sticky");
  }

  flagOf(group: ExportedMapGroup): string {
    return groupFlagUrl(group.flag);
  }

  linkTo(summary: MapSummary): string[] {
    return mapLink(summary.slug);
  }
}
