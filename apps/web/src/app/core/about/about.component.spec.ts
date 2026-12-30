import { TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { ComponentsModule } from 'src/app/shared/components/components.module';
import { BestResultsService } from 'src/app/shared/services/best-results/best-results.service';
import { ConsistencyService } from 'src/app/shared/services/consistency/consistency.service';
import { AboutComponent } from './about.component';

describe('AboutComponent', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('should erase the results, once there are some', () => {
    TestBed.configureTestingModule({ declarations: [AboutComponent], imports: [ComponentsModule, RouterTestingModule] });
    const open = () => {
      const fixture = TestBed.createComponent(AboutComponent);
      fixture.detectChanges();
      return { fixture, button: (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('#erase-results') };
    };
    expect(open().button).toBeNull();

    TestBed.inject(BestResultsService).keep('JAPAN', { found: 4, total: 47, seconds: 60 });
    TestBed.inject(ConsistencyService).add('name', ['JP-01'], ['JP-01']);
    const { fixture, button } = open();
    button!.click();
    fixture.detectChanges();
    expect(localStorage.length).toBe(0);
    expect(fixture.nativeElement.querySelector('[role="status"]').textContent).toContain('Your results are erased.');
    expect(open().button).toBeNull();
  });

  it('should tell visitors how the audience is measured and where to report mistakes', () => {
    TestBed.configureTestingModule({ declarations: [AboutComponent], imports: [ComponentsModule, RouterTestingModule] });
    const fixture = TestBed.createComponent(AboutComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;

    expect(page.textContent).toContain('Cloudflare Web Analytics');
    expect(page.querySelector('a[href="https://github.com/Wanderways/wanderways/issues"]')).not.toBeNull();
    expect(page.querySelector('a[href="/credits"]')).not.toBeNull();
    expect(page.querySelector('app-map-disclaimer a[href="https://unstats.un.org/unsd/methodology/m49/"]')).not.toBeNull();
  });
});
