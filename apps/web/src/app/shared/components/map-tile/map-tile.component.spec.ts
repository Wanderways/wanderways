import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapTileComponent } from './map-tile.component';
import { MapSummary } from '@wanderways/geo-data';
import { RouterTestingModule } from '@angular/router/testing';
import { NO_ERRORS_SCHEMA } from '@angular/core';

const map = { id: "FRANCE_DEPARTMENTS", name: "French departments" } as MapSummary;
const empty_map = { id: "", name: "" } as MapSummary;

describe('MapTileComponent', () => {
  let component: MapTileComponent;
  let fixture: ComponentFixture<MapTileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MapTileComponent, RouterTestingModule],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MapTileComponent);
    component = fixture.componentInstance;
    component.setMap=map;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should display', () => {

    beforeEach(() => {
      fixture.detectChanges();
    });
    it('the map title', () => {
      const mapTileElement: HTMLElement = fixture.nativeElement;
      const map_title = mapTileElement.querySelector<HTMLHeadElement>('h1>span');
      expect(map_title?.textContent).toEqual(map.name);
    });


    it('a link to the game', () => {
      const link = fixture.nativeElement.querySelector('a') as HTMLAnchorElement;
      expect(link.getAttribute('href')).toBe('/game/time-trial?mapId=FRANCE_DEPARTMENTS');
    });

    it('with a calculated color', () => {
      const mapTileElement: HTMLElement = fixture.nativeElement;
      expect(mapTileElement.style.backgroundColor.length).toBeGreaterThan(0);
    });

    it('with a default color', () => {
      component.setMap=empty_map;
      fixture.detectChanges();
      const mapTileElement: HTMLElement = fixture.nativeElement;
      expect(mapTileElement.style.backgroundColor).toEqual("rgb(223, 32, 32)");
    });
  })
});
