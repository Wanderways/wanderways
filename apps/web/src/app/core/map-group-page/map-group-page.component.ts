import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ExportedMapGroup, ExportedTerritory, MapSummary } from '@wanderways/geo-data';
import { BehaviorSubject, combineLatest, Observable, of } from 'rxjs';
import { catchError, distinctUntilChanged, map, scan, shareReplay, startWith, switchMap, tap } from 'rxjs/operators';

import { TerritoriesState } from 'src/app/shared/components/map-generic/map-generic.component';
import { mapLink } from 'src/app/shared/addresses/addresses';
import { BestResultsService } from 'src/app/shared/services/best-results/best-results.service';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { groupFlagUrl, lightGroupFlagUrl } from 'src/app/shared/utils/flag-url';
import { photosOf } from 'src/app/shared/utils/photos';
import { resultText } from 'src/app/shared/utils/result-text';
import { inBrowser } from 'src/app/shared/utils/window-width';

interface LoadedTerritories {
  territories: readonly ExportedTerritory[];
  state: TerritoriesState;
}

/** One button, and the map it leads to. */
interface Choice {
  name: string;
  map: MapSummary;
  isChosen: boolean;
}

/** The maps about the same place, such as France: choose one, explore it, and start a game. */
@Component({
  selector: 'app-map-group-page',
  templateUrl: './map-group-page.component.html',
  styleUrls: ['./map-group-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MapGroupPageComponent {

  readonly group$: Observable<ExportedMapGroup | undefined> = this.route.paramMap.pipe(
    switchMap(params => this.mapCatalogService.getGroup$(params.get('slug') ?? '')),
    tap(group => group && this.pageMeta.describe({ section: 'maps', title: group.name, description: group.description, slugs: group.slugs, mapId: group.maps[0]?.id })),
    shareReplay(1)
  );

  readonly photosOf = photosOf;

  /** The slug of the map chosen by the player, if any: otherwise, the first map of the group. */
  readonly chosenSlug$ = new BehaviorSubject<string | undefined>(undefined);

  readonly chosenMap$: Observable<MapSummary | undefined> = combineLatest([this.group$, this.chosenSlug$]).pipe(
    map(([group, slug]) => group?.maps.find(summary => summary.slug === slug) ?? group?.maps[0]),
    distinctUntilChanged(),
    tap(() => this.selected = undefined),
    shareReplay(1)
  );

  /** The lists of a group that has several, such as the UN and the European Union: its maps are too many for a single choice. */
  listsOf(group: ExportedMapGroup, chosen: MapSummary): Choice[] {
    const lists = new Map(group.maps.flatMap(({ list }) => list ? [[list.id, list.name]] : []));
    if (lists.size < 2) return [];
    return [...lists].map(([id, name]) => {
      const maps = group.maps.filter(({ list }) => list?.id === id);
      // Countries stay countries, and capitals stay capitals.
      return { name, map: maps.find(({ answer }) => answer === chosen.answer) ?? maps[0], isChosen: chosen.list?.id === id };
    });
  }

  /** Countries or capitals, on the chosen list. */
  answersOf(group: ExportedMapGroup, chosen: MapSummary): Choice[] {
    return group.maps.filter(({ list }) => list?.id === chosen.list?.id).map(summary => ({
      name: summary.answer === 'capital' ? $localize`:@@capitals:Capitals` : $localize`:@@countries:Countries`,
      map: summary,
      isChosen: summary.id === chosen.id
    }));
  }

  /** Asks for the territories again, when the map could not be loaded. */
  readonly reload$ = new BehaviorSubject<void>(undefined);

  /** The territories of the chosen map, to explore. */
  readonly loaded$: Observable<LoadedTerritories> = this.chosenMap$.pipe(
    switchMap(summary => this.reload$.pipe(map(() => summary))),
    switchMap(summary => summary ? this.mapCatalogService.getMap$(summary.slug).pipe(
      map(({ territories }): LoadedTerritories => ({ territories, state: 'ready' })),
      catchError((error: unknown) => {
        // A page must not be generated without its territories. In a browser, they can be asked for again.
        if (!inBrowser()) throw error;
        return of<LoadedTerritories>({ territories: [], state: 'failed' });
      }),
      startWith<LoadedTerritories>({ territories: [], state: 'loading' })
    ) : []),
    // Those of the former map stay until the others come: the map does not flash.
    scan((former, loaded) => loaded.state === 'loading' ? { ...former, state: loaded.state } : loaded)
  );

  /**
   * The best result of the player on the chosen map. A dash when only the others have one:
   * the line stays, and the map under it does not jump from one choice to the next.
   */
  readonly bestResult$: Observable<string | undefined> = combineLatest([this.group$, this.chosenMap$]).pipe(map(([group, chosen]) => {
    const bestOf = ({ id, territoryCount }: MapSummary) => this.bestResults.of(id, territoryCount);
    const best = chosen && bestOf(chosen);
    if (best) return resultText(best);
    return group?.maps.some(bestOf) ? '–' : undefined;
  }));

  selected: ExportedTerritory | undefined = undefined;

  constructor(
    private mapCatalogService: MapCatalogService,
    private route: ActivatedRoute,
    private pageMeta: PageMetaService,
    private bestResults: BestResultsService) { }

  flagOf(group: ExportedMapGroup): string {
    return groupFlagUrl(group.flag);
  }

  lightFlagOf(group: ExportedMapGroup): string {
    return `url(${lightGroupFlagUrl(group.flag)})`;
  }

  linkTo(summary: MapSummary): string[] {
    return mapLink(summary.slug);
  }
}
