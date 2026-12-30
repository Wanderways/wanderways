import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { ProgressBarComponent } from './progress-bar.component';

describe('ProgressBarComponent', () => {
  let component: ProgressBarComponent;
  let fixture: ComponentFixture<ProgressBarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ declarations: [ProgressBarComponent] }).compileComponents();
    fixture = TestBed.createComponent(ProgressBarComponent);
    component = fixture.componentInstance;
  });

  it('should fill as much as the share of territories found', () => {
    component.objective = 10;
    component.currentFound = 7;
    fixture.detectChanges();

    expect(fixture.debugElement.query(By.css('.current-progress-bar')).nativeElement.style.width).toBe('70%');
    expect(fixture.debugElement.query(By.css('[role="progressbar"]')).nativeElement.getAttribute('aria-valuenow')).toBe('7');
  });

  it('should light up the mark once it is reached', () => {
    fixture.componentRef.setInput('objective', 10);
    fixture.componentRef.setInput('mark', 3);
    fixture.componentRef.setInput('currentFound', 2);
    fixture.detectChanges();
    const mark: HTMLElement = fixture.debugElement.query(By.css('.mark')).nativeElement;
    expect(mark.style.left).toBe('30%');
    expect(mark.classList).not.toContain('reached');

    fixture.componentRef.setInput('currentFound', 3);
    fixture.detectChanges();
    expect(mark.classList).toContain('reached');
  });

  it('should stay empty without territories, and never overflow', () => {
    expect(component.currentPercentage).toBe(0);
    component.objective = 10;
    component.currentFound = 12;
    expect(component.currentPercentage).toBe(100);
  });
});
