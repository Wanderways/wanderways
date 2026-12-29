import addresses from './addresses.json';

export type SiteLanguage = keyof typeof addresses.maps;
type Section = keyof typeof addresses;

export const SITE_LANGUAGES = Object.keys(addresses.maps) as SiteLanguage[];

/** The language of this build of the site: Angular makes one per language. */
export const LANGUAGE = ($localize.locale ?? 'en').slice(0, 2) as SiteLanguage;

/** First part of the address of each section, such as `cartes`. Never change a published one: links would break. */
export const MAPS_PATH = addresses.maps[LANGUAGE];
export const CREDITS_PATH = addresses.credits[LANGUAGE];
export const ABOUT_PATH = addresses.about[LANGUAGE];
export const CHANGELOG_PATH = addresses.changelog[LANGUAGE];

/** A section of the site, or its home page. */
export type PageSection = Section | 'home';

/** Address of a page in a language, such as `/fr/cartes/france`. A map or group also needs its slug in that language. */
export function pageAddress(language: SiteLanguage, section: PageSection, slug?: string): string {
  const parts = section === 'home' ? [] : [addresses[section][language], ...(slug ? [slug] : [])];
  return `/${language}/${parts.join('/')}`;
}

/** Address of a map, for the router. */
export function mapLink(slug: string): string[] {
  return ['/', MAPS_PATH, slug];
}

/** The slug of the map shown at this address, if any. */
export function slugIn(url: string): string | undefined {
  const [section, slug] = partsOf(url);
  return section === MAPS_PATH ? slug : undefined;
}

/** The same page in another language. A map also needs its slug in that language. */
export function translateAddress(url: string, language: SiteLanguage, slug?: string): string {
  const [first, ...others] = partsOf(url);
  const section = (Object.keys(addresses) as Section[]).find(name => addresses[name][LANGUAGE] === first);
  const parts = section ? [addresses[section][language], ...(slug ? [slug] : [])] : [first, ...others];
  return `/${language}/${parts.filter(Boolean).join('/')}`;
}

function partsOf(url: string): string[] {
  return url.split(/[?#]/)[0].split('/').filter(Boolean);
}
