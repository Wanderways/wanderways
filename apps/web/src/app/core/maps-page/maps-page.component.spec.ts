import { provideHttpClient, withXhr } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ExportedMapGroup } from '@wanderways/geo-data';

import { MapsPageComponent } from './maps-page.component';

const place = (id: string): ExportedMapGroup => ({ id, kind: 'country', slug: id.toLowerCase(), slugs: {}, name: id, description: '', flag: 'JP', maps: [] });

describe('MapsPageComponent', () => {
  it('puts its tiny photo under the photo of a place, and nothing under a place without one', () => {
    TestBed.configureTestingModule({
      declarations: [MapsPageComponent],
      imports: [RouterTestingModule],
      providers: [provideHttpClient(withXhr()), provideHttpClientTesting()]
    });
    const fixture = TestBed.createComponent(MapsPageComponent);
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/assets/geo-data/en/map-groups.json').flush([place('JAPAN'), place('ATLANTIS')]);
    fixture.detectChanges();

    const photos = [...(fixture.nativeElement as HTMLElement).querySelectorAll('img')];
    expect(photos.map(photo => photo.getAttribute('src'))).toEqual(['/assets/map-groups/JAPAN.webp', '/assets/map-groups/ATLANTIS.webp']);
    expect(photos[0].style.backgroundImage).toMatch(/^url\("data:image\/webp;base64,/);
    expect(photos[1].style.backgroundImage).toBe('');
  });
});
