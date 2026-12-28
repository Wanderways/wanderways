import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { parse } from 'yaml';

/** The npm running the script, by its full path: nothing is looked up in the PATH. */
const NPM = process.env.npm_execpath;
if (!NPM) throw new Error('Run this script with npm run');

const POSITIONS = parse(readFileSync(new URL('../data/capital-positions.yaml', import.meta.url), 'utf8'));

/** Where these points of the Earth are with this projection, in the same order. */
export function projectPoints(points, mapshaper, projection) {
  const folder = mkdtempSync(join(tmpdir(), 'points-'));
  const [input, output] = [join(folder, 'input.json'), join(folder, 'output.json')];
  const features = points.map(coordinates => ({ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates } }));
  writeFileSync(input, JSON.stringify({ type: 'FeatureCollection', features }));
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', mapshaper, input, '-proj', projection,
    '-o', output, 'format=geojson'], { stdio: ['ignore', 'ignore', 'inherit'] });
  // Without properties, mapshaper writes plain geometries instead of features.
  const { features: projected, geometries = projected.map(({ geometry }) => geometry) } = JSON.parse(readFileSync(output, 'utf8'));
  rmSync(folder, { recursive: true });
  return geometries.map(({ coordinates }) => coordinates);
}

/** The marks of the capitals of these territories, projected then placed on the map, ready for the outline. */
export function capitalMarks(ids, mapshaper, projection, place) {
  const located = ids.filter(id => POSITIONS[id]).flatMap(id => POSITIONS[id].map(position => ({ id, position })));
  if (located.length === 0) return [];
  return projectPoints(located.map(({ position }) => position), mapshaper, projection).map((point, i) => {
    const [x, y] = place(point).map(value => +value.toFixed(1));
    return `        <circle class="capital" data-territory="${located[i].id}" cx="${x}" cy="${y}"></circle>`;
  });
}
