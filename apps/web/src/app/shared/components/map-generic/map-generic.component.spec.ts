import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NEVER, Observable, of, Subject, throwError } from 'rxjs';

import { MapSvgService } from '../../services/map-svg/map-svg.service';
import { MapGenericComponent } from './map-generic.component';

const outline = {
  viewBox: { x: 0, y: 0, width: 100, height: 100 },
  contentPath: [{ id: 'FR-42', class: 'land', d: 'M0 0H50V50H0Z' }],
  contentGroup: [],
  capitals: [{ id: 'FR-42', x: 10, y: 20 }, { id: 'OTHER', x: 90, y: 90 }]
};

describe('MapGenericComponent', () => {
  let fixture: ComponentFixture<MapGenericComponent>;
  let map: SVGSVGElement;

  const hint = () => (fixture.nativeElement as HTMLElement).querySelector('.gesture-hint.shown')?.textContent?.trim();
  const transform = () => {
    const { a, e, f } = map.querySelector<SVGGElement>('#scaled-map-container')!.getCTM()!;
    return [a, e, f].map(value => Math.round(value * 100) / 100).join(' ');
  };
  const send = (event: Event) => {
    map.dispatchEvent(event);
    fixture.detectChanges();
    return event;
  };
  const wheel = (init: WheelEventInit = {}) => send(new WheelEvent('wheel', { deltaY: -150, clientX: 50, clientY: 50, cancelable: true, ...init }));
  const finger = (type: string, pointerId: number, clientX: number, clientY: number) =>
    send(new PointerEvent(type, { pointerId, clientX, clientY, pointerType: 'touch', cancelable: true }));
  const touches = (count: number) => {
    const fingers = Array.from({ length: count }, (_, identifier) => new Touch({ identifier, target: map }));
    return send(new TouchEvent('touchmove', { touches: fingers, cancelable: true }));
  };

  const load = (pageScrolls: boolean, getMapSvg: () => Observable<typeof outline> = () => of(outline)) => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({
      declarations: [MapGenericComponent],
      providers: [{ provide: MapSvgService, useValue: { getMapSvg } }]
    });
    fixture = TestBed.createComponent(MapGenericComponent);
    fixture.componentRef.setInput('pageScrolls', pageScrolls);
    fixture.componentRef.setInput('outline', 'loires');
    fixture.detectChanges();
    vi.advanceTimersByTime(100);
    map = fixture.nativeElement.querySelector('#map-container');
  };

  afterEach(() => vi.useRealTimers());

  it('should keep the areas of no territory in the background', () => {
    load(true);
    const area = map.querySelector('[id="FR-42"]')!;
    const territory = (areas: string[]) => ({ id: 'FR', name: 'France', answers: ['France'], areas });

    fixture.componentRef.setInput('territories', [territory(['OTHER'])]);
    fixture.detectChanges();
    expect(area.classList).toContain('neutral');

    fixture.componentRef.setInput('territories', [territory(['FR-42'])]);
    fixture.detectChanges();
    expect(area.classList).not.toContain('neutral');
  });

  it('should tell that the outline is loading, only when it takes long', () => {
    const answer = new Subject<typeof outline>();
    load(true, () => answer);
    const message = () => (fixture.nativeElement as HTMLElement).querySelector('.loading')!.textContent!.trim();
    expect(message()).toBe('');

    vi.advanceTimersByTime(150);
    fixture.detectChanges();
    expect(message()).toBe('Loading the map…');

    answer.next(outline);
    answer.complete();
    fixture.detectChanges();
    expect(message()).toBe('');
    expect(fixture.nativeElement.querySelector('#map-container')).not.toBeNull();
  });

  it('should tell when the outline cannot be loaded, and try again without moving the focus', () => {
    let answer = new Subject<typeof outline>();
    load(true, () => answer = new Subject());
    const page: HTMLElement = fixture.nativeElement;
    document.body.append(page);
    const message = () => page.querySelector('.loading')!.textContent!.trim();
    const button = () => page.querySelector<HTMLButtonElement>('#load-map-again');
    const loadedAgain = vi.fn();
    fixture.componentInstance.loadedAgain.subscribe(loadedAgain);
    const fail = () => {
      answer.error(new Error('offline'));
      fixture.detectChanges();
    };
    fail();
    expect(message()).toBe('The map could not be loaded.');

    button()!.focus();
    button()!.click();
    fixture.detectChanges();
    // Emptied, then filled again: a screen reader reads it again.
    expect(message()).toBe('');
    fail();
    expect(message()).toBe('The map could not be loaded.');
    expect(document.activeElement).toBe(button());
    expect(loadedAgain).not.toHaveBeenCalled();

    button()!.click();
    answer.next(outline);
    fixture.detectChanges();
    expect(loadedAgain).toHaveBeenCalledOnce();
    expect(message()).toBe('');
    expect(button()).toBeNull();
    expect(page.querySelector('#map-container')).not.toBeNull();
  });

  it('should not leave the former map in place of one that cannot be loaded', () => {
    const answers = [of(outline), throwError(() => new Error('offline'))];
    load(true, () => answers.shift()!);
    fixture.componentRef.setInput('outline', 'other');
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).querySelector('#map-container')).toBeNull();
  });

  it('should only show the map again once both its outline and its territories are there', () => {
    let answer = new Subject<typeof outline>();
    const loadAgain = vi.fn(() => answer = new Subject());
    load(true, loadAgain);
    const page: HTMLElement = fixture.nativeElement;
    const set = (state: string) => {
      fixture.componentRef.setInput('territoriesState', state);
      fixture.detectChanges();
    };
    const send = () => {
      answer.next(outline);
      answer.complete();
      fixture.detectChanges();
    };
    const seen = () => [!!page.querySelector('#map-container'), !!page.querySelector('#load-map-again')];
    set('failed');
    send();
    expect(seen(), 'outline only').toEqual([false, true]);

    page.querySelector<HTMLButtonElement>('#load-map-again')!.click();
    expect(loadAgain, 'the outline is already there').toHaveBeenCalledTimes(1);
    set('loading');
    expect(seen(), 'trying again').toEqual([false, true]);
    expect(page.querySelector('.loading')!.textContent!.trim()).toBe('Loading the map…');
    set('ready');
    expect(seen(), 'both').toEqual([true, false]);

    // Another map: its outline fails, then the player chooses yet another one.
    fixture.componentRef.setInput('outline', 'other');
    fixture.detectChanges();
    answer.error(new Error('offline'));
    fixture.detectChanges();
    expect(seen(), 'territories only').toEqual([false, true]);
    fixture.componentRef.setInput('outline', 'third');
    set('loading');
    expect(seen()[1], 'a new map has not failed yet').toBe(false);
  });

  it('should forget the outline it waits for once it is gone', () => {
    load(true, () => NEVER);
    fixture.destroy();
    vi.advanceTimersByTime(1000);
    expect(fixture.componentInstance.isSlow).toBe(false);
  });

  it('should mark the capitals of its territories, only when asked', () => {
    load(true);
    fixture.componentRef.setInput('territories', [{ id: 'FR-42', name: 'Loire', answers: ['Saint-Étienne'], areas: ['FR-42'] }]);
    fixture.detectChanges();
    expect(map.querySelectorAll('.capital')).toHaveLength(0);

    fixture.componentRef.setInput('showCapitals', true);
    fixture.detectChanges();
    expect(Array.from(map.querySelectorAll('.capital')).map(mark => mark.getAttribute('d'))).toEqual(['M10,20h0']);

    // A region coloured through its departments: their chief towns are not its own.
    fixture.componentRef.setInput('territories', [{ id: 'FR-ARA', name: 'Auvergne-Rhône-Alpes', answers: ['Lyon'], areas: ['FR-42'] }]);
    fixture.detectChanges();
    expect(map.querySelectorAll('.capital')).toHaveLength(0);
  });

  describe('on a page that scrolls', () => {
    beforeEach(() => load(true));

    it('should leave the wheel to the page, and explain how to zoom for a moment', () => {
      const before = transform();
      expect(wheel().defaultPrevented).toBe(false);
      expect(transform()).toBe(before);
      expect(hint()).toContain('scroll to zoom the map');
      vi.advanceTimersByTime(1200);
      fixture.detectChanges();
      expect(hint()).toBeUndefined();
    });

    it.each([{ ctrlKey: true }, { metaKey: true }])('should zoom with the wheel and %o', key => {
      const before = transform();
      expect(wheel(key).defaultPrevented).toBe(true);
      expect(transform()).not.toBe(before);
      expect(hint()).toBeUndefined();
    });

    it('should leave one finger to the page, and explain how to move the map', () => {
      const before = transform();
      finger('pointerdown', 1, 50, 80);
      finger('pointermove', 1, 50, 70);
      finger('pointermove', 1, 50, 60);
      finger('pointercancel', 1, 50, 60);
      expect(transform()).toBe(before);
      expect(hint()).toBe('Use two fingers to move the map');
    });

    it('should move the map with two fingers', () => {
      const before = transform();
      finger('pointerdown', 1, 20, 80);
      finger('pointerdown', 2, 60, 80);
      finger('pointermove', 1, 20, 60);
      finger('pointermove', 2, 60, 60);
      expect(transform()).not.toBe(before);
      expect(hint()).toBeUndefined();
    });

    it('should only keep the browser from scrolling with two fingers', () => {
      expect(touches(1).defaultPrevented).toBe(false);
      expect(touches(2).defaultPrevented).toBe(true);
    });
  });

  describe('in a game', () => {
    beforeEach(() => load(false));

    it('should zoom with the wheel alone, without a hint', () => {
      const before = transform();
      expect(wheel().defaultPrevented).toBe(true);
      expect(transform()).not.toBe(before);
      expect(fixture.nativeElement.querySelector('.gesture-hint')).toBeNull();
    });

    it('should not explain anything when a finger is lost', () => {
      finger('pointerdown', 1, 50, 80);
      finger('pointercancel', 1, 50, 60);
      expect(fixture.componentInstance.hint).toBeUndefined();
    });
  });

  it('should zoom by one step from the keyboard, and leave a real click to the pointer', () => {
    load(true);
    const before = transform();
    const button = fixture.nativeElement.querySelector('#zoom-in') as HTMLButtonElement;
    button.dispatchEvent(new MouseEvent('click', { detail: 1 }));
    expect(transform()).toBe(before);
    button.dispatchEvent(new MouseEvent('click', { detail: 0 }));
    const zoomed = transform();
    expect(zoomed).not.toBe(before);
    fixture.nativeElement.querySelector('#zoom-out').dispatchEvent(new MouseEvent('click', { detail: 0 }));
    expect(transform()).not.toBe(zoomed);
  });
});
