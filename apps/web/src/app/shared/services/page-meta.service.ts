import { DOCUMENT, inject, Injectable, LOCALE_ID } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { LANGUAGE, pageAddress, PageSection, SITE_LANGUAGES } from '../addresses/addresses';
import site from '../addresses/site.json';
import { previewImage } from '../utils/preview-image';

const SITE_NAME = 'Wanderways';

export interface PageDescription {
  section: PageSection;
  title: string;
  description: string;
  /** The slug of the map or group in each language, for its page. */
  slugs?: Record<string, string>;
  /** The map the page is about, for its picture. */
  mapId?: string;
}

/**
 * Describes the current page to search engines and to sites where it is shared: title, description,
 * address, and the same page in the other languages. Pages generated at build time keep it in their HTML.
 */
@Injectable({ providedIn: 'root' })
export class PageMetaService {
  private readonly document = inject(DOCUMENT);
  private readonly locale = inject(LOCALE_ID);
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  describe({ section, title, description, slugs, mapId }: PageDescription): void {
    const fullTitle = `${title} · ${SITE_NAME}`;
    const url = (language: (typeof SITE_LANGUAGES)[number]) => site.origin + pageAddress(language, section, slugs?.[language]);

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: description });
    this.meta.updateTag({ property: 'og:site_name', content: SITE_NAME });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: this.locale.replace('-', '_') });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: description });
    this.meta.updateTag({ property: 'og:url', content: url(LANGUAGE) });
    this.meta.updateTag({ property: 'og:image', content: previewImage(mapId) });
    this.meta.updateTag({ property: 'og:image:width', content: '1200' });
    this.meta.updateTag({ property: 'og:image:height', content: '630' });
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });

    this.document.head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach(link => link.remove());
    this.addLink({ rel: 'canonical', href: url(LANGUAGE) });
    for (const language of SITE_LANGUAGES) this.addLink({ rel: 'alternate', hreflang: language, href: url(language) });
    // The root of the site sends each visitor to their language.
    this.addLink({ rel: 'alternate', hreflang: 'x-default', href: `${site.origin}/` });
  }

  private addLink(attributes: Record<string, string>): void {
    const link = this.document.createElement('link');
    for (const [name, value] of Object.entries(attributes)) link.setAttribute(name, value);
    this.document.head.appendChild(link);
  }
}
