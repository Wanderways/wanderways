import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { ExportedMapGroup, MapSummary } from '@wanderways/geo-data';
import { of } from 'rxjs';

import { ComponentsModule } from 'src/app/shared/components/components.module';
import { MapGroupPageComponent } from './map-group-page.component';
import { provideHttpClient, withXhr } from '@angular/common/http';

const summary = (id: string, slug: string, name: string, source: string): MapSummary => ({
  id, slug, name, group: 'JAPAN', answer: 'name', outline: 'japan', description: '', tags: [], territoryCount: 47,
  sources: [{ label: source, url: `https://example.com/${slug}` }]
});

const japan: ExportedMapGroup = {
  id: 'JAPAN', kind: 'country', slug: 'japan', slugs: { en: 'japan' }, name: 'Japan', description: 'The 47 prefectures of Japan.', flag: 'JP',
  maps: [
    summary('JAPAN_PREFECTURES', 'japan-prefectures', 'Prefectures', 'Statistics Bureau'),
    summary('JAPAN_PREFECTURES_CAPITAL', 'japan-prefecture-capitals', 'Capitals', 'Wikipedia')
  ]
};

describe('MapGroupPageComponent', () => {
  let fixture: ComponentFixture<MapGroupPageComponent>;
  let page: HTMLElement;

  afterEach(() => localStorage.clear());

  beforeEach(() => {
    localStorage.setItem('wanderways.best-results', '{"JAPAN_PREFECTURES_CAPITAL":{"found":31,"total":47,"seconds":282}}');
    TestBed.configureTestingModule({
      declarations: [MapGroupPageComponent],
      imports: [ComponentsModule, RouterTestingModule],
      providers: [
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug: 'japan' })) } },
        provideHttpClient(withXhr()),
        provideHttpClientTesting()
      ]
    });
    fixture = TestBed.createComponent(MapGroupPageComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    TestBed.inject(HttpTestingController).expectOne('/assets/geo-data/en/map-groups.json').flush([japan]);
    fixture.detectChanges();
  });

  const text = (selector: string) => page.querySelector(selector)?.textContent?.trim();
  const pressed = () => Array.from(page.querySelectorAll('.maps button'))
    .filter(button => button.getAttribute('aria-pressed') === 'true')
    .map(button => button.textContent?.trim());

  it('should present the group and its first map', () => {
    expect(text('h1')).toBe('Japan');
    expect(page.querySelector('.flag')?.getAttribute('src')).toBe('/assets/flags/jp.svg');
    expect(pressed()).toEqual(['Prefectures']);
    expect(page.querySelector('.game-mode')?.getAttribute('href')).toBe('/maps/japan-prefectures');
    expect(text('.explore p')).toBe('The 47 prefectures of Japan.');
    expect(text('.sources a')).toBe('Statistics Bureau');
  });

  it('should show the best result of the player on the chosen map only', () => {
    expect(page.querySelector('.best-result')).toBeNull();
    page.querySelectorAll<HTMLButtonElement>('.maps button')[1].click();
    fixture.detectChanges();
    expect(text('.best-result')).toBe('Your best result: 31 / 47 · 04:42');
  });

  it('should start a game on the chosen map, and show where its territories come from', () => {
    page.querySelectorAll<HTMLButtonElement>('.maps button')[1].click();
    fixture.detectChanges();
    expect(pressed()).toEqual(['Capitals']);
    expect(page.querySelector('.game-mode')?.getAttribute('href')).toBe('/maps/japan-prefecture-capitals');
    expect(text('.sources a')).toBe('Wikipedia');
  });
});
