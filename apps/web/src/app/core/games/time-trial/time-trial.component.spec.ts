import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, discardPeriodicTasks, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatDialogModule } from '@angular/material/dialog';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { ExportedMap } from '@wanderways/geo-data';
import { of } from 'rxjs';

import { ComponentsModule } from 'src/app/shared/components/components.module';
import { SnackbarService } from 'src/app/shared/services/snackbar.service';
import { GiveUpDialogComponent } from './give-up-dialog/give-up-dialog.component';
import { TimeTrialComponent } from './time-trial.component';

const territory = (id: string, name: string) => ({ id, name, answers: [name], areas: [id] });

const map: ExportedMap = {
  id: 'LOIRES', group: 'FRANCE', answer: 'name', outline: 'loires', name: 'Loires', description: '',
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
  const snackbar = jasmine.createSpyObj<SnackbarService>('SnackbarService', ['addMessage']);
  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);

  beforeEach(() => {
    snackbar.addMessage.calls.reset();
    TestBed.configureTestingModule({
      declarations: [TimeTrialComponent, GiveUpDialogComponent],
      imports: [ComponentsModule, HttpClientTestingModule, MatDialogModule, NoopAnimationsModule],
      providers: [
        { provide: SnackbarService, useValue: snackbar },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: { queryParamMap: of(convertToParamMap({ mapId: 'LOIRES' })) } }
      ]
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(TimeTrialComponent);
    page = fixture.nativeElement;
  });

  const load = () => {
    fixture.detectChanges();
    http.expectOne('./assets/geo-data/en/maps/LOIRES.json').flush(map);
    fixture.detectChanges();
    http.expectOne('./assets/geo-data/outlines/loires.svg.json').flush(outline);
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

  const timer = () => page.querySelector('app-timer span')!.textContent;

  it('should start the timer at the first letter', fakeAsync(() => {
    load();
    tick(5000);
    fixture.detectChanges();
    expect(timer()).toBe('00:12');
    enter('x');
    tick(3000);
    fixture.detectChanges();
    expect(timer()).toBe('00:09');
    discardPeriodicTasks();
  }));

  it('should colour a found territory, list it and empty the field', fakeAsync(() => {
    load();
    expect(enter('loire').value).toBe('');
    expect(page.querySelector('path#FR-42')!.classList).toContain('found');
    expect(page.querySelector('path#FR-45')!.classList).not.toContain('found');
    expect(page.querySelector('#data-list-row-FR-42')!.textContent).toContain('Loire');
    expect(page.querySelector('#data-list-row-FR-45')!.textContent).not.toContain('Loiret');
    expect(page.querySelector('#current-found')!.textContent).toBe('1');
    discardPeriodicTasks();
  }));

  it('should let the player reach Loiret through Loire', fakeAsync(() => {
    load();
    enter('loire');
    expect(enter('loire').value).toBe('loire');
    expect(snackbar.addMessage).not.toHaveBeenCalled();
    expect(enter('loiret').value).toBe('');
    expect(page.querySelectorAll('path.found').length).toBe(2);
  }));

  it('should reveal nothing about a territory that is not found', fakeAsync(() => {
    load();
    enter('loire');
    page.querySelector('path#FR-45')!.dispatchEvent(new Event('click'));
    fixture.detectChanges();
    expect(page.querySelector('.consultation .value')!.textContent).toBe('Loire');
    discardPeriodicTasks();
  }));

  it('should close the field once the time is over', fakeAsync(() => {
    load();
    enter('x');
    tick(12_000);
    fixture.detectChanges();
    expect(timer()).toBe('00:00');
    expect(page.querySelector('input')!.disabled).toBeTrue();
  }));

  describe('giving up', () => {
    const button = () => page.querySelector<HTMLButtonElement>('#give-up')!;
    const question = () => document.querySelector('app-give-up-dialog');
    const click = (selector: string) => {
      document.querySelector<HTMLButtonElement>(selector)!.click();
      fixture.detectChanges();
      tick(1000);
      fixture.detectChanges();
    };

    it('should only be possible while playing', fakeAsync(() => {
      load();
      expect(button().disabled).toBeTrue();
      enter('x');
      expect(button().disabled).toBeFalse();
      discardPeriodicTasks();
    }));

    it('should end the game once confirmed', fakeAsync(() => {
      load();
      enter('x');
      click('#give-up');
      click('#give-up-confirm');
      expect(fixture.componentInstance.timeTrial.game.status).toBe('given-up');
    }));

    it('should let the time go on during the question', fakeAsync(() => {
      load();
      enter('x');
      click('#give-up');
      expect(question()).not.toBeNull();
      tick(12_000);
      fixture.detectChanges();
      tick(1000);
      expect(question()).toBeNull();
      expect(fixture.componentInstance.timeTrial.game.status).toBe('timed-out');
    }));

    it('should be asked before leaving the page', fakeAsync(() => {
      load();
      let canLeave: boolean | undefined;
      fixture.componentInstance.canLeave().subscribe(answer => canLeave = answer);
      expect(canLeave).toBeTrue();

      enter('x');
      fixture.componentInstance.canLeave().subscribe(answer => canLeave = answer);
      fixture.detectChanges();
      tick(1000);
      click('#give-up-cancel');
      expect(canLeave).toBeFalse();
      expect(fixture.componentInstance.timeTrial.game.status).toBe('playing');
      discardPeriodicTasks();
    }));
  });

  it('should go back to the maps when the map does not exist', () => {
    fixture.detectChanges();
    http.expectOne('./assets/geo-data/en/maps/LOIRES.json').flush('', { status: 404, statusText: 'Not Found' });
    expect(router.navigate).toHaveBeenCalledWith(['/maps']);
  });
});
