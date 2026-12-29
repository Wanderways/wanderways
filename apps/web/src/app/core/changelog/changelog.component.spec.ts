import { TestBed } from '@angular/core/testing';

import { CHANGELOG } from './changelog';
import { ChangelogComponent } from './changelog.component';

describe('ChangelogComponent', () => {
  function open(): HTMLElement {
    const fixture = TestBed.createComponent(ChangelogComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  const sectionOf = (page: HTMLElement, version: string) =>
    Array.from(page.querySelectorAll('section')).find(section => section.querySelector('h2')!.textContent === version)!;

  it('should show every version with its date and its notes', () => {
    const page = open();
    expect(page.querySelectorAll('section').length).toBe(CHANGELOG.length);
    const section = sectionOf(page, '0.2.5');
    expect(section.querySelector('time')!.textContent).toBe('July 23, 2023');
    expect(section.querySelector('a')).toBeNull();
    expect(sectionOf(page, '0.3.0').querySelector('a[href="https://github.com/Wanderways/wanderways/releases/tag/v0.3.0"]')).not.toBeNull();
  });

  it('should tell the technical changes apart, only where there are some', () => {
    const page = open();
    const technical = sectionOf(page, '0.3.0').querySelector('h3 + ul')!;
    expect(technical.textContent).toContain('Angular');
    expect(technical.textContent).not.toContain('Japan');
    expect(sectionOf(page, '0.12.0').querySelector('h3')).toBeNull();
    expect(sectionOf(page, '0.18.0').querySelectorAll('ul').length).toBe(1);
  });

  it('should list each version once, the latest first, with something to tell', () => {
    const rank = ({ version }: { version: string }) => version.split('.').reduce((sum, part) => sum * 1000 + Number(part), 0);
    CHANGELOG.forEach((entry, index) => {
      expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/);
      expect(entry.changes.length + entry.technical.length, entry.version).toBeGreaterThan(0);
      const older = CHANGELOG[index + 1];
      if (!older) return;
      expect(rank(entry), entry.version).toBeGreaterThan(rank(older));
      expect(entry.date >= older.date, entry.version).toBe(true);
    });
  });
});
