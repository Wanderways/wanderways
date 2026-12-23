import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { By } from '@angular/platform-browser';
import { of } from 'rxjs';

import { Map, MapService } from '../maps-page/services/map.service';
import { HomeComponent } from './home.component';

const maps: Map[] = Array.from({ length: 12 }, (_, index) => ({
  id: `MAP_${index}`, label: `Map ${index}`, tags: [], description: '', url_wiki: '', play_count: 0
}));

describe('HomeComponent', () => {
  let fixture: ComponentFixture<HomeComponent>;

  const text = (selector: string): string =>
    fixture.debugElement.query(By.css(selector)).nativeElement.textContent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [HomeComponent],
      providers: [{ provide: MapService, useValue: { getMaps$: () => of(maps) } }],
      schemas: [NO_ERRORS_SCHEMA]
    }).compileComponents();
    fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
  });

  it('should welcome the player', () => {
    expect(text('#welcome h1')).toMatch(/Welcome to\s+Wanderways/i);
    expect(text('#home-catch-phrase')).toMatch(/To learn maps the fun way/i);
  });

  it('should show maps in both selections', () => {
    expect(fixture.debugElement.queryAll(By.css('#weekly-selection article')).length).toBe(5);
    expect(fixture.debugElement.queryAll(By.css('#most-popular article')).length).toBe(5);
  });
});
