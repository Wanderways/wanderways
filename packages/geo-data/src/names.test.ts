import { readFileSync } from 'node:fs';
import { enterText, newTimeTrial } from '@wanderways/game-core';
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

/** Without what the reference adds in brackets, such as "Myanmar (Burma)". */
const plain = (name: string) => name.replace(/ \(.*?\)/, '');
/** Accents, capitals and spaces count: "Romênia" is not the spelling of Portugal. */
const written = (name: string) => name.replaceAll('’', "'").replace(/\bSt\. /, 'Saint ');
const byKey = ([a]: [string, string], [b]: [string, string]) => (a < b ? -1 : 1);

/** Names of the reference that are not accepted, by reason: language and country. */
const REFUSED: Record<string, string[]> = {
  'an abbreviation instead of a name; some would cut longer names, such as "UK" and "Ukraine"': ['de/GB', 'en/GB', 'en/US', 'es/GB', 'fr/GB', 'fr/US', 'pt/GB'],
  'an administrative label, longer than the usual name': ['de/HK', 'de/MO', 'es/HK', 'es/MO', 'fr/HK', 'fr/MO'],
  'the UN says "State of Palestine"': ['de/PS', 'en/PS', 'es/PS', 'fr/PS', 'pt/PS'],
  'a short form, which would cut the full name': ['en/BA'],
};

/** What is displayed instead of the name of the reference, by reason. */
const DISPLAYED_OTHERWISE: Record<string, Record<string, string>> = {
  'the official name, to tell the two Congos apart': {
    'de/CD': 'Demokratische Republik Kongo',
    'de/CG': 'Republik Kongo',
    'en/CD': 'Democratic Republic of the Congo',
    'en/CG': 'Republic of the Congo',
    'es/CG': 'República del Congo',
    'fr/CD': 'République démocratique du Congo',
    'fr/CG': 'République du Congo',
    'pt/CD': 'República Democrática do Congo',
    'pt/CG': 'República do Congo',
  },
  'the three islands by their names, as in ISO 3166': {
    'de/BQ': 'Bonaire, Saba, Sint Eustatius',
    'en/BQ': 'Bonaire, Sint Eustatius and Saba',
    'es/BQ': 'Bonaire, San Eustaquio y Saba',
    'fr/BQ': 'Bonaire, Saint-Eustache et Saba',
    'pt/BQ': 'Bonaire, Santo Eustáquio e Saba',
  },
  'the full name, where the reference shortens it': {
    'de/SH': 'Sankt Helena, Ascension und Tristan da Cunha',
    'en/GS': 'South Georgia and the South Sandwich Islands',
    'en/HM': 'Heard Island and McDonald Islands',
    'en/SH': 'Saint Helena, Ascension and Tristan da Cunha',
    'en/UM': 'United States Minor Outlying Islands',
    'en/VC': 'Saint Vincent and the Grenadines',
    'es/SH': 'Santa Elena, Ascensión y Tristán de Acuña',
    'es/UM': 'Islas Ultramarinas Menores de los Estados Unidos',
    'es/VI': 'Islas Vírgenes de los Estados Unidos',
    'fr/SH': 'Sainte-Hélène, Ascension et Tristan da Cunha',
    'pt/SH': 'Santa Helena, Ascensão e Tristão da Cunha',
    'pt/UM': 'Ilhas Menores Distantes dos Estados Unidos',
    'pt/VI': 'Ilhas Virgens dos Estados Unidos',
  },
  'the name of the French community, which is about the Antarctic too': {
    'es/TF': 'Tierras Australes y Antárticas Francesas',
    'fr/TF': 'Terres australes et antarctiques françaises',
    'pt/TF': 'Terras Austrais e Antárticas Francesas',
  },
  'the UN name': {
    'en/CV': 'Cabo Verde',
    'es/ML': 'Malí',
    'fr/KG': 'Kirghizistan',
    'fr/LR': 'Libéria',
    'fr/NG': 'Nigéria',
  },
  'the usual name, where the reference has a more formal or a local one': {
    'de/BN': 'Brunei',
    'de/CI': 'Elfenbeinküste',
    'de/CV': 'Kap Verde',
    'de/MD': 'Moldau',
    'de/TL': 'Osttimor',
    'en/VA': 'Vatican',
    'es/CI': 'Costa de Marfil',
    'es/MM': 'Birmania',
    'es/TL': 'Timor Oriental',
    'fr/GF': 'Guyane',
    'fr/MM': 'Birmanie',
    'fr/VA': 'Vatican',
    'fr/VN': 'Vietnam',
    'pt/CI': 'Costa do Marfim',
    'pt/VA': 'Vaticano',
  },
  'another name, as common': {
    'fr/FK': 'Îles Falkland',
  },
  'another usual spelling, the one of the reference being accepted too': {
    'de/AX': 'Åland',
    'en/AX': 'Åland',
    'es/AX': 'Islas Åland',
    'es/GG': 'Guernsey',
    'es/GS': 'Islas Georgias del Sur y Sandwich del Sur',
    'fr/PN': 'Pitcairn',
    'pt/AX': 'Ilhas Åland',
    'pt/BD': 'Bangladesh',
    'pt/BS': 'Bahamas',
    'pt/DJ': 'Djibuti',
    'pt/GG': 'Guernsey',
    'pt/GU': 'Guam',
    'pt/KW': 'Kuwait',
    'pt/LI': 'Liechtenstein',
    'pt/LK': 'Sri Lanka',
    'pt/NU': 'Niue',
    'pt/SC': 'Seychelles',
    'pt/UZ': 'Uzbequistão',
  },
  'the French name, not shortened': {
    'de/BL': 'Saint-Barthélemy',
    'de/MF': 'Saint-Martin',
    'de/PM': 'Saint-Pierre und Miquelon',
  },
  'not to be mistaken for the other Guineas': {
    'pt/GN': 'Guiné-Conacri',
  },
};

// The other accepted answers and the capitals are not in the reference: nothing checks them here.
describe('names of the countries, against the Unicode CLDR', () => {
  it('has a reference for every country', () => {
    expect(countries.filter(({ names }) => names.length === 0).map(({ key }) => key)).toEqual([]);
  });

  it('accepts every name of the reference typed letter by letter, except those listed', () => {
    const isAccepted = (country: (typeof countries)[number], name: string) => {
      const game = newTimeTrial([country.territory]);
      return [...name].some((_, end) => enterText(game, name.slice(0, end + 1), 0).game.found.length > 0);
    };
    const refused = countries.filter((country) => !country.names.every((name) => isAccepted(country, name)));
    expect(new Set(refused.map(({ key }) => key))).toEqual(new Set(Object.values(REFUSED).flat()));
  });

  it('displays a name of the reference, except those listed', () => {
    const others = countries.filter(({ territory, names }) =>
      !names.some((name) => [name, plain(name)].some((form) => written(form) === written(territory.name))));
    const displayed = others.map(({ key, territory }): [string, string] => [key, territory.name]);
    const expected = Object.values(DISPLAYED_OTHERWISE).flatMap((names) => Object.entries(names));
    expect(displayed.sort(byKey)).toEqual(expected.sort(byKey));
  });
});
