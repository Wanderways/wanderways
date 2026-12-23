import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { FilterLanguagePipe, LanguageSelectorComponent } from './language-selector.component';
import { provideHttpClient, withXhr } from '@angular/common/http';

describe('LanguageSelectorComponent', () => {
  let fixture: ComponentFixture<LanguageSelectorComponent>;
  const router = { url: '/' };

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [LanguageSelectorComponent],
      imports: [FilterLanguagePipe],
      providers: [{ provide: Router, useValue: router }, provideHttpClient(withXhr()), provideHttpClientTesting()]
    });
    fixture = TestBed.createComponent(LanguageSelectorComponent);
    fixture.detectChanges();
  });

  const open = (url: string) => {
    router.url = url;
    fixture.nativeElement.querySelector('button').click();
    fixture.detectChanges();
  };

  const groups = (list: object[]) =>
    TestBed.inject(HttpTestingController).expectOne('/assets/geo-data/en/map-groups.json').flush(list);

  const links = () => {
    fixture.detectChanges();
    const anchors: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a'));
    return anchors.map(anchor => anchor.getAttribute('href'));
  };

  it('should lead to the same page in the other languages', () => {
    open('/credits');
    expect(links()).toEqual(['/fr/credits', '/de/quellen', '/es/creditos', '/pt/creditos']);
  });

  it('should lead to the same map in the other languages', () => {
    open('/maps/loires');
    groups([]);
    TestBed.inject(HttpTestingController).expectOne('/assets/geo-data/en/maps/loires.json')
      .flush({ slugs: { en: 'loires', fr: 'les-loires', de: 'die-loires', es: 'los-loires', pt: 'os-loires' } });
    expect(links()).toEqual(['/fr/cartes/les-loires', '/de/karten/die-loires', '/es/mapas/los-loires', '/pt/mapas/os-loires']);
  });

  it('should lead to the list of maps when the map is unknown', () => {
    open('/maps/nowhere');
    groups([]);
    TestBed.inject(HttpTestingController).expectOne('/assets/geo-data/en/maps/nowhere.json')
      .flush('', { status: 404, statusText: 'Not Found' });
    expect(links()[0]).toBe('/fr/cartes');
  });

  it('should lead to the same group of maps in the other languages', () => {
    open('/maps/japan');
    groups([{ slug: 'japan', slugs: { en: 'japan', fr: 'japon', de: 'japan', es: 'japon', pt: 'japao' } }]);
    expect(links()).toEqual(['/fr/cartes/japon', '/de/karten/japan', '/es/mapas/japon', '/pt/mapas/japao']);
  });
});
