import { Atlas } from './atlas.js';
import { LANGUAGES, type GeoData, type MapDefinition } from './schema.js';

/** Case, accents and punctuation never distinguish two answers. */
export function normalize(answer: string): string {
  return answer
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]/gu, '');
}

function duplicates(values: string[]): string[] {
  return [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
}

function hasParentCycle(atlas: Atlas, id: string): boolean {
  const seen = new Set<string>();
  for (let current: string | undefined = id; current; current = atlas.territory(current)?.parent) {
    if (seen.has(current)) return true;
    seen.add(current);
  }
  return false;
}

function ambiguousAnswers(atlas: Atlas, map: MapDefinition): string[] {
  const shared = new Set(map.sharedAnswers.map(normalize));
  return LANGUAGES.flatMap((language) => {
    const owners = new Map<string, Set<string>>();
    for (const territory of atlas.territoriesOf(map)) {
      for (const answer of atlas.answersOf(map, territory, language)) {
        const key = normalize(answer);
        owners.set(key, (owners.get(key) ?? new Set()).add(territory.id));
      }
    }
    return [...owners]
      .filter(([answer, ids]) => ids.size > 1 && !shared.has(answer))
      .map(([answer, ids]) => `"${answer}" (${language}) designates ${[...ids].join(', ')}`);
  });
}

function mapProblems(atlas: Atlas, map: MapDefinition): string[] {
  const owner = atlas.listOwner(map);
  if (!owner) return ['reuses the territories of a map that does not list any'];

  const tagIds = atlas.data.tags.tags.map((tag) => tag.id);
  const problems = [
    ...duplicates(owner.territories).map((id) => `lists ${id} twice`),
    ...owner.territories.filter((id) => !atlas.territory(id)).map((id) => `unknown territory ${id}`),
    ...map.tags.filter((tag) => !tagIds.includes(tag)).map((tag) => `unknown tag ${tag}`),
    ...ambiguousAnswers(atlas, map),
  ];
  if (!atlas.data.outlines[map.outline]) return [...problems, `unknown outline ${map.outline}`];

  for (const territory of atlas.territoriesOf(map)) {
    if (map.answer === 'capital' && !territory.capital) {
      problems.push(`${territory.id} has no capital`);
    }
    if (atlas.areasOf(map, territory).length === 0) {
      problems.push(`${territory.id} cannot be drawn`);
    }
  }
  return problems;
}

/** Returns every problem found, so that they can all be fixed at once. */
export function validate(data: GeoData): string[] {
  const atlas = new Atlas(data);
  const cyclic = data.territories.filter(({ id }) => hasParentCycle(atlas, id));
  const structural = [
    ...duplicates(data.territories.map(({ id }) => id)).map((id) => `territory ${id} is defined twice`),
    ...duplicates(data.maps.map(({ id }) => id)).map((id) => `map ${id} is defined twice`),
    ...data.territories
      .filter(({ parent }) => parent && !atlas.territory(parent))
      .map(({ id, parent }) => `territory ${id} has an unknown parent ${parent}`),
    ...cyclic.map(({ id }) => `territory ${id} is its own ancestor`),
  ];
  // Drawing follows parents: a cycle would make the next checks endless.
  if (cyclic.length > 0) return structural;
  return [
    ...structural,
    ...data.maps.flatMap((map) => mapProblems(atlas, map).map((problem) => `${map.id}: ${problem}`)),
  ];
}
