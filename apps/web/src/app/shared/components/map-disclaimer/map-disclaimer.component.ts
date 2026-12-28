import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Says that the maps take no position on borders, with links to the authorities they follow. */
@Component({
  selector: 'app-map-disclaimer',
  templateUrl: './map-disclaimer.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: 'a { color: inherit; } span { margin-right: 0.25em; }',
  standalone: false
})
export class MapDisclaimerComponent {
  readonly links = [
    { name: $localize`:@@disclaimer-m49:UN classification (M49)`, url: 'https://unstats.un.org/unsd/methodology/m49/' },
    { name: $localize`:@@disclaimer-territories:Non-Self-Governing Territories`, url: 'https://www.un.org/dppa/decolonization/en/nsgt' },
    { name: $localize`:@@disclaimer-maps:UN maps`, url: 'https://www.un.org/geospatial/mapsgeo' }
  ];
}
