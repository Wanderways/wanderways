// Copies the names of the countries from the Unicode CLDR, as shipped with Node, for the tests to compare ours with.
// Usage: npm run names:reference
import { readFileSync, writeFileSync } from 'node:fs';
import { URL } from 'node:url';
import { parse } from 'yaml';

/** The site speaks the Portuguese of Portugal; the other languages follow their main country. */
const LOCALES = { fr: 'fr', en: 'en', de: 'de', es: 'es', pt: 'pt-PT' };

const { territories } = parse(readFileSync(new URL('../data/maps/world-countries-iso3166.yaml', import.meta.url), 'utf8'));
const names = Object.fromEntries(Object.entries(LOCALES).map(([language, locale]) => {
  const [long, short] = ['long', 'short'].map((style) => new Intl.DisplayNames([locale], { type: 'region', style, fallback: 'none' }));
  return [language, Object.fromEntries([...territories].sort((a, b) => (a < b ? -1 : 1)).map((id) => [id, [...new Set([long.of(id), short.of(id)])].filter(Boolean)]))];
}));

writeFileSync(new URL('../src/cldr-names.fixture.json', import.meta.url),
  `${JSON.stringify({ source: 'Unicode CLDR, Unicode License v3: https://cldr.unicode.org', version: process.versions.cldr, names }, null, 1)}\n`);
