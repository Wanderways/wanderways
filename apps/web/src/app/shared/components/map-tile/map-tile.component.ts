import { Component, HostBinding, Input, ChangeDetectionStrategy } from '@angular/core';
import { ImgLoaderComponent } from '../img-loader/img-loader.component';
import { RouterModule } from '@angular/router';
import { MapSummary } from '@wanderways/geo-data';
import { mapLink } from '../../addresses/addresses';
import { mapFlagUrl } from '../../utils/flag-url';

@Component({
  imports: [
        ImgLoaderComponent,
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
    return `hsl(${this.currentHue}, 75%, 50%)`;
  }

  get link(): string[] {
    return mapLink(this.map?.slug ?? '');
  }

  get flagUrl(): string {
    return mapFlagUrl(this.map?.id ?? '');
  }

  get currentHue(): number {
    if (!this.map?.id) return 0;
    const ascii_sum = [...this.map.id].map(e => e.charCodeAt(0)).reduce((sum, value) => sum + value, 0);
    return ascii_sum ^ ascii_sum % 360; // trying to make it somewhat determinist but avoid same color
  }
}
