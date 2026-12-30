import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { ExportedMap } from '@wanderways/geo-data';
import { of } from 'rxjs';

import { ComponentsModule } from 'src/app/shared/components/components.module';
import { EndScreenComponent } from './end-screen/end-screen.component';
import { LeaveButtonComponent } from './leave-button/leave-button.component';
import { GiveUpDialogComponent } from './give-up-dialog/give-up-dialog.component';
import { TimeTrialComponent } from './time-trial.component';
import { provideHttpClient, withXhr } from '@angular/common/http';

/** The clock is faked for every test: tick() moves it forward and runs what was due. */
const tick = (ms = 0) => vi.advanceTimersByTime(ms);
const discardPeriodicTasks = () => vi.clearAllTimers();

const territory = (id: string, name: string) => ({ id, name, answers: [name], areas: [id] });

const map: ExportedMap = {
  id: 'LOIRES', slug: 'loires', slugs: { en: 'loires' }, group: 'FRANCE', answer: 'name', outline: 'loires', name: 'Loires', description: '',
  tags: [], sources: [], territoryCount: 2,
  territories: [territory('FR-42', 'Loire'), territory('FR-45', 'Loiret')]
};

const outline = {
  viewBox: { x: 0, y: 0, width: 10, height: 10 },
  contentPath: ['FR-42', 'FR-45'].map(id => ({ id, class: 'land', d: 'M0 0' })),
  contentGroup: []
};

describe('TimeTrialComponent', () => {
  let fixture: ComponentFixture<TimeTrialComponent>;
  let http: HttpTestingController;
  let page: HTMLElement;
  const router = { navigate: vi.fn() };

  afterEach(() => {
    vi.useRealTimers();
    localStorage.clear();
  });

  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
    router.navigate.mockClear();
    TestBed.configureTestingModule({
      declarations: [TimeTrialComponent, GiveUpDialogComponent, EndScreenComponent, LeaveButtonComponent],
      imports: [ComponentsModule, MatDialogModule, NoopAnimationsModule],
      providers: [
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: { paramMap: of(convertToParamMap({ slug: 'loires' })) } },
        provideHttpClient(withXhr()),
        provideHttpClientTesting()
      ]
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TimeTrialComponent);
    page = fixture.nativeElement;
  });

  const load = () => {
    fixture.detectChanges();
    http.expectOne('/assets/geo-data/en/maps/loires.json').flush(map);
    fixture.detectChanges();
    http.expectOne('/assets/geo-data/en/map-groups.json').flush([{ id: 'FRANCE', slug: 'france', maps: [] }]);
    http.expectOne('/assets/geo-data/outlines/loires.svg.json').flush(outline);
    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();
  };

  const enter = (text: string) => {
    const field = page.querySelector<HTMLInputElement>('input')!;
    field.value = text;
    field.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    return field;
  };

  const click = (selector: string) => {
    document.querySelector<HTMLButtonElement>(selector)!.click();
    settle();
  };

  /** Lets a dialog open or close. */
  const settle = () => {
    fixture.detectChanges();
    tick(1000);
    fixture.detectChanges();
  };

  const card = () => page.querySelector('app-territory-line');

  const timer = () => page.querySelector('app-timer span')!.textContent;

  it('should start the timer at the first letter', () => {
    load();
    tick(5000);
    fixture.detectChanges();
    expect(timer()).toBe('00:12');
    enter('x');
    tick(3000);
    fixture.detectChanges();
    expect(timer()).toBe('00:09');
    discardPeriodicTasks();
  });

  it('should colour a found territory, list it and empty the field', () => {
    load();
    expect(enter('loire').value).toBe('');
    expect(page.querySelector('path#FR-42')!.classList).toContain('found');
    expect(page.querySelector('path#FR-45')!.classList).not.toContain('found');
    expect(page.querySelector('#data-list-row-FR-42')!.textContent).toContain('Loire');
    expect(page.querySelector('#data-list-row-FR-45')!.textContent).not.toContain('Loiret');
    expect(page.querySelector('#current-found')!.textContent).toBe('1');
    discardPeriodicTasks();
  });

  it('should let the player reach Loiret through Loire', () => {
    load();
    enter('loire');
    expect(enter('loire').value).toBe('loire');
    expect(page.querySelector('.already-found')).toBeNull();
    expect(enter('loiret').value).toBe('');
    expect(page.querySelectorAll('path.found').length).toBe(2);
  });

  it('should empty the field at the end of a longer name of the territory just found', () => {
    map.territories[0].answers.push('Loire (42)');
    load();
    enter('Loire');
    expect(enter(' (4').value).toBe(' (4');
    expect(enter(' (42').value).toBe('');
    map.territories[0].answers.pop();
    discardPeriodicTasks();
  });

  it('should reveal nothing about a territory that is not found', () => {
    load();
    enter('loire');
    page.querySelector('path#FR-45')!.dispatchEvent(new Event('click'));
    fixture.detectChanges();
    expect(card()!.textContent).toContain('Loire');
    expect(card()!.textContent).not.toContain('Loiret');
    discardPeriodicTasks();
  });

  it('should tell that a territory is already found, for a moment', () => {
    load();
    enter('loiret');
    enter('loiret');
    expect(page.querySelector('.already-found')!.textContent).toContain('Loiret');
    tick(1600);
    fixture.detectChanges();
    expect(page.querySelector('.already-found')).toBeNull();
    discardPeriodicTasks();
  });

  describe('the card of a territory', () => {
    const wait = (ms: number) => {
      tick(ms);
      fixture.detectChanges();
    };

    beforeEach(() => {
      load();
      enter('loire');
    });

    it('should go away by itself, and leave the territory selected', () => {
      wait(4900);
      expect(card()).not.toBeNull();
      wait(200);
      expect(card()).toBeNull();
      expect(page.querySelector('path#FR-42')!.classList).toContain('selected');
    });

    it('should come back when the same territory is chosen again', () => {
      wait(5100);
      page.querySelector('path#FR-42')!.dispatchEvent(new Event('click'));
      fixture.detectChanges();
      expect(card()).not.toBeNull();
    });

    it('should stay under the pointer', () => {
      card()!.dispatchEvent(new Event('mouseenter'));
      wait(6000);
      expect(card()).not.toBeNull();
      card()!.dispatchEvent(new Event('mouseleave'));
      wait(5100);
      expect(card()).toBeNull();
    });

    it('should close at once with its button', () => {
      click('app-territory-line button');
      expect(card()).toBeNull();
    });
  });

  it('should close the field once the time is over', () => {
    load();
    enter('x');
    tick(12_000);
    fixture.detectChanges();
    expect(timer()).toBe('00:00');
    expect(page.querySelector('input')).toBeNull();
    settle();
  });

  it('should lead to the page of the place with the arrow', () => {
    load();
    click('#leave-game');
    expect(router.navigate).toHaveBeenCalledWith(['/', 'maps', 'france']);
  });

  it('should lead to the maps when the place is unknown', () => {
    fixture.detectChanges();
    http.expectOne('/assets/geo-data/en/maps/loires.json').flush(map);
    http.expectOne('/assets/geo-data/en/map-groups.json').flush('', { status: 500, statusText: 'Error' });
    fixture.detectChanges();
    expect(page.querySelector('input')).not.toBeNull();
    click('#leave-game');
    expect(router.navigate).toHaveBeenCalledWith(['/', 'maps']);
  });

  describe('giving up', () => {
    const button = () => page.querySelector<HTMLButtonElement>('#give-up')!;
    const question = () => document.querySelector('app-give-up-dialog');

    it('should only be possible while playing', () => {
      load();
      expect(button().disabled).toBe(true);
      enter('x');
      expect(button().disabled).toBe(false);
      discardPeriodicTasks();
    });

    it('should end the game once confirmed', () => {
      load();
      enter('x');
      click('#give-up');
      click('#give-up-confirm');
      expect(fixture.componentInstance.timeTrial.game.status).toBe('given-up');
    });

    it('should let the time go on during the question', () => {
      load();
      enter('x');
      click('#give-up');
      expect(question()).not.toBeNull();
      tick(12_000);
      fixture.detectChanges();
      tick(1000);
      expect(question()).toBeNull();
      expect(fixture.componentInstance.timeTrial.game.status).toBe('timed-out');
    });

    it('should be asked before leaving the page', () => {
      load();
      let canLeave: boolean | undefined;
      fixture.componentInstance.canLeave().subscribe(answer => canLeave = answer);
      expect(canLeave).toBe(true);

      enter('x');
      fixture.componentInstance.canLeave().subscribe(answer => canLeave = answer);
      fixture.detectChanges();
      tick(1000);
      expect(document.querySelector('#give-up-missing')).not.toBeNull();
      click('#give-up-cancel');
      expect(canLeave).toBe(false);
      expect(localStorage.length).toBe(0);
      expect(document.activeElement).toBe(page.querySelector('input'));
      expect(fixture.componentInstance.timeTrial.game.status).toBe('playing');
      discardPeriodicTasks();
    });
  });

  it('should keep the results of a game left in the middle, without the end screen', () => {
    load();
    enter('loire');
    let canLeave: boolean | undefined;
    fixture.componentInstance.canLeave().subscribe(answer => canLeave = answer);
    fixture.detectChanges();
    tick(1000);
    click('#give-up-confirm');
    expect(canLeave).toBe(true);
    // The game is over: it cannot end and count again.
    tick(20_000);
    expect(document.querySelector('app-end-screen')).toBeNull();
    expect(JSON.parse(localStorage.getItem('wanderways.best-results')!)).toEqual({ LOIRES: { found: 1, total: 2, seconds: expect.any(Number) } });
    expect(JSON.parse(localStorage.getItem('wanderways.consistency')!)).toEqual({ name: { 'FR-42': '1', 'FR-45': '0' } });
    discardPeriodicTasks();
  });

  describe('the end screen', () => {
    const screen = () => document.querySelector('app-end-screen');
    const text = (selector: string) => screen()!.querySelector(selector)!.textContent!.trim();
    const giveUpAfterLoire = () => {
      load();
      enter('loire');
      tick(3000);
      click('#give-up');
      click('#give-up-confirm');
    };

    beforeEach(() => router.navigate.mockClear());

    it('should keep the best result of the map, and tell when it is beaten', () => {
      const giveUp = () => {
        click('#give-up');
        click('#give-up-confirm');
      };
      load();
      enter('loire');
      giveUp();
      expect(text('#end-screen-best')).toBe('First result on this map: now try to beat it!');
      click('#play-again');
      enter('loire');
      enter('loiret');
      settle();
      expect(text('#end-screen-best')).toBe('New record! Before: 1 / 2 · 00:01');
      click('#play-again');
      enter('loire');
      giveUp();
      expect(text('#end-screen-best')).toBe('Your best result: 2 / 2 · 00:00');
    });

    it('should tell how often each territory was found, the least often first', () => {
      const rows = () => [...screen()!.querySelectorAll('tbody tr')].map(row => [...row.children].map(cell => cell.textContent!.trim()));
      const play = (...names: string[]) => {
        names.forEach(enter);
        if (names.length < 2) {
          click('#give-up');
          expect(document.querySelector('#give-up-missing')).toBeNull();
          click('#give-up-confirm');
        } else settle();
      };
      load();
      play('loire');
      expect(screen()!.querySelector('.consistency')).toBeNull();
      click('#play-again');
      play('loire', 'loiret');
      expect(rows()).toEqual([['Loiret', '1 / 2', 'Found'], ['Loire', '2 / 2', 'Found']]);
      click('#play-again');
      play('loire');
      expect(rows()).toEqual([['Loiret', '1 / 3', 'Missed'], ['Loire', '3 / 3', 'Found']]);
      click('#play-again');
      // This one does not count: the former figures stay.
      enter('x');
      click('#give-up');
      click('#give-up-confirm');
      expect(rows()).toEqual([['Loiret', '1 / 3', 'Missed'], ['Loire', '3 / 3', 'Missed']]);
    });

    it('should show a dash for a territory asked only once', () => {
      localStorage.setItem('wanderways.consistency', '{"name":{"FR-45":"01"}}');
      giveUpAfterLoire();
      expect([...screen()!.querySelectorAll('td.consistency')].map(cell => cell.textContent)).toEqual(['1 / 3', '–']);
    });

    it('should say when a game does not count, and what is missing', () => {
      load();
      enter('x');
      click('#give-up');
      expect(document.querySelector('#give-up-missing')!.textContent).toBe('Find 1 more, and this game will count even if you give up.');
      click('#give-up-confirm');
      expect(text('#end-screen-not-counted')).toContain('or play until the time is up.');
      click('#play-again');
      enter('x');
      tick(12_000);
      settle();
      expect(text('#end-screen-not-counted')).toContain('find at least one territory.');
      expect(localStorage.length).toBe(0);
      click('#play-again');
      enter('loire');
      click('#give-up');
      click('#give-up-confirm');
      expect(screen()!.querySelector('#end-screen-not-counted')).toBeNull();
    });

    it('should show a victory', () => {
      load();
      enter('loire');
      enter('loiret');
      settle();
      expect(text('h2')).toBe('Victory!');
      expect(text('#end-screen-score')).toBe('2 / 2');
    });

    it('should tell a game out of time from one given up', () => {
      load();
      enter('x');
      tick(12_000);
      settle();
      expect(text('header p')).toBe('Time is up.');
      expect(text('#end-screen-time')).toBe('00:12');
      click('#play-again');
      enter('x');
      click('#give-up');
      click('#give-up-confirm');
      expect(text('header p')).toBe('You gave up.');
    });

    it('should list the missed territories first', () => {
      giveUpAfterLoire();
      const rows = Array.from(screen()!.querySelectorAll('tbody tr'), 
        row => Array.from(row.querySelectorAll('td'), cell => cell.textContent!.trim()));
      expect(rows).toEqual([['Loiret', 'Missed'], ['Loire', 'Found']]);
    });

    describe('of a map split into sectors', () => {
      const lines = () => [...screen()!.querySelectorAll('app-sector-line')].map(line => line.textContent!.trim().replace(/\s+/g, ' '));
      const names = () => [...screen()!.querySelectorAll('tbody td:first-child')].map(cell => cell.textContent);

      beforeEach(() => map.sectors = [
        { id: 'A', name: 'Centre', territories: ['FR-42'] },
        { id: 'B', name: 'North', territories: ['FR-45'] }
      ]);
      afterEach(() => delete map.sectors);

      it('should open the sector of a territory chosen again on the map', () => {
        load();
        enter('loire');
        const names = () => [...page.querySelectorAll('.data-row .col-name')].map(cell => cell.textContent);
        page.querySelectorAll<HTMLButtonElement>('app-sector-line button')[1].click();
        fixture.detectChanges();
        expect(names()).toEqual(['--']);
        page.querySelector('path#FR-42')!.dispatchEvent(new Event('click'));
        fixture.detectChanges();
        expect(names()).toEqual(['Loire']);
        discardPeriodicTasks();
      });

      it('should start with the one where the most are missing, open', () => {
        giveUpAfterLoire();
        expect(lines()).toEqual(['North 0 / 1', 'Centre 1 / 1']);
        expect(names()).toEqual(['Loiret']);
        screen()!.querySelectorAll<HTMLButtonElement>('app-sector-line button')[1].click();
        fixture.detectChanges();
        expect(names()).toEqual(['Loiret', 'Loire']);
      });

      it('should close them all after a victory', () => {
        load();
        enter('loire');
        enter('loiret');
        settle();
        expect(lines()).toEqual(['Centre 1 / 1', 'North 1 / 1']);
        expect(names()).toEqual([]);
      });
    });

    it('should start again with an empty map and all the time', () => {
      giveUpAfterLoire();
      click('#play-again');
      expect(screen()).toBeNull();
      expect(timer()).toBe('00:12');
      expect(page.querySelectorAll('path.found, path.missed').length).toBe(0);
      expect(document.activeElement).toBe(page.querySelector('input'));
    });

    it('should let the player explore the map, then start again', () => {
      giveUpAfterLoire();
      click('#see-map');
      expect(document.activeElement).toBe(page.querySelector('#play-again-from-map'));
      const loiret = page.querySelector('path#FR-45')!;
      expect(loiret.classList).toContain('missed');
      loiret.dispatchEvent(new Event('click'));
      fixture.detectChanges();
      expect(card()!.textContent).toContain('Loiret');
      tick(6000);
      fixture.detectChanges();
      expect(card()).not.toBeNull();
      click('#play-again-from-map');
      expect(page.querySelector('input')).not.toBeNull();
      expect(fixture.componentInstance.timeTrial.game.status).toBe('ready');
    });

    it('should lead back to the maps', () => {
      giveUpAfterLoire();
      click('#back-to-maps');
      expect(router.navigate).toHaveBeenCalledWith(['/', 'maps']);
    });
  });

  it('should give the focus back to the field after the question, unless the drawer of the results is open', () => {
    load();
    const game = fixture.componentInstance;
    for (const [mobileDisplay, displaySideMenu, isBack] of [[false, false, true], [true, false, true], [false, true, true], [true, true, false]]) {
      game.playAgain();
      Object.assign(game, { mobileDisplay, displaySideMenu });
      fixture.detectChanges();
      enter('x');
      for (const ask of [() => game.onGiveUp(), () => { game.canLeave().subscribe(); }]) {
        page.querySelector('input')!.blur();
        ask();
        settle();
        click('#give-up-cancel');
        expect(document.activeElement === page.querySelector('input'), `${mobileDisplay} ${displaySideMenu}`).toBe(isBack);
      }
    }
    discardPeriodicTasks();
  });

  it('should go back to the maps when the map does not exist', () => {
    fixture.detectChanges();
    http.expectOne('/assets/geo-data/en/maps/loires.json').flush('', { status: 404, statusText: 'Not Found' });
    expect(router.navigate).toHaveBeenCalledWith(['/', 'maps']);
  });

  it('should tell when the map cannot be loaded, then start the game once it is there', () => {
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const address = '/assets/geo-data/en/maps/loires.json';
    http.expectOne(address).error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(page.querySelector('input')).toBeNull();
    expect(page.querySelector('app-map-generic .loading')?.textContent).toContain('The map could not be loaded.');

    page.querySelector<HTMLButtonElement>('#load-map-again')!.click();
    fixture.detectChanges();
    expect(page.querySelector('app-map-generic .loading')?.textContent?.trim()).toBe('Loading the map…');
    http.expectOne(address).flush(map);
    fixture.detectChanges();
    expect(page.querySelector('input')).not.toBeNull();
    expect(page.querySelector('#load-map-again')).toBeNull();
  });
});
