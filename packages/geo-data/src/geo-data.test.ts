import { enterText, newTimeTrial, spellingsOf, type TimeTrial } from '@wanderways/game-core';
import { describe, expect, it } from 'vitest';
import type { ExportedMap, ExportedMapGroup, MapSummary } from './contract.js';
import { exportFiles } from './export.js';
import { loadGeoData } from './load.js';
import { M49_CONTINENTS } from './m49.fixture.js';
import { LANGUAGES, type Language } from './schema.js';
import { validate } from './validate.js';

const data = loadGeoData();
const files = exportFiles(data);
const exported = (language: Language, id: string) => {
  const slug = data.maps.find((map) => map.id === id)?.slug[language];
  return files[`${language}/maps/${slug}.json`] as ExportedMap;
};
const find = (map: ExportedMap, id: string) => map.territories.find((territory) => territory.id === id);

/** Types an answer letter by letter, in a field that empties as in the game. */
const typeLetters = (game: TimeTrial, answer: string) =>
  [...answer].reduce(
    ({ game, field }, letter) => {
      const { game: next, reaction } = enterText(game, field + letter, 0);
      return { game: next, field: reaction.type === 'none' ? field + letter : '' };
    },
    { game, field: '' },
  );

describe('published data', () => {
  it('is valid', () => {
    expect(validate(data)).toEqual([]);
  });

  it('contains the expected number of territories', () => {
    const counts = data.maps.map(({ id }) => [id, exported('fr', id).territoryCount]);
    expect(Object.fromEntries(counts)).toEqual({
      AFRICA_COUNTRIES_ISO3166: 60,
      AFRICA_COUNTRIES_ISO3166_CAPITAL: 60,
      AFRICA_COUNTRIES_UN: 54,
      AFRICA_COUNTRIES_UN_CAPITAL: 54,
      ASIA_COUNTRIES_ISO3166: 51,
      ASIA_COUNTRIES_ISO3166_CAPITAL: 51,
      ASIA_COUNTRIES_UN: 48,
      ASIA_COUNTRIES_UN_CAPITAL: 48,
      EUROPE_COUNTRIES_ISO3166: 52,
      EUROPE_COUNTRIES_ISO3166_CAPITAL: 52,
      EUROPE_COUNTRIES_UN: 44,
      EUROPE_COUNTRIES_UN_CAPITAL: 44,
      EUROPEAN_UNION: 27,
      EUROPEAN_UNION_CAPITAL: 27,
      FRANCE_DEPARTMENTS: 101,
      FRANCE_DEPARTMENTS_CAPITAL: 101,
      FRANCE_REGIONS: 13,
      FRANCE_REGIONS_CAPITAL: 13,
      JAPAN_PREFECTURES: 47,
      JAPAN_PREFECTURES_CAPITAL: 47,
      JAPAN_REGIONS: 9,
      JAPAN_REGIONS_CAPITAL: 9,
      NORTH_AMERICA_COUNTRIES_ISO3166: 41,
      NORTH_AMERICA_COUNTRIES_ISO3166_CAPITAL: 41,
      NORTH_AMERICA_COUNTRIES_UN: 23,
      NORTH_AMERICA_COUNTRIES_UN_CAPITAL: 23,
      OCEANIA_COUNTRIES_ISO3166: 29,
      OCEANIA_COUNTRIES_ISO3166_CAPITAL: 29,
      OCEANIA_COUNTRIES_UN: 14,
      OCEANIA_COUNTRIES_UN_CAPITAL: 14,
      SCHENGEN_AREA: 29,
      SCHENGEN_AREA_CAPITAL: 29,
      SOUTH_AMERICA_COUNTRIES_ISO3166: 16,
      SOUTH_AMERICA_COUNTRIES_ISO3166_CAPITAL: 16,
      SOUTH_AMERICA_COUNTRIES_UN: 12,
      SOUTH_AMERICA_COUNTRIES_UN_CAPITAL: 12,
      WORLD_COUNTRIES_ISO3166: 250,
      WORLD_COUNTRIES_ISO3166_CAPITAL: 250,
      WORLD_COUNTRIES_UN: 195,
      WORLD_COUNTRIES_UN_CAPITAL: 195,
    });
  });

  it('places every country in its continent of the UN geoscheme', () => {
    const expected = new Map(Object.entries(M49_CONTINENTS).flatMap(([continent, ids]) => ids.map((id) => [id, continent])));
    // The UN geoscheme has no continent for these three (docs/adr/0008-cartes-des-continents.md).
    expected.set('TW', 'ASIA').set('XK', 'EUROPE').set('AQ', 'ANTARCTICA');
    const countries = exported('fr', 'WORLD_COUNTRIES_ISO3166').territories;
    expect(countries.map(({ id, parent }) => [id, parent])).toEqual(countries.map(({ id }) => [id, expected.get(id)]));
  });

  it.each(['WORLD_COUNTRIES_UN', 'WORLD_COUNTRIES_UN_CAPITAL'])('attaches every remote area to a country on %s, or leaves it neutral', (id) => {
    const map = exported('fr', id);
    expect(find(map, 'DK')?.areas).toEqual(['DK', 'FO', 'GL']);
    const used = map.territories.flatMap(({ areas }) => areas);
    const neutral = (data.outlines['world-country-iso'] ?? []).filter((area) => !used.includes(area));
    expect(neutral.sort()).toEqual(['AQ', 'EH', 'FK', 'GI', 'GS']);
  });

  it('attaches nothing on the ISO map, where every area is a territory', () => {
    expect(exported('fr', 'WORLD_COUNTRIES_ISO3166').territories.every(({ id, areas }) => areas.join() === id)).toBe(true);
  });

  it('splits the lists of the world, the departments and the prefectures, and no other', () => {
    const sectors = (language: Language, id: string) => exported(language, id).sectors?.map(({ name, territories }) => `${name} ${territories.length}`);
    expect(data.maps.map(({ id }) => id).filter((id) => sectors('fr', id)).sort()).toEqual(
      ['FRANCE_DEPARTMENTS', 'JAPAN_PREFECTURES', 'WORLD_COUNTRIES_ISO3166', 'WORLD_COUNTRIES_UN'].flatMap((id) => [id, `${id}_CAPITAL`]),
    );
    expect(sectors('fr', 'WORLD_COUNTRIES_UN')).toEqual(['Afrique 54', 'Amérique du Nord 23', 'Amérique du Sud 12', 'Asie 48', 'Europe 44', 'Océanie 14']);
    expect(sectors('en', 'WORLD_COUNTRIES_ISO3166')?.map((sector) => sector.replace(/ \d+$/, ''))).toEqual(
      ['Africa', 'Asia', 'Europe', 'North America', 'Oceania', 'South America', 'Antarctica']);
    // Alphabetical, whatever the accents.
    expect(sectors('fr', 'FRANCE_DEPARTMENTS')?.slice(-7)).toEqual(
      ['Île-de-France 8', 'Normandie 5', 'Nouvelle-Aquitaine 12', 'Occitanie 13', 'Pays de la Loire 5', "Provence-Alpes-Côte d'Azur 6", 'Outre-mer 5']);
    for (const { id } of data.maps) {
      const map = exported('fr', id);
      if (map.sectors) expect(map.sectors.flatMap(({ territories }) => territories).sort()).toEqual(map.territories.map((territory) => territory.id).sort());
    }
  });

  it.each(['EUROPE', 'AFRICA', 'SOUTH_AMERICA', 'ASIA', 'NORTH_AMERICA', 'OCEANIA'])('lists all the UN countries of %s', (continent) => {
    const world = exported('fr', 'WORLD_COUNTRIES_UN').territories.filter(({ parent }) => parent === continent);
    const countries = exported('fr', `${continent}_COUNTRIES_UN`).territories;
    expect(countries.map(({ id }) => id).sort()).toEqual(world.map(({ id }) => id).sort());
  });

  it.each(['EUROPE', 'AFRICA', 'SOUTH_AMERICA', 'ASIA', 'NORTH_AMERICA', 'OCEANIA'])('lists all the ISO 3166 countries of %s, each with its own area', (continent) => {
    const world = exported('fr', 'WORLD_COUNTRIES_ISO3166').territories.filter(({ parent }) => parent === continent);
    const { territories } = exported('fr', `${continent}_COUNTRIES_ISO3166`);
    expect(territories.map(({ id }) => id).sort()).toEqual(world.map(({ id }) => id).sort());
    expect(territories.every(({ id, areas }) => areas.join() === id)).toBe(true);
  });

  it('follows the official lists of the European Union and of the Schengen area, which differ', () => {
    const ids = (map: string) => exported('fr', map).territories.map(({ id }) => id);
    const [union, schengen, europe] = [ids('EUROPEAN_UNION'), ids('SCHENGEN_AREA'), ids('EUROPE_COUNTRIES_UN')];
    expect(union.filter((id) => !schengen.includes(id)).sort()).toEqual(['CY', 'IE']);
    expect(schengen.filter((id) => !union.includes(id)).sort()).toEqual(['CH', 'IS', 'LI', 'NO']);
    // Cyprus is in Asia for the UN (docs/adr/0008-cartes-des-continents.md).
    expect([...union, ...schengen].filter((id) => !europe.includes(id))).toEqual(['CY']);
  });

  it('lists every map but those of regions', () => {
    const listed = (files['fr/maps.json'] as MapSummary[]).map(({ id }) => id);
    expect(listed).toHaveLength(36);
    expect(listed.filter((id) => id.includes('REGIONS'))).toEqual([]);
  });

  it('keeps the published addresses', () => {
    const addresses = (language: Language) => (files[`${language}/maps.json`] as MapSummary[]).map(({ slug }) => slug);
    expect(addresses('fr')).toMatchInlineSnapshot(`
      [
        "capitales-d-afrique-iso-3166",
        "pays-d-afrique-iso-3166",
        "capitales-d-afrique-onu",
        "pays-d-afrique-onu",
        "capitales-d-asie-iso-3166",
        "pays-d-asie-iso-3166",
        "capitales-d-asie-onu",
        "pays-d-asie-onu",
        "capitales-d-europe-iso-3166",
        "pays-d-europe-iso-3166",
        "capitales-d-europe-onu",
        "pays-d-europe-onu",
        "union-europeenne-capitales",
        "union-europeenne",
        "espace-schengen-capitales",
        "espace-schengen",
        "chefs-lieux-departements-francais",
        "departements-francais",
        "capitales-prefectures-japon",
        "prefectures-japon",
        "capitales-d-amerique-du-nord-iso-3166",
        "pays-d-amerique-du-nord-iso-3166",
        "capitales-d-amerique-du-nord-onu",
        "pays-d-amerique-du-nord-onu",
        "capitales-d-oceanie-iso-3166",
        "pays-d-oceanie-iso-3166",
        "capitales-d-oceanie-onu",
        "pays-d-oceanie-onu",
        "capitales-d-amerique-du-sud-iso-3166",
        "pays-d-amerique-du-sud-iso-3166",
        "capitales-d-amerique-du-sud-onu",
        "pays-d-amerique-du-sud-onu",
        "capitales-du-monde-iso-3166",
        "pays-du-monde-iso-3166",
        "capitales-du-monde-onu",
        "pays-du-monde-onu",
      ]
    `);
    expect(addresses('en')).toMatchInlineSnapshot(`
      [
        "capitals-of-africa-iso-3166",
        "countries-of-africa-iso-3166",
        "capitals-of-africa-un",
        "countries-of-africa-un",
        "capitals-of-asia-iso-3166",
        "countries-of-asia-iso-3166",
        "capitals-of-asia-un",
        "countries-of-asia-un",
        "capitals-of-europe-iso-3166",
        "countries-of-europe-iso-3166",
        "capitals-of-europe-un",
        "countries-of-europe-un",
        "european-union-capitals",
        "european-union",
        "schengen-area-capitals",
        "schengen-area",
        "french-department-capitals",
        "french-departments",
        "japan-prefecture-capitals",
        "japan-prefectures",
        "capitals-of-north-america-iso-3166",
        "countries-of-north-america-iso-3166",
        "capitals-of-north-america-un",
        "countries-of-north-america-un",
        "capitals-of-oceania-iso-3166",
        "countries-of-oceania-iso-3166",
        "capitals-of-oceania-un",
        "countries-of-oceania-un",
        "capitals-of-south-america-iso-3166",
        "countries-of-south-america-iso-3166",
        "capitals-of-south-america-un",
        "countries-of-south-america-un",
        "world-capitals-iso-3166",
        "world-countries-iso-3166",
        "world-capitals-un",
        "world-countries-un",
      ]
    `);
    expect(addresses('de')).toMatchInlineSnapshot(`
      [
        "hauptstaedte-afrikas-iso-3166",
        "laender-afrikas-iso-3166",
        "hauptstaedte-afrikas-un",
        "laender-afrikas-un",
        "hauptstaedte-asiens-iso-3166",
        "laender-asiens-iso-3166",
        "hauptstaedte-asiens-un",
        "laender-asiens-un",
        "hauptstaedte-europas-iso-3166",
        "laender-europas-iso-3166",
        "hauptstaedte-europas-un",
        "laender-europas-un",
        "europaeische-union-hauptstaedte",
        "europaeische-union",
        "schengen-raum-hauptstaedte",
        "schengen-raum",
        "hauptstaedte-franzoesische-departements",
        "franzoesische-departements",
        "hauptstaedte-japanische-praefekturen",
        "japanische-praefekturen",
        "hauptstaedte-nordamerikas-iso-3166",
        "laender-nordamerikas-iso-3166",
        "hauptstaedte-nordamerikas-un",
        "laender-nordamerikas-un",
        "hauptstaedte-ozeaniens-iso-3166",
        "laender-ozeaniens-iso-3166",
        "hauptstaedte-ozeaniens-un",
        "laender-ozeaniens-un",
        "hauptstaedte-suedamerikas-iso-3166",
        "laender-suedamerikas-iso-3166",
        "hauptstaedte-suedamerikas-un",
        "laender-suedamerikas-un",
        "hauptstaedte-der-welt-iso-3166",
        "laender-der-welt-iso-3166",
        "hauptstaedte-der-welt-un",
        "laender-der-welt-un",
      ]
    `);
    expect(addresses('es')).toMatchInlineSnapshot(`
      [
        "capitales-de-africa-iso-3166",
        "paises-de-africa-iso-3166",
        "capitales-de-africa-onu",
        "paises-de-africa-onu",
        "capitales-de-asia-iso-3166",
        "paises-de-asia-iso-3166",
        "capitales-de-asia-onu",
        "paises-de-asia-onu",
        "capitales-de-europa-iso-3166",
        "paises-de-europa-iso-3166",
        "capitales-de-europa-onu",
        "paises-de-europa-onu",
        "union-europea-capitales",
        "union-europea",
        "espacio-schengen-capitales",
        "espacio-schengen",
        "capitales-departamentos-franceses",
        "departamentos-franceses",
        "capitales-prefecturas-japon",
        "prefecturas-japon",
        "capitales-de-america-del-norte-iso-3166",
        "paises-de-america-del-norte-iso-3166",
        "capitales-de-america-del-norte-onu",
        "paises-de-america-del-norte-onu",
        "capitales-de-oceania-iso-3166",
        "paises-de-oceania-iso-3166",
        "capitales-de-oceania-onu",
        "paises-de-oceania-onu",
        "capitales-de-america-del-sur-iso-3166",
        "paises-de-america-del-sur-iso-3166",
        "capitales-de-america-del-sur-onu",
        "paises-de-america-del-sur-onu",
        "capitales-del-mundo-iso-3166",
        "paises-del-mundo-iso-3166",
        "capitales-del-mundo-onu",
        "paises-del-mundo-onu",
      ]
    `);
    expect(addresses('pt')).toMatchInlineSnapshot(`
      [
        "capitais-de-africa-iso-3166",
        "paises-de-africa-iso-3166",
        "capitais-de-africa-onu",
        "paises-de-africa-onu",
        "capitais-da-asia-iso-3166",
        "paises-da-asia-iso-3166",
        "capitais-da-asia-onu",
        "paises-da-asia-onu",
        "capitais-da-europa-iso-3166",
        "paises-da-europa-iso-3166",
        "capitais-da-europa-onu",
        "paises-da-europa-onu",
        "uniao-europeia-capitais",
        "uniao-europeia",
        "espaco-schengen-capitais",
        "espaco-schengen",
        "capitais-departamentos-franceses",
        "departamentos-franceses",
        "capitais-prefeituras-japao",
        "prefeituras-japao",
        "capitais-da-america-do-norte-iso-3166",
        "paises-da-america-do-norte-iso-3166",
        "capitais-da-america-do-norte-onu",
        "paises-da-america-do-norte-onu",
        "capitais-da-oceania-iso-3166",
        "paises-da-oceania-iso-3166",
        "capitais-da-oceania-onu",
        "paises-da-oceania-onu",
        "capitais-da-america-do-sul-iso-3166",
        "paises-da-america-do-sul-iso-3166",
        "capitais-da-america-do-sul-onu",
        "paises-da-america-do-sul-onu",
        "capitais-do-mundo-iso-3166",
        "paises-do-mundo-iso-3166",
        "capitais-do-mundo-onu",
        "paises-do-mundo-onu",
      ]
    `);
  });

  it('presents the listed maps of each group, those asking for names first', () => {
    const groups = files['fr/map-groups.json'] as ExportedMapGroup[];
    expect(groups.map(({ slug, maps }) => [slug, maps.map(({ id }) => id)])).toEqual([
      ['france', ['FRANCE_DEPARTMENTS', 'FRANCE_DEPARTMENTS_CAPITAL']],
      ['japon', ['JAPAN_PREFECTURES', 'JAPAN_PREFECTURES_CAPITAL']],
      ['monde', [
        'WORLD_COUNTRIES_UN', 'WORLD_COUNTRIES_ISO3166', 'WORLD_COUNTRIES_UN_CAPITAL', 'WORLD_COUNTRIES_ISO3166_CAPITAL',
      ]],
      ['europe', [
        'EUROPE_COUNTRIES_UN', 'EUROPEAN_UNION', 'SCHENGEN_AREA', 'EUROPE_COUNTRIES_ISO3166',
        'EUROPE_COUNTRIES_UN_CAPITAL', 'EUROPEAN_UNION_CAPITAL', 'SCHENGEN_AREA_CAPITAL', 'EUROPE_COUNTRIES_ISO3166_CAPITAL',
      ]],
      ['afrique', [
        'AFRICA_COUNTRIES_UN', 'AFRICA_COUNTRIES_ISO3166', 'AFRICA_COUNTRIES_UN_CAPITAL', 'AFRICA_COUNTRIES_ISO3166_CAPITAL',
      ]],
      ['amerique-du-sud', [
        'SOUTH_AMERICA_COUNTRIES_UN', 'SOUTH_AMERICA_COUNTRIES_ISO3166', 'SOUTH_AMERICA_COUNTRIES_UN_CAPITAL', 'SOUTH_AMERICA_COUNTRIES_ISO3166_CAPITAL',
      ]],
      ['asie', [
        'ASIA_COUNTRIES_UN', 'ASIA_COUNTRIES_ISO3166', 'ASIA_COUNTRIES_UN_CAPITAL', 'ASIA_COUNTRIES_ISO3166_CAPITAL',
      ]],
      ['amerique-du-nord', [
        'NORTH_AMERICA_COUNTRIES_UN', 'NORTH_AMERICA_COUNTRIES_ISO3166', 'NORTH_AMERICA_COUNTRIES_UN_CAPITAL', 'NORTH_AMERICA_COUNTRIES_ISO3166_CAPITAL',
      ]],
      ['oceanie', [
        'OCEANIA_COUNTRIES_UN', 'OCEANIA_COUNTRIES_ISO3166', 'OCEANIA_COUNTRIES_UN_CAPITAL', 'OCEANIA_COUNTRIES_ISO3166_CAPITAL',
      ]],
    ]);
  });

  it.each(LANGUAGES)('lets a player win every listed map in %s, typing letter by letter', (language) => {
    // "Loiret" may need to be typed again after "Loire".
    const type = (game: TimeTrial, answer: string) => typeLetters(game, answer).game;

    for (const { slug } of files[`${language}/maps.json`] as MapSummary[]) {
      const { territories } = files[`${language}/maps/${slug}.json`] as ExportedMap;
      let game = newTimeTrial(territories);
      for (const { answers: [answer = ''] } of territories) game = type(type(game, answer), answer);
      expect(territories.length - game.found.length, slug).toBe(0);
      expect(game.status, slug).toBe('won');
    }
  });

  it.each(LANGUAGES)('leaves nothing in the field after a long name in %s, except the start of another answer', (language) => {
    for (const { slug } of files[`${language}/maps.json`] as MapSummary[]) {
      const { territories } = files[`${language}/maps/${slug}.json`] as ExportedMap;
      const starts = territories.flatMap(({ answers }) => answers.flatMap(spellingsOf)).map(({ letters }) => letters);
      let game = newTimeTrial(territories);
      const left = territories.flatMap(({ id, answers: [answer = ''] }) => {
        const typed = typeLetters(game, answer);
        game = typed.game;
        const letters = spellingsOf(typed.field)[0]?.letters;
        // Another territory found on the way: "Guinée" in "Guinée équatoriale", which is typed again in full,
        // and also "Jérusalem" or "Oranjestad" in the capitals of Palestine and of the Caribbean Netherlands.
        if (game.status !== 'playing' || game.found.at(-1) !== id || !letters) return [];
        return starts.some((start) => start.startsWith(letters)) ? [] : [`${answer}: ${typed.field}`];
      });
      expect(left, slug).toEqual([]);
    }
  }, 20_000);

  it('expects the capital on capital maps, for the same territory', () => {
    expect(find(exported('fr', 'FRANCE_DEPARTMENTS'), 'FR-23')?.answers).toEqual(['Creuse']);
    expect(find(exported('fr', 'FRANCE_DEPARTMENTS_CAPITAL'), 'FR-23')?.answers).toEqual(['Guéret']);
  });

  it.each(LANGUAGES)('expects Wake for the outlying islands of the United States in %s, and still accepts Johnston', (language) => {
    const { answers = [] } = find(exported(language, 'WORLD_COUNTRIES_ISO3166_CAPITAL'), 'UM') ?? {};
    expect(answers[0]).toMatch(/^Wake \(/);
    expect(answers).toContain('Wake');
    expect(answers.some((answer) => answer.includes('Johnston'))).toBe(true);
  });

  it.each(LANGUAGES)('accepts in %s a capital without the note in brackets that is displayed with it', (language) => {
    const stuck = exported(language, 'WORLD_COUNTRIES_ISO3166_CAPITAL').territories
      .filter(({ answers }) => answers[0]?.includes('(') && !answers.some((answer) => !answer.includes('(')));
    expect(stuck.map(({ id }) => id)).toEqual([]);
  });

  it.each(['WORLD_COUNTRIES_ISO3166', 'EUROPE_COUNTRIES_ISO3166'])('accepts Svalbard without Jan Mayen on %s', (map) => {
    for (const language of LANGUAGES) expect(find(exported(language, map), 'SJ')?.answers).toContain('Svalbard');
    expect(find(exported('de', map), 'SJ')?.answers).toContain('Spitzbergen');
    expect(find(exported('fr', map), 'SJ')?.name).toBe('Svalbard et Jan Mayen');
  });

  it('colours every department of a region', () => {
    expect(find(exported('fr', 'FRANCE_REGIONS'), 'FR-BRE')?.areas.sort()).toEqual([
      'FR-22', 'FR-29', 'FR-35', 'FR-56',
    ]);
  });

  it('translates capitals', () => {
    const capital = (language: Language, id: string) =>
      find(exported(language, 'WORLD_COUNTRIES_UN_CAPITAL'), id)?.answers[0];
    expect(capital('de', 'CH')).toBe('Bern');
    expect(capital('fr', 'PK')).toBe('Islamabad');
    expect(capital('es', 'ZA')).toBe('Pretoria');
    expect(capital('fr', 'UZ')).toBe('Tachkent');
  });
});
