import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatDialog as MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';

import { mapLink } from 'src/app/shared/addresses/addresses';
import { HeaderDisplayService } from 'src/app/shared/services/header-display.service';
import { ExportedMap, ExportedTerritory, MapSummary } from '@wanderways/geo-data';
import { MapGroup } from 'src/app/shared/interfaces/map-group.interface';
import { MapGroupService } from 'src/app/shared/services/map-group/map-group.service';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { Observable, of, Subject } from 'rxjs';
import { map, tap, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-sightseeing',
  templateUrl: './sightseeing.component.html',
  styleUrls: ['./sightseeing.component.scss']
})
export class SightseeingComponent implements OnInit, OnDestroy {

  mapGroup$: Observable<MapGroup | undefined> = of(undefined);
  maps$: Observable<MapSummary[]> = of([]);
  selectedSlug$ = new Subject<string>();
  selectedMap$: Observable<ExportedMap> = this.selectedSlug$.pipe(
    tap(() => this.areaSelected = undefined),
    switchMap(slug => this.mapCatalogService.getMap$(slug))
  );

  areaSelected: ExportedTerritory | undefined = undefined;



  constructor(public dialog: MatDialog,
    private mapGroupService: MapGroupService,
    private mapCatalogService: MapCatalogService,
    private headerDisplayService: HeaderDisplayService,
    private route: ActivatedRoute,
    private router: Router) { }

  ngOnInit(): void {
    setTimeout(() => this.headerDisplayService.setPosition("fixed"));
    this.mapGroup$ = this.route.queryParams.pipe(
      switchMap(queryParameter => this.mapGroupService.getEntryIfExists(queryParameter["map"]))
    );
    this.maps$ = this.mapGroup$.pipe(
      switchMap(group => this.mapCatalogService.getMaps$().pipe(
        map(maps => maps.filter(map => map.group === group?.mapGroupId.toUpperCase()))
      )),
      tap(([first]) => first && this.selectedSlug$.next(first.slug))
    );
  }

  ngOnDestroy(): void {
    this.headerDisplayService.setPosition("sticky");
  }

  onPlay({ slug }: MapSummary): void {
    this.router.navigate(mapLink(slug));
  }
}
