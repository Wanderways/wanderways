// Draws the outlines of the continent maps from Natural Earth (docs/adr/0008-cartes-des-continents.md).
// Usage: npm run outlines:continents
/* global fetch */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { parse } from 'yaml';
import { capitalMarks } from './capital-marks.mjs';

const MAPSHAPER = 'mapshaper@0.6.102';
/** The npm running this script, by its full path: nothing is looked up in the PATH. */
const NPM = process.env.npm_execpath;
if (!NPM) throw new Error('Run this script with npm run outlines:continents');
const PACKAGE = new URL('../', import.meta.url);
// Natural Earth, public domain. The `iso` variant follows the ISO list of countries: it does not separate Kosovo
// from Serbia nor the north of Cyprus from Cyprus, and gives Crimea to nobody.
const NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson';

const WIDTH = 1000;
/** Territories smaller than this, in units of the map, get a dotted circle to be seen and clicked. */
const TINY = 9;
const CIRCLE = 10;
const DOT = 1.5;
/** Islands smaller than this, in square units of the map, are left out unless they are the whole territory. */
const SMALLEST_ISLAND = 0.3;

/** Disputed areas missing from the `iso` variant, and the country the UN attributes them to. */
const DISPUTED = {
  // UN General Assembly, resolution 68/262, Territorial integrity of Ukraine: https://undocs.org/A/RES/68/262
  Crimea: 'UA'
};

const CONTINENTS = [
  {
    file: 'europe-un.svg',
    /** The map whose territories are drawn; every other country is a neighbour. */
    map: 'europe-countries-un',
    projection: '+proj=laea +lat_0=52 +lon_0=15',
    /** Kept before projecting: far larger than the frame, so that only the frame cuts the map. */
    around: [-100, 5, 140, 90],
    /** Left, bottom, right and top, in metres from the centre of the projection. */
    frame: [-2300000, -1950000, 2750000, 2350000],
    /** Areas drawn as a part of their country, because it is on the same map. */
    attached: { AX: 'FI', FO: 'DK', GG: 'GB', IM: 'GB', JE: 'GB', SJ: 'NO' }
  }
];

async function featuresOf(name) {
  const response = await fetch(`${NATURAL_EARTH}/${name}.geojson`);
  if (!response.ok) throw new Error(`${response.status} ${name}`);
  return (await response.json()).features;
}

/** Projects, frames and simplifies the countries together, so that their common borders still match. */
function draw(features, { projection, around, frame }, height) {
  const folder = mkdtempSync(join(tmpdir(), 'continents-'));
  const [input, output] = [join(folder, 'input.json'), join(folder, 'output.json')];
  writeFileSync(input, JSON.stringify({ type: 'FeatureCollection', features }));
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', MAPSHAPER, input, 'snap', '-dissolve', 'id', '-clip', `bbox=${around}`, '-proj', projection,
    '-clip', `bbox=${frame}`, '-simplify', `resolution=${WIDTH}x${height}`, 'keep-shapes',
    '-o', output, 'format=geojson', 'gj2008'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const result = JSON.parse(readFileSync(output, 'utf8')).features;
  rmSync(folder, { recursive: true });
  return result.filter(({ geometry }) => geometry);
}

const areaOf = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = ring[(i + 1) % ring.length];
  return sum + x * nextY - nextX * y;
}, 0)) / 2;

const circle = (x, y, radius) =>
  `M${(x - radius).toFixed(1)},${y.toFixed(1)}a${radius},${radius} 0 1,0 ${2 * radius},0a${radius},${radius} 0 1,0 -${2 * radius},0`;

function shapeOf({ type, coordinates }, place) {
  const polygons = (type === 'Polygon' ? [coordinates] : coordinates)
    .map(rings => rings.map(ring => ring.slice(0, -1).map(place)))
    .sort(([a], [b]) => areaOf(b) - areaOf(a))
    .filter(([outer], index) => index === 0 || areaOf(outer) >= SMALLEST_ISLAND);
  const points = polygons.flat(2);
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return {
    path: polygons.flat().map(ring => `M${ring.map(point => point.map(value => +value.toFixed(1)).join(',')).join('L')}Z`).join(''),
    size: Math.max(right - left, bottom - top),
    centre: [(left + right) / 2, (top + bottom) / 2]
  };
}

function elementOf(id, { path, size, centre }) {
  if (size >= TINY) return `        <path class="land" id="${id}" d="${path}"></path>`;
  const land = size < 2 * DOT ? circle(...centre, DOT) : path;
  return `        <g class="tiny" id="${id}">
            <path class="land" d="${land}"></path>
            <path class="zone" d="${circle(...centre, CIRCLE)}"></path>
        </g>`;
}

const countries = (await featuresOf('ne_10m_admin_0_countries_iso'))
  .map(({ properties, geometry }) => ({ id: properties.ISO_A2_EH, geometry }));
const disputed = (await featuresOf('ne_10m_admin_0_disputed_areas'))
  .filter(({ properties }) => properties.BRK_NAME in DISPUTED)
  .map(({ properties, geometry }) => ({ id: DISPUTED[properties.BRK_NAME], geometry }));
if (disputed.length !== Object.keys(DISPUTED).length) throw new Error('A disputed area is missing from Natural Earth');

for (const continent of CONTINENTS) {
  const { territories } = parse(readFileSync(new URL(`data/maps/${continent.map}.yaml`, PACKAGE), 'utf8'));
  const [left, bottom, right, top] = continent.frame;
  const scale = WIDTH / (right - left);
  const height = Math.round((top - bottom) * scale);
  const place = ([x, y]) => [(x - left) * scale, (top - y) * scale];
  const features = [...countries, ...disputed].map(({ id, geometry }) =>
    ({ type: 'Feature', properties: { id: continent.attached[id] ?? id }, geometry }));
  const shapes = draw(features, continent, height).map(({ properties: { id }, geometry }) =>
    ({ id, ...shapeOf(geometry, place) }));

  const missing = territories.filter(id => !shapes.some(shape => shape.id === id));
  if (missing.length) throw new Error(`${continent.file} does not show ${missing.join(', ')}`);

  const neighbours = shapes.filter(({ id }) => !territories.includes(id))
    .map(({ path }) => `        <path class="neighbour" d="${path}"></path>`);
  // Circles come last, to stay above the country around them.
  const drawn = shapes.filter(({ id }) => territories.includes(id)).sort((a, b) => b.size - a.size)
    .map(shape => elementOf(shape.id, shape));
  // A tiny country already has its circle.
  const marked = shapes.filter(({ id, size }) => territories.includes(id) && size >= TINY).map(({ id }) => id);
  const marks = capitalMarks(marked, MAPSHAPER, continent.projection, place);
  writeFileSync(fileURLToPath(new URL(`outlines/source/${continent.file}`, PACKAGE)),
    `<svg viewBox="0 0 ${WIDTH} ${height}" id="map-container" xmlns="http://www.w3.org/2000/svg">
    <g id="scaled-map-container">
${[...neighbours, ...drawn, ...marks].join('\n')}
    </g>
</svg>
`);
  console.log(`${continent.file}: ${drawn.length} territories, ${neighbours.length} neighbours`);
}
