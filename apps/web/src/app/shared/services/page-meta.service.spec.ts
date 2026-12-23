import { TestBed } from '@angular/core/testing';

import { PageMetaService } from './page-meta.service';

describe('PageMetaService', () => {
  const head = () => document.head;

  beforeEach(() => {
    TestBed.inject(PageMetaService).describe({ section: 'maps', title: 'France', description: 'The French maps.', slugs: { en: 'france', fr: 'france', de: 'frankreich', es: 'francia', pt: 'franca' }, mapId: 'FRANCE_DEPARTMENTS' });
  });

  it('should give the page its title and description', () => {
    expect(document.title).toBe('France · Wanderways');
    expect(head().querySelector('meta[name="description"]')!.getAttribute('content')).toBe('The French maps.');
    expect(head().querySelector('meta[property="og:title"]')!.getAttribute('content')).toBe('France · Wanderways');
    expect(head().querySelector('meta[property="og:image"]')!.getAttribute('content')).toBe('https://wanderways.pages.dev/assets/thumbnails/FRANCE_DEPARTMENTS/preview.jpg');
  });

  it('should give its address in each language, once', () => {
    TestBed.inject(PageMetaService).describe({ section: 'credits', title: 'Sources and credits', description: 'Where it comes from.' });

    expect(head().querySelectorAll('link[rel="canonical"]').length).toBe(1);
    expect(head().querySelector('link[rel="canonical"]')!.getAttribute('href')).toBe('https://wanderways.pages.dev/en/credits');
    expect(head().querySelector('link[hreflang="de"]')!.getAttribute('href')).toBe('https://wanderways.pages.dev/de/quellen');
    expect(head().querySelectorAll('link[rel="alternate"][hreflang]').length).toBe(6);
  });
});
