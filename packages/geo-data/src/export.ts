import { Atlas } from './atlas.js';
import type { ExportedMap, ExportedMapGroup, MapSummary } from './contract.js';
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
  const owner = atlas.listOwner(map);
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
    sources: owner?.sources ?? [],
    list: owner?.list && { id: owner.id, name: owner.list[language] },
    photosFrom: map.photosFrom,
    territories,
  };
}

/**
 * Names first, then capitals. Among them, the lists in the order of the group, or those with borrowed photos last.
 * The first map of a group is the one its page opens on.
 */
function inOrder(maps: MapSummary[], lists: string[] = []): MapSummary[] {
  const place = ({ list }: MapSummary) => lists.indexOf(list?.id ?? '');
  return [...maps].sort((a, b) =>
    Number(a.answer === 'capital') - Number(b.answer === 'capital') || place(a) - place(b) || Number(!!a.photosFrom) - Number(!!b.photosFrom));
}

function exportGroups(data: GeoData, catalogue: MapSummary[], language: Language): ExportedMapGroup[] {
  return data.mapGroups.map((group) => ({
    id: group.id,
    kind: group.kind,
    slug: group.slug[language],
    slugs: group.slug,
    name: group.name[language],
    description: group.description[language],
    note: group.note?.[language],
    flag: group.flag,
    maps: inOrder(catalogue.filter((map) => map.group === group.id), group.lists),
  }));
}

/**
 * Files to write, by relative path, for each language: the catalogue of listed maps,
 * the map groups, and one file per map, named by its slug.
 */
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
    files[`${language}/map-groups.json`] = exportGroups(data, catalogue, language);
  }
  return files;
}
