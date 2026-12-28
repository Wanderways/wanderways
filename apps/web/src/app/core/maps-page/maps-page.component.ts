import { Component, ChangeDetectionStrategy } from '@angular/core';
import { ExportedMapGroup } from '@wanderways/geo-data';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

import { mapLink } from 'src/app/shared/addresses/addresses';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { UPCOMING_PLACES, UpcomingPlace } from 'src/app/shared/utils/upcoming-places';
import { TINY_PHOTOS } from './tiny-photos/tiny-photos';

interface MapsSection {
  title: string;
  text: string;
  groups: ExportedMapGroup[];
  /** Places announced, but without a page yet. */
  upcoming: readonly UpcomingPlace[];
}

/** The places to learn, each leading to its maps. */
@Component({
  selector: 'app-maps-page',
  templateUrl: './maps-page.component.html',
  styleUrls: ['./maps-page.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class MapsPageComponent {
  readonly sections$: Observable<MapsSection[]> = this.mapCatalogService.getGroups$().pipe(
    map(groups => [
      {
        title: $localize`:@@maps-world:World and continents`,
        text: $localize`:@@maps-world-text:Learn the countries and their capitals`,
        groups: groups.filter(({ kind }) => kind !== 'country'),
        upcoming: UPCOMING_PLACES
      },
      {
        title: $localize`:@@maps-countries:Countries`,
        text: $localize`:@@maps-countries-text:Learn what each country is made of, such as its departments or prefectures`,
        groups: groups.filter(({ kind }) => kind === 'country'),
        upcoming: []
      }
    ])
  );

  constructor(private mapCatalogService: MapCatalogService, pageMeta: PageMetaService) {
    pageMeta.describe({
      section: 'maps',
      title: $localize`:@@sidenav-maps:Maps`,
      description: $localize`:@@page-maps-description:Every map of Wanderways: countries of the world, French departments, Japanese prefectures, and their capitals.`
    });
  }

  /** Groups and maps share the same section of the site. */
  linkTo(group: ExportedMapGroup): string[] {
    return mapLink(group.slug);
  }

  /** Shown until the real photo covers it. */
  tinyPhotoOf({ id }: { id: string }): string | null {
    const photo = TINY_PHOTOS[id];
    return photo ? `url(${photo})` : null;
  }
}
