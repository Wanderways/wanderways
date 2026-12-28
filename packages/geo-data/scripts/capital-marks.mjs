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

/** The marks of the capitals of these territories, projected then placed on the map, ready for the outline. */
export function capitalMarks(ids, mapshaper, projection, place) {
  const located = ids.filter(id => POSITIONS[id]);
  if (located.length === 0) return [];
  const folder = mkdtempSync(join(tmpdir(), 'capitals-'));
  const [input, output] = [join(folder, 'input.json'), join(folder, 'output.json')];
  const features = located.flatMap(id => POSITIONS[id].map(coordinates =>
    ({ type: 'Feature', properties: { id }, geometry: { type: 'Point', coordinates } })));
  writeFileSync(input, JSON.stringify({ type: 'FeatureCollection', features }));
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', mapshaper, input, '-proj', projection,
    '-o', output, 'format=geojson'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const projected = JSON.parse(readFileSync(output, 'utf8')).features;
  rmSync(folder, { recursive: true });
  return projected.map(({ properties: { id }, geometry }) => {
    const [x, y] = place(geometry.coordinates).map(value => +value.toFixed(1));
    return `        <circle class="capital" data-territory="${id}" cx="${x}" cy="${y}"></circle>`;
  });
}
