import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

import { MapSummary } from '@wanderways/geo-data';
import { MapCatalogService } from 'src/app/shared/services/map-catalog/map-catalog.service';
import { HomeComponent } from './home.component';

const maps = Array.from({ length: 12 }, (_, index) => ({ id: `MAP_${index}` } as MapSummary));

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;

  const text = (selector: string): string =>
    fixture.debugElement.query(By.css(selector)).nativeElement.textContent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      providers: [{ provide: MapCatalogService, useValue: { getMaps$: () => of(maps) } }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  it('should welcome the player', () => {
    expect(text('#welcome h1')).toMatch(/Welcome to\s+Wanderways/i);
    expect(text('#home-catch-phrase')).toMatch(/To learn maps the fun way/i);
  });

  it('should show a tiny world until the real one is there', () => {
    const world: HTMLElement = fixture.debugElement.query(By.css('#home-rotating-maps')).nativeElement;
    expect(world.style.getPropertyValue('--tiny-world')).toMatch(/^url\(/);
    expect(world.classList).toContain('waiting');
    world.querySelector('img')!.dispatchEvent(new Event('load'));
    fixture.detectChanges();
    expect(world.style.getPropertyValue('--tiny-world')).toBe('');
    expect(world.classList).not.toContain('waiting');
  });

  it('should show a selection of maps', () => {
    expect(fixture.debugElement.queryAll(By.css('#weekly-selection article')).length).toBe(4);
  });
});
