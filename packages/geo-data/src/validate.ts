import { spellingsOf } from '@wanderways/game-core';
import { Atlas } from './atlas.js';
import { LANGUAGES, type GeoData, type MapDefinition } from './schema.js';

/** The letters that designate an answer in the game, whatever its separators. */
function lettersOf(answer: string): string[] {
  return spellingsOf(answer).map(({ letters }) => letters);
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
  const shared = new Set(map.sharedAnswers.flatMap(lettersOf));
  return LANGUAGES.flatMap((language) => {
    const owners = new Map<string, Set<string>>();
    for (const territory of atlas.territoriesOf(map)) {
      for (const letters of atlas.answersOf(map, territory, language).flatMap(lettersOf)) {
        owners.set(letters, (owners.get(letters) ?? new Set()).add(territory.id));
      }
    }
    return [...owners]
      .filter(([answer, ids]) => ids.size > 1 && !shared.has(answer))
      .map(([answer, ids]) => `"${answer}" (${language}) designates ${[...ids].join(', ')}`);
  });
}

function sectorProblems(atlas: Atlas, owner: Extract<MapDefinition, { territories: string[] }>): string[] {
  if (!owner.sectors) return [];
  const { others, last = [] } = owner.sectors;
  const territories = atlas.territoriesOf(owner);
  const orphans = territories.filter(({ parent }) => !parent);
  return [
    ...(others ? [] : orphans.map(({ id }) => `${id} has no parent, so no sector`)),
    ...(others && orphans.length === 0 ? ['names a sector for territories without a parent, but has none'] : []),
    ...last.filter((id) => !territories.some(({ parent }) => parent === id)).map((id) => `puts ${id} last, which is not one of its sectors`),
  ];
}

function mapProblems(atlas: Atlas, map: MapDefinition): string[] {
  const owner = atlas.listOwner(map);
  if (!owner) return ['reuses the territories of a map that does not list any'];

  const tagIds = atlas.data.tags.tags.map((tag) => tag.id);
  const groupIds = atlas.data.mapGroups.map((group) => group.id);
  const problems = [
    ...(groupIds.includes(map.group) ? [] : [`unknown group ${map.group}`]),
    ...duplicates(owner.territories).map((id) => `lists ${id} twice`),
    ...owner.territories.filter((id) => !atlas.territory(id)).map((id) => `unknown territory ${id}`),
    ...map.tags.filter((tag) => !tagIds.includes(tag)).map((tag) => `unknown tag ${tag}`),
    ...ambiguousAnswers(atlas, map),
  ];
  if (map === owner) problems.push(...sectorProblems(atlas, owner));
  const lender = atlas.data.maps.find(({ id }) => id === map.photosFrom);
  if (map.photosFrom && (!lender || lender.photosFrom)) problems.push(`has no photos: ${map.photosFrom} has none of its own`);
  if (!atlas.data.outlines[map.outline]) return [...problems, `unknown outline ${map.outline}`];

  const drawable = atlas.data.outlines[map.outline] ?? [];
  problems.push(
    ...Object.keys(owner.attached ?? {})
      .filter((id) => !owner.territories.includes(id))
      .map((id) => `attaches areas to ${id}, which it does not list`),
    ...Object.values(owner.attached ?? {})
      .flat()
      .filter((area) => !drawable.includes(area))
      .map((area) => `attaches ${area}, which is not drawn`),
    ...duplicates([...new Set(atlas.territoriesOf(map))].flatMap((territory) => atlas.areasOf(map, territory))).map(
      (area) => `area ${area} belongs to several territories`,
    ),
  );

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
    ...duplicates(data.mapGroups.map(({ id }) => id)).map((id) => `group ${id} is defined twice`),
    // Groups and maps share the same section of the site.
    ...LANGUAGES.flatMap((language) =>
      duplicates([...data.maps, ...data.mapGroups].map(({ slug }) => slug[language])).map(
        (slug) => `slug ${slug} (${language}) is used twice`,
      ),
    ),
    ...data.mapGroups
      .filter(({ id }) => !data.maps.some((map) => map.group === id && map.listed))
      .map(({ id }) => `group ${id} has no listed map`),
    ...data.mapGroups.flatMap(({ id, lists }) => {
      const listed = data.maps.filter((map) => map.group === id && map.listed);
      const owners = [...new Set(listed.flatMap((map) => atlas.listOwner(map) ?? []))];
      const ids = owners.map((owner) => owner.id);
      const order = lists && (lists.length !== ids.length || ids.some((list) => !lists.includes(list)))
        ? [`group ${id} orders ${lists.join(', ')}, but its lists are ${ids.join(', ')}`] : [];
      if (owners.length < 2) return order;
      return [
        ...order,
        ...owners.filter(({ list }) => !list).map((owner) => `group ${id} has several lists: ${owner.id} needs a name for its own`),
        ...LANGUAGES.flatMap((language) =>
          duplicates(owners.flatMap(({ list }) => list?.[language] ?? [])).map((name) => `group ${id} has two lists named ${name} (${language})`),
        ),
      ];
    }),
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
