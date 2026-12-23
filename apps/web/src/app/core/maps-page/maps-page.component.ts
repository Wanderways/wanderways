import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ExportedMapGroup, MapSummary } from '@wanderways/geo-data';
import { Observable } from 'rxjs';

import { mapLink } from 'src/app/shared/addresses/addresses';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { groupFlagUrl } from 'src/app/shared/utils/flag-url';

@Component({
  selector: 'app-maps-page',
  templateUrl: './maps-page.component.html',
  styleUrls: ['./maps-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MapsPageComponent {
  groups$: Observable<ExportedMapGroup[]> = this.mapCatalogService.getGroups$();
  maps$: Observable<MapSummary[]> = this.mapCatalogService.getMaps$();

  constructor(private mapCatalogService: MapCatalogService) { }

  /** Groups and maps share the same section of the site. */
  linkTo(group: ExportedMapGroup): string[] {
    return mapLink(group.slug);
  }

  flagOf(group: ExportedMapGroup): string {
    return groupFlagUrl(group.flag);
  }
}
