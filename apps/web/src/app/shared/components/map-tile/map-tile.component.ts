import { Component, HostBinding, Input, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MapSummary } from '@wanderways/geo-data';
import { mapLink } from '../../addresses/addresses';
import { mapFlagUrl } from '../../utils/flag-url';
import { readableLightness } from '../../utils/readable-color';
import { TINY_TILE_PHOTOS } from './tiny-tile-photos';

@Component({
  imports: [
        RouterModule
  ],
  selector: 'article[app-map-tile][map]',
  templateUrl: './map-tile.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./map-tile.component.scss']
})
export class MapTileComponent {
  @Input() map?: MapSummary;
  @HostBinding("style.backgroundColor") get backgroundColor(): string {
    // White texts are written on it.
    return `hsl(${this.currentHue}, 75%, ${readableLightness(this.currentHue, 75, 50)}%)`;
  }

  get link(): string[] {
    return mapLink(this.map?.slug ?? '');
  }

  get flagUrl(): string {
    return mapFlagUrl(this.map?.id ?? '');
  }

  /** Shown until the real photo covers it. */
  get tinyPhoto(): string | null {
    const photo = TINY_TILE_PHOTOS[this.map?.id ?? ''];
    return photo ? `url(${photo})` : null;
  }

  get currentHue(): number {
    if (!this.map?.id) return 0;
    const ascii_sum = [...this.map.id].map(e => e.charCodeAt(0)).reduce((sum, value) => sum + value, 0);
    return ascii_sum ^ ascii_sum % 360; // trying to make it somewhat determinist but avoid same color
  }
}
