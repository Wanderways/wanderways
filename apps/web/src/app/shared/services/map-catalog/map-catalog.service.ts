import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, LOCALE_ID } from '@angular/core';
import { ExportedMap, ExportedMapGroup, MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';

/** Gives access to the maps exported by geo-data, in the language of the site. */
@Injectable({ providedIn: 'root' })
export class MapCatalogService {
  private readonly path = `/assets/geo-data/${this.locale.split('-')[0]}`;
  /** Read by the router on every visit to a map: loaded once. */
  private readonly groups$ = this.http.get<ExportedMapGroup[]>(`${this.path}/map-groups.json`).pipe(shareReplay(1));

  constructor(private http: HttpClient, @Inject(LOCALE_ID) private locale: string) { }

  getMaps$(): Observable<MapSummary[]> {
    return this.http.get<MapSummary[]>(`${this.path}/maps.json`);
  }

  getMap$(slug: string): Observable<ExportedMap> {
    return this.http.get<ExportedMap>(`${this.path}/maps/${encodeURIComponent(slug)}.json`);
  }

  getGroups$(): Observable<ExportedMapGroup[]> {
    return this.groups$;
  }

  /** The group at this address, if it is one: groups and maps share the same section. */
  getGroup$(slug: string): Observable<ExportedMapGroup | undefined> {
    return this.groups$.pipe(map(groups => groups.find(group => group.slug === slug)));
  }

  /** The group a map belongs to. */
  groupOf$({ group }: MapSummary): Observable<ExportedMapGroup | undefined> {
    return this.groups$.pipe(map(groups => groups.find(({ id }) => id === group)));
  }
}
