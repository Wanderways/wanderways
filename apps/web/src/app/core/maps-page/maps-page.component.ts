import { Component } from '@angular/core';
import { MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';

import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';

@Component({
  selector: 'app-maps-page',
  templateUrl: './maps-page.component.html',
  styleUrls: ['./maps-page.component.scss']
})
export class MapsPageComponent {
  maps$: Observable<MapSummary[]> = this.mapCatalogService.getMaps$();

  constructor(private mapCatalogService: MapCatalogService) { }
}
