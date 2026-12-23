import { Atlas } from './atlas.js';
import { LANGUAGES, type GeoData, type Language, type MapDefinition } from './schema.js';

export interface MapSummary {
  id: string;
  group: string;
  answer: 'name' | 'capital';
  outline: string;
  name: string;
  description: string;
  tags: string[];
  territoryCount: number;
  sources: { label: string; url: string }[];
}

export interface ExportedTerritory {
  id: string;
  name: string;
  capital?: string;
  /** Accepted answers, the first one being displayed. */
  answers: string[];
  /** Ids of the outline areas to colour. */
  areas: string[];
}

export interface ExportedMap extends MapSummary {
  territories: ExportedTerritory[];
}

function exportMap(atlas: Atlas, map: MapDefinition, language: Language): ExportedMap {
  const territories = atlas.territoriesOf(map).map((territory) => ({
    id: territory.id,
    name: territory.name[language][0],
    capital: territory.capital?.[language][0],
    answers: atlas.answersOf(map, territory, language),
    areas: atlas.areasOf(map, territory),
  }));
  return {
    id: map.id,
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

/** Files to write, by relative path: one catalogue and one file per map, for each language. */
export function exportFiles(data: GeoData): Record<string, unknown> {
  const atlas = new Atlas(data);
  const files: Record<string, unknown> = {};
  for (const language of LANGUAGES) {
    const maps = data.maps.map((map) => exportMap(atlas, map, language));
    files[`${language}/maps.json`] = maps.map(({ territories, ...summary }): MapSummary => summary);
    for (const map of maps) files[`${language}/maps/${map.id}.json`] = map;
  }
  return files;
}
