import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, LOCALE_ID } from '@angular/core';
import { ExportedMap, MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';

/** Gives access to the maps exported by geo-data, in the language of the site. */
@Injectable({ providedIn: 'root' })
export class MapCatalogService {
  private readonly path = `./assets/geo-data/${this.locale.split('-')[0]}`;

  constructor(private http: HttpClient, @Inject(LOCALE_ID) private locale: string) { }

  getMaps$(): Observable<MapSummary[]> {
    return this.http.get<MapSummary[]>(`${this.path}/maps.json`);
  }

  getMap$(slug: string): Observable<ExportedMap> {
    return this.http.get<ExportedMap>(`${this.path}/maps/${encodeURIComponent(slug)}.json`);
  }
}
