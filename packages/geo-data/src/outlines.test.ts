import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Atlas } from './atlas.js';
import { loadGeoData } from './load.js';

type Point = [number, number];
interface Outline {
  contentPath: { id: string; d: string }[];
  capitals?: { id: string; x: number; y: number }[];
}

const data = loadGeoData();
const atlas = new Atlas(data);
/** A capital by the sea can fall just outside its coast, which is simplified. */
const TOLERANCE = 1;
/** Conakry and Dakar are on peninsulas that the simplified coast loses. */
const PENINSULAS = new Map([['GN', 2], ['SN', 2]]);

const ringsOf = (path: string): Point[][] =>
  path.split('M').slice(1).map((ring) => ring.replace('Z', '').split('L').map((point) => point.split(',').map(Number) as Point));

function distanceOutside([x, y]: Point, rings: Point[][]): number {
  let inside = false;
  let nearest = Infinity;
  for (const ring of rings) {
    ring.forEach(([x1, y1], index) => {
      const [x2, y2] = ring[(index + 1) % ring.length] as Point;
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
      const length = (x2 - x1) ** 2 + (y2 - y1) ** 2;
      const along = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length));
      nearest = Math.min(nearest, Math.hypot(x1 + along * (x2 - x1) - x, y1 + along * (y2 - y1) - y));
    });
  }
  return inside ? 0 : nearest;
}

describe('marks of the capitals', () => {
  // The world comes from another source, without a known projection: it has no mark yet.
  const maps = data.maps.filter(({ answer, listed, outline }) => answer === 'capital' && listed && outline !== 'world-country-iso');

  it.each(maps.map((map) => [map.id, map] as const))('has every capital of %s inside its territory', (_, map) => {
    const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${map.outline}.svg.json`, import.meta.url), 'utf8'));
    const paths = new Map(outline.contentPath.map(({ id, d }) => [id, d]));
    const misplaced = (outline.capitals ?? []).filter(({ id, x, y }) => distanceOutside([x, y], ringsOf(paths.get(id) ?? '')) > (PENINSULAS.get(id) ?? TOLERANCE));
    expect(misplaced).toEqual([]);

    // Tiny territories are drawn as a group, with a circle instead of a mark.
    const marked = new Set(outline.capitals?.map(({ id }) => id));
    expect(atlas.territoriesOf(map).filter(({ id }) => paths.has(id) && !marked.has(id)).map(({ id }) => id)).toEqual([]);
  });
});
