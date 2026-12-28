// Compares the published outlines with the UN map, on a grid of points (docs/adr/0008-cartes-des-continents.md).
// Usage: npm run outlines:compare [-- asia-un.svg]
/* global fetch */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { CONTINENTS, MAPSHAPER, WIDTH } from './continents.mjs';

const NPM = process.env.npm_execpath;
if (!NPM) throw new Error('Run this script with npm run outlines:compare');
/** The areas of the UN map, simplified to 0.02 degree: about 2 km. */
const UN_MAP = 'https://geoservices.un.org/arcgis/rest/services/ClearMap_WebTopo/MapServer/110/query?where=1%3D1&outFields=iso3cd,maplab&returnGeometry=true&outSR=4326&maxAllowableOffset=0.02&geometryPrecision=4&f=geojson';
/** Between two points, in units of the map. */
const STEP = 1;
/** A difference thinner than this, in points, comes from the simplification of a border. */
const THICKNESS = 5;

/** Differences that we want, by outline: what we draw, what the UN draws, and why. */
const ACCEPTED = [
  ...['africa-un.svg', 'world-country-iso.svg'].map((file) => ({
    file, difference: 'grey here, SDN for the UN', why: 'Halaib Triangle, coloured with Sudan but behind an administrative line: disputed with Egypt'
  })),
  { file: 'north-america-un.svg', difference: 'US here, PRI for the UN', why: 'Puerto Rico, drawn with its country' },
  { file: 'asia-un.svg', difference: 'CN here, TWN for the UN', why: 'Taiwan, that the UN attributes to China (M49) but draws apart' }
];

const outline = (file) => JSON.parse(readFileSync(new URL(`../outlines/${file}.json`, import.meta.url), 'utf8'));

/** Projects the UN map like our outline, in the units of its drawing. `densify` bends its long straight borders, such as the 49th parallel. */
function project(folder, input, { file, projection, around, frame, width = WIDTH }) {
  const output = join(folder, `${file}.json`);
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', MAPSHAPER, '-i', input, '-clip', `bbox=${around}`, '-proj', projection, 'densify',
    '-clip', `bbox=${frame}`, '-o', output, 'format=geojson', 'gj2008'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const [left, , right, top] = frame;
  const scale = width / (right - left);
  return JSON.parse(readFileSync(output, 'utf8')).features.filter(({ geometry }) => geometry).map(({ properties, geometry }) => ({
    id: properties.iso3cd,
    rings: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).flat()
      .map((ring) => ring.map(([x, y]) => [(x - left) * scale, (top - y) * scale]))
  }));
}

/** The land of an outline: neither its circles, made of arcs, nor the frame of its inset. */
const landOf = ({ contentPath }) => contentPath.filter((path) => path.class !== 'separator' && path.d && !/a/i.test(path.d))
  .map(({ id, d }) => ({ id: id || 'grey', rings: d.split('M').slice(1).map((ring) => ring.replace('Z', '').split('L').map((point) => point.split(',').map(Number))) }));

/** The area under each point of the grid, line by line. */
function paint(areas, columns, rows) {
  const grid = new Array(columns * rows);
  for (const { id, rings } of areas) {
    const crossings = new Map();
    for (const ring of rings) ring.forEach(([x1, y1], i) => {
      const [x2, y2] = ring[(i + 1) % ring.length];
      const [from, to] = [Math.min(y1, y2), Math.max(y1, y2)];
      for (let row = Math.max(0, Math.ceil(from / STEP - 0.5)); row < rows && (row + 0.5) * STEP < to; row++) {
        const y = (row + 0.5) * STEP;
        if (!crossings.has(row)) crossings.set(row, []);
        crossings.get(row).push(x1 + (y - y1) * (x2 - x1) / (y2 - y1));
      }
    });
    for (const [row, all] of crossings) {
      all.sort((a, b) => a - b);
      for (let i = 0; i + 1 < all.length; i += 2) {
        for (let column = Math.max(0, Math.ceil(all[i] / STEP - 0.5)); column < columns && (column + 0.5) * STEP < all[i + 1]; column++) {
          grid[row * columns + column] = id;
        }
      }
    }
  }
  return grid;
}

/** The country that the UN draws where we draw each of ours: the one under most of its points. */
function countriesOf(ours, theirs) {
  const counts = {};
  ours.forEach((id, i) => {
    if (!id || id === 'grey' || !theirs[i]) return;
    counts[id] ??= {};
    counts[id][theirs[i]] = (counts[id][theirs[i]] ?? 0) + 1;
  });
  return new Map(Object.entries(counts).map(([id, under]) => [id, Object.entries(under).sort(([, a], [, b]) => b - a)[0][0]]));
}

function compare(continent, un, folder) {
  const { file, width = WIDTH, frame: [left, bottom, right, top] } = continent;
  const columns = Math.ceil(width / STEP);
  const rows = Math.ceil((top - bottom) * width / (right - left) / STEP);
  const ours = paint(landOf(outline(file)), columns, rows);
  const theirs = paint(project(folder, un, continent), columns, rows);
  const countries = countriesOf(ours, theirs);
  const drawnHere = new Set(countries.values());

  // On the land of both maps: the coasts are not compared.
  let land = 0;
  const wrong = ours.map((id, i) => {
    const other = theirs[i];
    if (!id || !other) return undefined;
    land++;
    const same = id === 'grey' ? !drawnHere.has(other) : countries.get(id) === other;
    return same ? undefined : `${id} here, ${other} for the UN`;
  });
  const reach = (THICKNESS - 1) / 2;
  const thick = {};
  let points = 0;
  wrong.forEach((difference, i) => {
    if (!difference) return;
    points++;
    for (let y = -reach; y <= reach; y++) for (let x = -reach; x <= reach; x++) if (wrong[i + y * columns + x] !== difference) return;
    thick[difference] ??= { points: 0, at: [i % columns * STEP, Math.floor(i / columns) * STEP] };
    thick[difference].points++;
  });
  console.log(`${file}: ${(100 - 100 * points / land).toFixed(2)} % of ${land} points agree`);
  return Object.entries(thick).map(([difference, { points: size, at }]) => ({ file, difference, size, at }));
}

const only = process.argv.slice(2);
const chosen = CONTINENTS.filter(({ file }) => !only.length || only.includes(file));
if (!chosen.length) throw new Error(`Unknown outline: ${only}`);
const response = await fetch(UN_MAP);
if (!response.ok) throw new Error(`${response.status} UN map`);
const map = await response.json();
if (!map.features?.length) throw new Error('The UN map is empty');

const folder = mkdtempSync(join(tmpdir(), 'un-map-'));
const un = join(folder, 'un.json');
writeFileSync(un, JSON.stringify(map));
const differences = chosen.flatMap((continent) => compare(continent, un, folder));
rmSync(folder, { recursive: true });

for (const { file, difference, size, at } of differences) {
  const accepted = ACCEPTED.find((one) => one.file === file && one.difference === difference);
  console.log(`  ${accepted ? 'accepted' : 'UNEXPECTED'}: ${file}, ${difference}, around ${at} (${size})${accepted ? `: ${accepted.why}` : ''}`);
  if (!accepted) process.exitCode = 1;
}
