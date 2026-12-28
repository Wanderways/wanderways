// Redraws the outlines of France and Japan from open geographic data.
// Each group of territories keeps its place on the map: only the paths of `outlines/source/*.svg` change.
/* global fetch */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { capitalMarks } from './capital-marks.mjs';

const MAPSHAPER = 'mapshaper@0.6.102';
const SOURCES = fileURLToPath(new URL('../outlines/source/', import.meta.url));
const GITHUB = 'https://raw.githubusercontent.com';

/** Islands smaller than this, in square units of the map, are left out unless they are the whole territory. */
const SMALLEST_ISLAND = 0.1;

const overseas = (code, projection, box) => ({ codes: [code], projection, box });

const MAPS = [
  {
    // IGN Admin Express, Licence Ouverte
    file: 'france-departments.svg',
    url: `${GITHUB}/gregoiredavid/france-geojson/5d34ee6d0140c29f785fdb047d9329f1aab58833/departements-avec-outre-mer.geojson`,
    idOf: ({ code }) => `FR-${code}`,
    groups: [
      { codes: null, projection: '+proj=lcc +lat_1=44 +lat_2=49 +lat_0=46.5 +lon_0=3', box: [61, 4, 536, 487] },
      // Paris and its neighbours are too small to be clicked, so they are drawn apart.
      { codes: ['FR-75', 'FR-92', 'FR-93', 'FR-94'], projection: '+proj=lcc +lat_1=44 +lat_2=49 +lat_0=46.5 +lon_0=3', box: [13, 6, 69, 65] },
      { codes: ['FR-2A', 'FR-2B'], projection: '+proj=merc', box: [530, 441, 572, 533] },
      overseas('FR-971', '+proj=merc', [21, 501, 48, 525]),
      overseas('FR-972', '+proj=merc', [73, 499, 100, 527]),
      overseas('FR-973', '+proj=merc', [126, 498, 152, 528]),
      overseas('FR-974', '+proj=merc', [176, 500, 206, 526]),
      overseas('FR-976', '+proj=merc', [233, 499, 254, 528])
    ]
  },
  {
    // Natural Earth, public domain
    file: 'japan-prefectures.svg',
    url: `${GITHUB}/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson/ne_10m_admin_1_states_provinces.geojson`,
    idOf: ({ iso_a2, iso_3166_2 }) => iso_a2 === 'JP' ? iso_3166_2 : undefined,
    correct: correctJapan,
    groups: [{ codes: null, projection: '+proj=eqc +lat_ts=34', box: [0, 0, 470.4, 540] }]
  }
];

/** The Amami islands belong to Kagoshima, not Okinawa. Minamitorishima is too far to fit on the map. */
function correctJapan(polygonsById) {
  const isAmami = ([ring]) => ring.every(([lon, lat]) => lon > 128.3 && lon < 131 && lat > 27);
  const okinawa = polygonsById.get('JP-47');
  polygonsById.get('JP-46').push(...okinawa.filter(isAmami));
  polygonsById.set('JP-47', okinawa.filter(polygon => !isAmami(polygon)));
  polygonsById.set('JP-13', polygonsById.get('JP-13').filter(([ring]) => ring.every(([lon]) => lon < 150)));
}

const polygonsOf = ({ type, coordinates }) => type === 'Polygon' ? [coordinates] : coordinates;

async function readPolygons({ url, idOf, correct }) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const { features } = await response.json();
  const polygonsById = new Map();
  for (const { properties, geometry } of features) {
    const id = idOf(properties);
    if (id) polygonsById.set(id, [...(polygonsById.get(id) ?? []), ...polygonsOf(geometry)]);
  }
  correct?.(polygonsById);
  return polygonsById;
}

/** Projects and simplifies territories together, so that their common borders still match. */
function simplify(polygonsById, { projection, box: [left, top, right, bottom] }) {
  const folder = mkdtempSync(join(tmpdir(), 'outlines-'));
  const input = join(folder, 'input.json');
  const output = join(folder, 'output.json');
  const features = [...polygonsById].map(([id, coordinates]) =>
    ({ type: 'Feature', properties: { id }, geometry: { type: 'MultiPolygon', coordinates } }));
  writeFileSync(input, JSON.stringify({ type: 'FeatureCollection', features }));
  execFileSync('npx', ['--yes', MAPSHAPER, input, 'snap', '-proj', projection,
    '-simplify', `resolution=${Math.round(right - left)}x${Math.round(bottom - top)}`, 'keep-shapes',
    '-o', output, 'format=geojson', 'gj2008'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const result = JSON.parse(readFileSync(output, 'utf8'));
  rmSync(folder, { recursive: true });
  return new Map(result.features.map(({ properties, geometry }) => [properties.id, polygonsOf(geometry)]));
}

/** Scales the group to its box, centred, with the north up. */
function placeIn([left, top, right, bottom], points) {
  const bounds = axis => points.reduce(([min, max], point) => [Math.min(min, point[axis]), Math.max(max, point[axis])], [Infinity, -Infinity]);
  const [[west, east], [south, north]] = [bounds(0), bounds(1)];
  const scale = Math.min((right - left) / (east - west), (bottom - top) / (north - south));
  const middle = [(left + right) / 2, (top + bottom) / 2];
  return ([x, y]) => [middle[0] + (x - (west + east) / 2) * scale, middle[1] - (y - (south + north) / 2) * scale];
}

const areaOf = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = ring[(i + 1) % ring.length];
  return sum + x * nextY - nextX * y;
}, 0)) / 2;

function pathOf(polygons, place) {
  const placed = polygons
    .map(rings => rings.map(ring => ring.slice(0, -1).map(place)))
    .sort(([a], [b]) => areaOf(b) - areaOf(a));
  return placed
    .filter(([outer], index) => index === 0 || areaOf(outer) >= SMALLEST_ISLAND)
    .flat()
    .map(ring => `M${ring.map(point => point.map(value => +value.toFixed(1)).join(',')).join('L')}Z`)
    .join('');
}

for (const map of MAPS) {
  const polygonsById = await readPolygons(map);
  const apart = new Set(map.groups.flatMap(({ codes }) => codes ?? []));
  const paths = new Map();
  const marks = [];
  for (const group of map.groups) {
    const members = new Map([...polygonsById].filter(([id]) => group.codes ? group.codes.includes(id) : !apart.has(id)));
    const simplified = simplify(members, group);
    const place = placeIn(group.box, [...simplified.values()].flat(3));
    for (const [id, polygons] of simplified) paths.set(id, pathOf(polygons, place));
    marks.push(...capitalMarks([...simplified.keys()], MAPSHAPER, group.projection, place));
  }

  const svg = readFileSync(SOURCES + map.file, 'utf8').replace(/^ *<circle class="capital".*\n/gm, '');
  const drawn = new Set();
  const redrawn = svg.replace(/(<path[^>]*\bid="([^"]+)"[^>]*\sd=")[^"]*"/g, (path, start, id) => {
    if (!paths.has(id)) return path;
    drawn.add(id);
    return `${start}${paths.get(id)}"`;
  });
  const missing = [...paths.keys()].filter(id => !drawn.has(id));
  if (missing.length) throw new Error(`${map.file} has no path for ${missing.join(', ')}`);
  const end = redrawn.lastIndexOf('    </g>');
  writeFileSync(SOURCES + map.file, `${redrawn.slice(0, end)}${marks.join('\n')}\n${redrawn.slice(end)}`);
  console.log(`${map.file}: ${drawn.size} territories drawn`);
}
