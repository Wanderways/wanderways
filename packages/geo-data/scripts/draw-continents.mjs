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
// from Serbia, the north of Cyprus from Cyprus, nor Somaliland from Somalia. It leaves holes where countries disagree.
const NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson';

const WIDTH = 1000;
/** Territories smaller than this, in units of the map, get a dotted circle to be seen and clicked. */
const TINY = 9;
const CIRCLE = 10;
/** Islands no further apart than this share one circle. */
const CLOSE = 40;
const DOT = 1.5;
/** Islands smaller than this, in square units of the map, are left out unless they are the whole territory. */
const SMALLEST_ISLAND = 0.3;

/**
 * Disputed areas that the `iso` variant leaves out or gives to one side, and whom to draw them with.
 * Unless said otherwise, from the UN map (BNDA and BNDL layers): https://geoservices.un.org/arcgis/rest/services/ClearMap_WebTopo/MapServer
 * An area given to `null` is neutral. The UN map keeps Abyei apart; it colours the others with one country, but behind
 * an administrative line instead of an international border.
 */
const DISPUTED = {
  // UN General Assembly, resolution 68/262, Territorial integrity of Ukraine: https://undocs.org/A/RES/68/262
  Crimea: 'UA',
  // A Non-Self-Governing Territory without an administering power: https://www.un.org/dppa/decolonization/en/nsgt
  'W. Sahara': 'EH',
  Abyei: null, // Sudan and South Sudan
  'Bir Tawil': null, // Between Egypt and Sudan, claimed by neither
  'Halayib Triangle': null, // Egypt and Sudan
  'Ilemi Triangle': 'SS',
  'Ilemi Triange': 'KE', // Misspelt in Natural Earth: its other side, across the UN border
  'West of Essequibo River': 'GY',
  'Courantyne Headwaters': 'GY',
  'Lawa Headwaters': 'GF',
  'Corner of Artigas': 'BR',
  'Southern Patagonian Ice Field': 'AR' // The UN border leaves a narrow strip of it to Chile, too thin for this map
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
  },
  {
    file: 'africa-un.svg',
    map: 'africa-countries-un',
    projection: '+proj=laea +lat_0=2 +lon_0=17',
    around: [-70, -70, 105, 75],
    frame: [-4750000, -4350000, 4750000, 4150000],
    attached: { IO: 'MU' }
  },
  {
    file: 'south-america-un.svg',
    map: 'south-america-countries-un',
    projection: '+proj=laea +lat_0=-20 +lon_0=-60',
    around: [-130, -80, 10, 40],
    // From the Galápagos, part of Ecuador, to South Georgia
    frame: [-3750000, -4200000, 2950000, 3850000],
    attached: {}
  }
];

async function featuresOf(name) {
  const response = await fetch(`${NATURAL_EARTH}/${name}.geojson`);
  if (!response.ok) throw new Error(`${response.status} ${name}`);
  return (await response.json()).features;
}

/** Gives the disputed areas to the countries chosen above, whatever the side Natural Earth took. */
const SETTLE = ['-erase', 'disputed', 'target=countries', '-merge-layers', 'target=countries,disputed', 'force'];

/** Projects, frames and simplifies the countries together, so that their common borders still match. */
function draw(countries, disputed, { projection, around, frame }, height) {
  const folder = mkdtempSync(join(tmpdir(), 'continents-'));
  const output = join(folder, 'output.json');
  const inputs = Object.entries({ countries, disputed }).map(([name, features]) => {
    const file = join(folder, `${name}.json`);
    writeFileSync(file, JSON.stringify({ type: 'FeatureCollection', features }));
    return file;
  });
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', MAPSHAPER, '-i', ...inputs, 'combine-files', 'snap', ...SETTLE, '-dissolve', 'id', '-clip', `bbox=${around}`, '-proj', projection,
    // Island by island, to keep them all: `keep-shapes` alone keeps only one per country.
    '-clip', `bbox=${frame}`, '-explode', '-simplify', `resolution=${WIDTH}x${height}`, 'keep-shapes', '-dissolve', 'id',
    '-o', output, 'format=geojson', 'gj2008'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const result = JSON.parse(readFileSync(output, 'utf8')).features;
  rmSync(folder, { recursive: true });
  return result.filter(({ geometry }) => geometry);
}

const areaOf = ring => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = ring[(i + 1) % ring.length];
  return sum + x * nextY - nextX * y;
}, 0)) / 2;

/** What needs a circle: a tiny country, or an archipelago of tiny islands, around all of them if they are close. */
function circled({ left, right, top, bottom }, points, mainIsland) {
  const size = Math.max(right - left, bottom - top);
  const [xs, ys] = [mainIsland.map(([x]) => x), mainIsland.map(([, y]) => y)];
  const [west, east, north, south] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const mainSize = Math.max(east - west, south - north);
  const together = size <= CLOSE;
  const centre = together ? [(left + right) / 2, (top + bottom) / 2] : [(west + east) / 2, (north + south) / 2];
  const farthest = Math.max(...points.map(([x, y]) => Math.hypot(x - centre[0], y - centre[1])));
  return {
    size,
    tiny: mainSize < TINY,
    // Alone in its circle and too small to be seen
    dot: mainSize < 2 * DOT && (!together || size < 2 * DOT),
    centre,
    radius: together ? Math.max(CIRCLE, Math.ceil(farthest + 1)) : CIRCLE
  };
}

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
    ...circled({ left, right, top, bottom }, points, polygons[0][0])
  };
}

function elementOf(id, { path, dot, tiny, centre, radius }) {
  if (!tiny) return `        <path class="land" id="${id}" d="${path}"></path>`;
  const land = dot ? circle(...centre, DOT) : path;
  return `        <g class="tiny" id="${id}">
            <path class="land" d="${land}"></path>
            <path class="zone" d="${circle(...centre, radius)}"></path>
        </g>`;
}

const countries = (await featuresOf('ne_10m_admin_0_countries_iso'))
  .map(({ properties, geometry }) => ({ id: properties.ISO_A2_EH, geometry }));
const disputed = (await featuresOf('ne_10m_admin_0_disputed_areas'))
  .filter(({ properties }) => properties.BRK_NAME in DISPUTED)
  .map(({ properties, geometry }) => ({ name: properties.BRK_NAME, id: DISPUTED[properties.BRK_NAME] ?? properties.BRK_NAME, geometry }));
const absent = Object.keys(DISPUTED).filter(name => !disputed.some(area => area.name === name));
if (absent.length) throw new Error(`Natural Earth has no disputed area named ${absent.join(', ')}`);

for (const continent of CONTINENTS) {
  const { territories } = parse(readFileSync(new URL(`data/maps/${continent.map}.yaml`, PACKAGE), 'utf8'));
  const [left, bottom, right, top] = continent.frame;
  const scale = WIDTH / (right - left);
  const height = Math.round((top - bottom) * scale);
  const place = ([x, y]) => [(x - left) * scale, (top - y) * scale];
  const featuresOfAreas = areas => areas.map(({ id, geometry }) =>
    ({ type: 'Feature', properties: { id: continent.attached[id] ?? id }, geometry }));
  const shapes = draw(featuresOfAreas(countries), featuresOfAreas(disputed), continent, height).map(({ properties: { id }, geometry }) =>
    ({ id, ...shapeOf(geometry, place) }));

  const missing = territories.filter(id => !shapes.some(shape => shape.id === id));
  if (missing.length) throw new Error(`${continent.file} does not show ${missing.join(', ')}`);

  const neighbours = shapes.filter(({ id }) => !territories.includes(id))
    .map(({ path }) => `        <path class="neighbour" d="${path}"></path>`);
  // Circles come last, to stay above the country around them.
  const drawn = shapes.filter(({ id }) => territories.includes(id)).sort((a, b) => b.size - a.size)
    .map(shape => elementOf(shape.id, shape));
  // A tiny country already has its circle.
  const marked = shapes.filter(({ id, tiny }) => territories.includes(id) && !tiny).map(({ id }) => id);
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
