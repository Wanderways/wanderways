import { Component, HostBinding, Input } from '@angular/core';
import { ImgLoaderComponent } from '../img-loader/img-loader.component';
import { RouterModule } from '@angular/router';
import { MapSummary } from '@wanderways/geo-data';

@Component({
  standalone: true,
  imports: [
    ImgLoaderComponent,
    RouterModule
  ],
  selector: 'article[app-map-tile][map]',
  templateUrl: './map-tile.component.html',
  styleUrls: ['./map-tile.component.scss']
})
export class MapTileComponent {
  @Input() map?: MapSummary;
  @HostBinding("style.backgroundColor") get backgroundColor(): string {
    return `hsl(${this.currentHue}, 75%, 50%)`;
  }

  get currentHue(): number {
    if (!this.map?.id) return 0;
    const ascii_sum = [...this.map.id].map(e => e.charCodeAt(0)).reduce((sum, value) => sum += value);
    return ascii_sum ^ ascii_sum % 360; // trying to make it somewhat determinist but avoid same color
  }
}
