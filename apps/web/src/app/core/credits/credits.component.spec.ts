import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreditsComponent } from './credits.component';
import { provideHttpClient, withXhr } from '@angular/common/http';

describe('CreditsComponent', () => {
  let fixture: ComponentFixture<CreditsComponent>;
  let page: HTMLElement;

  beforeEach(() => {
    TestBed.configureTestingModule({ declarations: [CreditsComponent], providers: [provideHttpClient(withXhr()), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(CreditsComponent);
    page = fixture.nativeElement;
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/assets/geo-data/en/maps.json').flush([
      { id: 'WORLD_COUNTRIES_UN', name: 'UN countries', answer: 'name', sources: [{ label: 'United Nations', url: 'https://un.example' }] },
      { id: 'WORLD_COUNTRIES_UN_CAPITAL', name: 'UN capitals', answer: 'capital', sources: [] }
    ]);
    http.expectOne('/assets/flags/credits.json').flush([
      { title: 'Flag of Ain', author: 'Somebody', license: 'CC BY-SA 4.0', licenseUrl: 'https://license.example', url: 'https://flag.example', territories: ['FR-01'] }
    ]);
    fixture.detectChanges();
  });

  const linkTo = (url: string) => page.querySelector(`a[href="${url}"]`);

  it('should credit the authors of the UN picture with their license', () => {
    const credit = Array.from(page.querySelectorAll('li')).find(({ textContent }) => textContent!.includes('Tom Page'))!;
    expect(credit.textContent).toContain('UN countries');
    expect(credit.textContent).toContain('CC BY-SA 2.0');
  });

  it('should credit each flag', () => {
    expect(linkTo('https://flag.example')!.closest('li')!.textContent).toContain('Somebody');
    expect(linkTo('https://license.example')!.textContent).toBe('CC BY-SA 4.0');
  });

  it('should give the source of the lists of territories once', () => {
    const link = linkTo('https://un.example')!;
    expect(link.textContent).toBe('United Nations');
    expect(link.closest('section')!.textContent).not.toContain('UN capitals');
  });
});
