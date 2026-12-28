import { TestBed } from '@angular/core/testing';

import { MapDisclaimerComponent } from './map-disclaimer.component';

describe('MapDisclaimerComponent', () => {
  it('takes no position and links to the UN', () => {
    TestBed.configureTestingModule({ declarations: [MapDisclaimerComponent] });
    const fixture = TestBed.createComponent(MapDisclaimerComponent);
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;

    expect(element.textContent).toContain('express no opinion');
    const hosts = Array.from(element.querySelectorAll('a')).map(({ hostname }) => hostname);
    expect(hosts).toEqual(['unstats.un.org', 'www.un.org', 'www.un.org']);
  });
});
