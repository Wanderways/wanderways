import { TestBed } from '@angular/core/testing';
import { ExportedTerritory } from '@wanderways/geo-data';

import { FoundTerritoryComponent } from './found-territory.component';

describe('FoundTerritoryComponent', () => {
  const show = (territory: Partial<ExportedTerritory>) => {
    TestBed.configureTestingModule({ declarations: [FoundTerritoryComponent] });
    const fixture = TestBed.createComponent(FoundTerritoryComponent);
    fixture.componentRef.setInput('territory', { id: 'FR-48', name: 'Lozère', areas: [], ...territory });
    fixture.detectChanges();
    return fixture;
  };
  const texts = (page: HTMLElement) => Array.from(page.querySelectorAll('strong, span'), element => element.textContent);

  it('should show the main city after the name', () => {
    expect(texts(show({ answers: ['Lozère'], capital: 'Mende' }).nativeElement)).toEqual(['Lozère', 'Mende']);
  });

  it('should show the territory after its capital, on a map of capitals', () => {
    expect(texts(show({ answers: ['Mende'], capital: 'Mende' }).nativeElement)).toEqual(['Mende', 'Lozère']);
  });

  it('should only show what exists', () => {
    const fixture = show({ answers: ['Lozère'] });
    fixture.nativeElement.querySelector('.flag').dispatchEvent(new Event('error'));
    fixture.detectChanges();
    expect(texts(fixture.nativeElement)).toEqual(['Lozère']);
    expect(fixture.nativeElement.querySelector('.flag')).toBeNull();
  });
});
