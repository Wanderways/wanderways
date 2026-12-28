import { readFileSync } from 'node:fs';
import { enterText, newTimeTrial, spellingsOf } from '@wanderways/game-core';
import { describe, expect, it } from 'vitest';
import type { ExportedMap } from './contract.js';
import { exportFiles } from './export.js';
import { loadGeoData } from './load.js';
import { LANGUAGES, type Language } from './schema.js';

/** The names of the countries in the Unicode CLDR, copied by `npm run names:reference`. */
const reference = JSON.parse(readFileSync(new URL('./cldr-names.fixture.json', import.meta.url), 'utf8')) as {
  names: Record<Language, Record<string, string[]>>;
};

const data = loadGeoData();
const files = exportFiles(data);
const slugs = data.maps.find(({ id }) => id === 'WORLD_COUNTRIES_ISO3166')!.slug;
const countries = LANGUAGES.flatMap((language) =>
  (files[`${language}/maps/${slugs[language]}.json`] as ExportedMap).territories.map((territory) => ({
    key: `${language}/${territory.id}`,
    territory,
    names: (reference.names[language][territory.id] ?? []).map((name) => name.replaceAll('&', language === 'en' ? 'and' : '&')),
  })));

/** The languages and countries concerned by a reason not to follow the reference. */
type Exceptions = Record<string, string[]>;
const keysOf = (exceptions: Exceptions) => Object.values(exceptions).flat().sort();

/** Without what the reference adds in brackets, such as "Myanmar (Burma)". */
const plain = (name: string) => name.replace(/ \(.*?\)/, '');
const sameName = (a: string, b: string) => {
  const spellings = spellingsOf(a).map(({ letters }) => letters);
  return spellingsOf(b).some(({ letters }) => spellings.includes(letters));
};

const REFUSED: Exceptions = {
  'an abbreviation, which would cut longer names, such as "UK" and "Ukraine"': ['de/GB', 'en/GB', 'en/US', 'es/GB', 'fr/GB', 'fr/US', 'pt/GB'],
  'an administrative label, longer than the usual name': ['de/HK', 'de/MO', 'es/HK', 'es/MO', 'fr/HK', 'fr/MO'],
  'the UN says "State of Palestine"': ['de/PS', 'en/PS', 'es/PS', 'fr/PS', 'pt/PS'],
  'a short form, which would cut the full name': ['en/BA'],
};

const DISPLAYED_OTHERWISE: Exceptions = {
  'the UN name, rather than one that tells the two Congos apart by their capital': ['de/CD', 'de/CG', 'en/CD', 'en/CG', 'es/CG', 'fr/CD', 'fr/CG', 'pt/CD', 'pt/CG'],
  'the three islands by their names, as in ISO 3166': ['de/BQ', 'en/BQ', 'es/BQ', 'fr/BQ', 'pt/BQ'],
  'the full name, as in ISO 3166, where the reference shortens it': ['de/SH', 'en/GS', 'en/HM', 'en/SH', 'en/UM', 'en/VC', 'es/SH', 'es/TF', 'es/UM', 'es/VI', 'fr/SH', 'fr/TF', 'pt/SH', 'pt/TF', 'pt/UM', 'pt/VI'],
  'the UN name': ['en/CV', 'fr/KG'],
  'the usual name, where the reference has a more formal or a local one': ['de/BN', 'de/CI', 'de/CV', 'de/MD', 'de/TL', 'en/VA', 'es/CI', 'es/MM', 'es/TL', 'fr/GF', 'fr/MM', 'fr/VA', 'pt/CI', 'pt/VA'],
  'another usual spelling, the one of the reference being accepted too': ['de/AX', 'en/AX', 'es/GG', 'es/GS', 'fr/FK', 'fr/PN', 'pt/AX', 'pt/BD', 'pt/BS', 'pt/DJ', 'pt/GG', 'pt/GU', 'pt/KW', 'pt/LI', 'pt/LK', 'pt/SC', 'pt/UZ'],
  'not to be mistaken for the other Guineas': ['pt/GN'],
};

describe('names of the countries, against the Unicode CLDR', () => {
  it('has a reference for every country', () => {
    expect(countries.filter(({ names }) => names.length === 0).map(({ key }) => key)).toEqual([]);
  });

  it('accepts every name of the reference as the player types it, except those listed', () => {
    const isFoundBy = (country: (typeof countries)[number], name: string) => {
      const game = newTimeTrial([country.territory]);
      return [...name].some((_, end) => enterText(game, name.slice(0, end + 1), 0).game.found.length > 0);
    };
    const refused = countries.filter((country) => !country.names.every((name) => isFoundBy(country, name)));
    expect(refused.map(({ key }) => key).sort()).toEqual(keysOf(REFUSED));
  });

  it('displays a name of the reference, except those listed', () => {
    const others = countries.filter(({ territory, names }) =>
      !names.some((name) => sameName(territory.name, name) || sameName(territory.name, plain(name))));
    expect(others.map(({ key }) => key).sort()).toEqual(keysOf(DISPLAYED_OTHERWISE));
  });
});
