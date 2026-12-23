import { Atlas } from './atlas.js';
import type { ExportedMap, MapSummary } from './contract.js';
import { LANGUAGES, type GeoData, type Language, type MapDefinition } from './schema.js';

function exportMap(atlas: Atlas, map: MapDefinition, language: Language): ExportedMap {
  const territories = atlas.territoriesOf(map).map((territory) => ({
    id: territory.id,
    name: territory.name[language][0],
    capital: territory.capital?.[language][0],
    parent: territory.parent,
    answers: atlas.answersOf(map, territory, language),
    areas: atlas.areasOf(map, territory),
  }));
  return {
    id: map.id,
    slug: map.slug[language],
    slugs: map.slug,
    group: map.group,
    answer: map.answer,
    outline: map.outline,
    name: map.name[language],
    description: map.description[language],
    tags: map.tags,
    territoryCount: territories.length,
    sources: atlas.listOwner(map)?.sources ?? [],
    territories,
  };
}

/** Files to write, by relative path: one catalogue and one file per map, named by its slug, for each language. */
export function exportFiles(data: GeoData): Record<string, unknown> {
  const atlas = new Atlas(data);
  const files: Record<string, unknown> = {};
  for (const language of LANGUAGES) {
    const catalogue: MapSummary[] = [];
    for (const map of data.maps) {
      const exported = exportMap(atlas, map, language);
      files[`${language}/maps/${exported.slug}.json`] = exported;
      const { territories, slugs, ...summary } = exported;
      if (map.listed) catalogue.push(summary);
    }
    files[`${language}/maps.json`] = catalogue;
  }
  return files;
}
