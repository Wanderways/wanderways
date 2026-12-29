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
    expect(page.querySelector<HTMLElement>('.flag')?.style.backgroundImage).toContain('/assets/flags/light/jp.webp');
    expect(pressed()).toEqual(['Prefectures']);
    expect(page.querySelector('.game-mode')?.getAttribute('href')).toBe('/maps/japan-prefectures');
    expect(text('.about p')).toBe('The 47 prefectures of Japan.');
    expect(text('.sources a')).toBe('Statistics Bureau');
  });

  it('should show the best result of the player on the chosen map only, and keep its line on the others', () => {
    expect(text('.best-result')).toBe('Your best result: –');
    page.querySelectorAll<HTMLButtonElement>('.maps button')[1].click();
    fixture.detectChanges();
    expect(text('.best-result')).toBe('Your best result: 31 / 47 · 04:42');
  });

  it('should not mention a best result where the player has none', () => {
    localStorage.clear();
    const fresh = TestBed.createComponent(MapGroupPageComponent);
    fresh.detectChanges();
    expect(fresh.nativeElement.querySelector('.game-mode')).not.toBeNull();
    expect(fresh.nativeElement.querySelector('.best-result')).toBeNull();
  });

  it('should start a game on the chosen map, and show where its territories come from', () => {
    page.querySelectorAll<HTMLButtonElement>('.maps button')[1].click();
    fixture.detectChanges();
    expect(pressed()).toEqual(['Capitals']);
    expect(page.querySelector('.game-mode')?.getAttribute('href')).toBe('/maps/japan-prefecture-capitals');
    expect(text('.sources a')).toBe('Wikipedia');
  });

  it('should offer its two maps by their names when it has a single list', () => {
    expect(Array.from(page.querySelectorAll('.maps')).map(choice => choice.getAttribute('aria-label'))).toEqual(['Selected map']);
    expect(Array.from(page.querySelectorAll('.maps button')).map(button => button.textContent)).toEqual(['Prefectures', 'Capitals']);
  });

  it('should offer the list, then countries or capitals, when it has several', () => {
    const listed = (map: MapSummary, list: string, answer: 'name' | 'capital'): MapSummary => ({ ...map, answer, list: { id: list, name: `List ${list}` } });
    const maps = [
      listed(summary('A', 'a', 'A', ''), 'A', 'name'), listed(summary('B', 'b', 'B', ''), 'B', 'name'),
      listed(summary('A_CAPITAL', 'a-capitals', 'A - Capitals', ''), 'A', 'capital')
    ];
    const names = (chosen: MapSummary) => [fixture.componentInstance.listsOf({ ...japan, maps }, chosen), fixture.componentInstance.answersOf({ ...japan, maps }, chosen)]
      .map(choices => choices.map(({ name, map, isChosen }) => `${name}: ${map.id}${isChosen ? ', chosen' : ''}`));
    expect(names(maps[0])).toEqual([['List A: A, chosen', 'List B: B'], ['Countries: A, chosen', 'Capitals: A_CAPITAL']]);
    // List B has no map of its capitals: its countries instead
    expect(names(maps[2])).toEqual([['List A: A_CAPITAL, chosen', 'List B: B'], ['Countries: A', 'Capitals: A_CAPITAL, chosen']]);
    expect(names(maps[1])[1]).toEqual(['Countries: B, chosen']);
  });
});
