// Finds the position of each capital in Wikidata (CC0) and writes `data/capital-positions.yaml`.
// Usage: npm run capitals:locate
/* global fetch */
import { readFileSync, writeFileSync } from 'node:fs';
import { URL, URLSearchParams } from 'node:url';
import { parse } from 'yaml';

const DATA = new URL('../data/', import.meta.url);
const TERRITORIES = ['france', 'japan', 'world'];

/** Capitals that Wikidata names or records differently, by the identifier of the city: every city our name of the capital gives. */
const CITIES = {
  BI: ['Q167551', 'Q3854'], // Gitega and Bujumbura, the economic capital
  CG: ['Q3844', 'Q223920'], // Brazzaville and Pointe-Noire, the economic capital
  CI: ['Q3768', 'Q1515'], // Yamoussoukro and Abidjan, the economic capital
  NL: ['Q727', 'Q36600'], // Amsterdam and The Hague, the seat of government
  EH: 'Q47837', // Laâyoune
  FK: 'Q12245', // Stanley, "Port Stanley"
  'FR-75': 'Q90', // Paris, a city that is its own department
  'FR-976': 'Q846048', // Dzaoudzi, the chief town of our list; Mamoudzou has the prefecture
  'FR-91': 'Q57782245', // Évry, now part of Évry-Courcouronnes
  PW: 'Q515229', // Ngerulmud, the seat of government in the state of Melekeok
  SJ: 'Q25923', // Longyearbyen
  VA: 'Q237' // Vatican City, "Vatican" in the names of Wikidata
};

const capitals = property => `
  SELECT ?code ?city ?label ?position WHERE {
    ?place wdt:${property} ?code; p:P36 ?statement.
    ${property === 'P300' ? "FILTER(STRSTARTS(?code, 'FR-') || STRSTARTS(?code, 'JP-'))" : ''}
    ?statement ps:P36 ?city; wikibase:rank ?rank.
    FILTER(?rank != wikibase:DeprecatedRank)
    FILTER NOT EXISTS { ?statement pq:P582 ?end }
    ?city wdt:P625 ?position; rdfs:label ?label.
    FILTER(LANG(?label) IN ('fr', 'en', 'de', 'es', 'pt'))
  }`;

const cities = `
  SELECT ?city ?label ?position WHERE {
    VALUES ?city { ${Object.values(CITIES).flat().map(id => `wd:${id}`).join(' ')} }
    ?city wdt:P625 ?position; rdfs:label ?label. FILTER(LANG(?label) = 'en')
  }`;

async function ask(query) {
  const response = await fetch(`https://query.wikidata.org/sparql?${new URLSearchParams({ query })}`,
    { headers: { Accept: 'application/sparql-results+json', 'User-Agent': 'geo-data-script/1.0' } });
  if (!response.ok) throw new Error(`Wikidata answered ${response.status}`);
  return (await response.json()).results.bindings.map(row => ({
    code: row.code?.value,
    city: row.city.value.split('/').pop(),
    label: row.label.value,
    position: row.position.value.match(/-?[\d.]+/g).map(value => +(+value).toFixed(3))
  }));
}

const lettersOf = name => name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}]/gu, '');

const [countries, regions, chosen] = await Promise.all([ask(capitals('P297')), ask(capitals('P300')), ask(cities)]);
const found = [...countries, ...regions];
const lines = [];
const unknown = [];
for (const { id, capital } of TERRITORIES.flatMap(name => parse(readFileSync(new URL(`territories/${name}.yaml`, DATA), 'utf8')))) {
  if (!capital) continue;
  const names = new Set(Object.values(capital).flat().map(lettersOf));
  const matches = CITIES[id]
    ? chosen.filter(({ city }) => [CITIES[id]].flat().includes(city))
    : found.filter(({ code, label }) => code === id && names.has(lettersOf(label)));
  const positions = new Map(matches.map(({ city, position }) => [city, position]));
  if (positions.size === 0) unknown.push(id);
  else lines.push(`${id === 'NO' ? "'NO'" : id}: [${[...positions].sort(([a], [b]) => a.localeCompare(b)).map(([, position]) => `[${position.join(', ')}]`).join(', ')}]`);
}

writeFileSync(new URL('capital-positions.yaml', DATA), `# Longitude and latitude of each capital, one pair per capital.
# Written by \`npm run capitals:locate\` from Wikidata (CC0): do not edit by hand.
${lines.join('\n')}
`);
console.log(`${lines.length} territories located. Without a position: ${unknown.join(', ')}`);
