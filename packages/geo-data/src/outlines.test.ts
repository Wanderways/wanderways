import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Atlas } from './atlas.js';
import { loadGeoData } from './load.js';

type Point = [number, number];
interface Outline {
  viewBox: { x: string; y: string; width: string; height: string };
  contentGroup: { id: string; contentPath: { class: string; d: string }[] }[];
  contentPath: { id: string; class: string; d: string }[];
  capitals?: { id: string; x: number; y: number }[];
}

const data = loadGeoData();
const atlas = new Atlas(data);
/** A capital by the sea can fall just outside its coast, which is simplified. */
const TOLERANCE = 1;
/** The world has fewer points, and a unit is 17 km there. */
const WORLD_TOLERANCE = 1.5;
/** Conakry and Dakar are on peninsulas that the simplified coast loses. */
const PENINSULAS = new Map([['GN', 2], ['SN', 2]]);

const toleranceOf = (outline: string, id: string) => (outline === 'world-country-iso' ? WORLD_TOLERANCE : PENINSULAS.get(id) ?? TOLERANCE);

const ringsOf = (path: string): Point[][] =>
  path.split('M').slice(1).map((ring) => ring.replace('Z', '').split('L').map((point) => point.split(',').map(Number) as Point));

/** Much faster than a distance, for the tests that try many points. A point on a border may be on either side. */
function isInside([x, y]: Point, rings: Point[][]): boolean {
  let inside = false;
  for (const ring of rings) {
    let [x1, y1] = ring.at(-1)!;
    for (const [x2, y2] of ring) {
      if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) inside = !inside;
      [x1, y1] = [x2, y2];
    }
  }
  return inside;
}

function distanceOutside([x, y]: Point, rings: Point[][]): number {
  if (isInside([x, y], rings)) return 0;
  let nearest = Infinity;
  for (const ring of rings) {
    ring.forEach(([x1, y1], index) => {
      const [x2, y2] = ring[(index + 1) % ring.length] as Point;
      const length = (x2 - x1) ** 2 + (y2 - y1) ** 2;
      const along = length === 0 ? 0 : Math.max(0, Math.min(1, ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / length));
      nearest = Math.min(nearest, Math.hypot(x1 + along * (x2 - x1) - x, y1 + along * (y2 - y1) - y));
    });
  }
  return nearest;
}

describe('marks of the capitals', () => {
  const maps = data.maps.filter(({ answer, listed }) => answer === 'capital' && listed);

  it.each(maps.map((map) => [map.id, map] as const))('has every capital of %s inside its territory', (_, map) => {
    const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${map.outline}.svg.json`, import.meta.url), 'utf8'));
    const paths = new Map(outline.contentPath.map(({ id, d }) => [id, d]));
    const misplaced = (outline.capitals ?? []).filter(({ id, x, y }) => distanceOutside([x, y], ringsOf(paths.get(id) ?? '')) > toleranceOf(map.outline, id));
    expect(misplaced).toEqual([]);

    // Tiny territories are drawn as a group, with a circle instead of a mark. Antarctica has no capital.
    const marked = new Set(outline.capitals?.map(({ id }) => id));
    expect(atlas.territoriesOf(map).filter(({ id }) => paths.has(id) && id !== 'AQ' && !marked.has(id)).map(({ id }) => id)).toEqual([]);
  });
});

describe('zones of the tiny territories of the world', () => {
  const outline: Outline = JSON.parse(readFileSync(new URL('../outlines/world-country-iso.svg.json', import.meta.url), 'utf8'));
  const ringsOfClass = (group: Outline['contentGroup'][number], name: string) =>
    group.contentPath.filter((path) => path.class === name).flatMap(({ d }) => ringsOf(d));
  const centreOf = (ring: Point[]): Point =>
    [ring.reduce((sum, [x]) => sum + x, 0) / ring.length, ring.reduce((sum, [, y]) => sum + y, 0) / ring.length];
  const within = (point: Point, rings: Point[][]) => rings.some((ring) => isInside(point, [ring]));

  it('surround every island of their territory', () => {
    const outside = outline.contentGroup.filter((group) => {
      const zones = ringsOfClass(group, 'zone');
      return ringsOfClass(group, 'land').some((island) => !within(centreOf(island), zones));
    });
    expect(outside.map(({ id }) => id)).toEqual([]);
  });

  it('leave the main island of the others free', () => {
    const covered = outline.contentGroup.filter((group, index) => {
      const main = centreOf(ringsOfClass(group, 'land')[0] as Point[]);
      return outline.contentGroup.some((other, rank) => rank > index && within(main, ringsOfClass(other, 'zone')));
    });
    expect(covered.map(({ id }) => id)).toEqual([]);
  });
});

describe.each([
  ['north-america-un', ['AG', 'BB', 'DM', 'GD', 'KN', 'LC', 'TT', 'VC']],
  ['north-america-iso', ['AG', 'AI', 'BB', 'BL', 'BQ', 'DM', 'GD', 'GP', 'KN', 'LC', 'MF', 'MQ', 'MS', 'SX', 'TT', 'VC', 'VG', 'VI']],
])('inset of the Lesser Antilles of %s', (name, ids) => {
  const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${name}.svg.json`, import.meta.url), 'utf8'));
  const tiny = outline.contentGroup.filter(({ id }) => ids.includes(id));
  const frames = outline.contentPath.filter((path) => path.class === 'separator').map(({ d }) => ringsOf(d));
  const ringsOfClass = (group: Outline['contentGroup'][number], name: string) =>
    group.contentPath.filter((path) => path.class === name).flatMap(({ d }) => ringsOf(d));
  const inside = (ring: Point[], zones: Point[][]) => ring.every((point) => isInside(point, zones));
  const [inset = [], place = []] = frames;

  it('shows its countries, enlarged and where they are', () => {
    expect(frames).toHaveLength(name === 'north-america-iso' ? 4 : 2);
    const enlarged = outline.contentGroup.filter((group) => ringsOfClass(group, 'land').some((ring) => inside(ring, inset)));
    expect(enlarged.map(({ id }) => id).sort()).toEqual(ids);
    for (const group of tiny) {
      const land = ringsOfClass(group, 'land');
      expect(land.some((ring) => inside(ring, inset)), group.id).toBe(true);
      expect(land.some((ring) => inside(ring, place)), group.id).toBe(true);
    }
  });

  it.runIf(name === 'north-america-un')('gives no zone to other countries on the UN map', () => {
    expect(outline.contentGroup.map(({ id }) => id).sort()).toEqual(ids);
  });

  it.runIf(ids.includes('MF'))('leaves each half of Saint Martin a place to touch', () => {
    const areaOf = (ring: Point[]) => Math.abs(ring.reduce((sum, [x, y], i) => {
      const [nextX, nextY] = ring[(i + 1) % ring.length]!;
      return sum + x * nextY - nextX * y;
    }, 0)) / 2;
    const half = (id: string) => {
      const group = outline.contentGroup.find((one) => one.id === id)!;
      const [zone] = ringsOfClass(group, 'zone');
      const island = ringsOfClass(group, 'land').filter((ring) => inside(ring, inset)).sort((a, b) => areaOf(b) - areaOf(a))[0]!;
      const centre: Point = [island.reduce((sum, [x]) => sum + x, 0) / island.length, island.reduce((sum, [, y]) => sum + y, 0) / island.length];
      return { zone: zone!, centre };
    };
    const [north, south] = [half('MF'), half('SX')];
    for (const [own, other] of [[north, south], [south, north]] as const) {
      expect(areaOf(own.zone)).toBeGreaterThan(40);
      expect(isInside(own.centre, [own.zone])).toBe(true);
      expect(isInside(own.centre, [other.zone])).toBe(false);
    }
  });

  it('gives each country a zone around its own islands only', () => {
    // The two halves of Saint Martin share one island, cut in a straight line rather than along their border.
    for (const group of tiny.filter(({ id }) => !['MF', 'SX'].includes(id))) {
      const enlarged = ringsOfClass(group, 'land').filter((ring) => inside(ring, inset));
      const owners = tiny.filter((other) => enlarged.some((ring) => ring.some((point) =>
        distanceOutside(point, ringsOfClass(other, 'zone')) === 0)));
      expect(owners.map(({ id }) => id)).toEqual([group.id]);
      expect(enlarged.every((ring) => inside(ring, ringsOfClass(group, 'zone'))), group.id).toBe(true);
    }
  });
});

describe('second inset of the islands around Saint Martin', () => {
  const outline: Outline = JSON.parse(readFileSync(new URL('../outlines/north-america-iso.svg.json', import.meta.url), 'utf8'));
  const [, , inset = []] = outline.contentPath.filter((path) => path.class === 'separator').flatMap(({ d }) => ringsOf(d));
  const ringsIn = (id: string, name: string) => outline.contentGroup.find((group) => group.id === id)!.contentPath
    .filter((path) => path.class === name).flatMap(({ d }) => ringsOf(d)).filter((ring) => ring.every((point) => isInside(point, [inset])));

  it.each(['AI', 'BL', 'BQ', 'MF', 'SX'])('gives %s a zone wide enough for a finger, in the inset', (id) => {
    const [zone = [], ...others] = ringsIn(id, 'zone');
    expect(others).toEqual([]);
    expect(ringsIn(id, 'land').length).toBeGreaterThan(0);
    for (const axis of [0, 1] as const) {
      const values = zone.map((point) => point[axis]);
      expect(Math.max(...values) - Math.min(...values)).toBeGreaterThan(14);
    }
  });

  it.each(['AI', 'BL', 'BQ', 'MF', 'SX'])('answers %s wherever its land is touched', (id) => {
    const land = ringsIn(id, 'land');
    const [xs, ys] = [land.flat().map(([x]) => x), land.flat().map(([, y]) => y)];
    const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const points = Array.from({ length: 3600 }, (_, i): Point =>
      [left + ((i % 60) + 0.5) / 60 * (right - left), top + (Math.floor(i / 60) + 0.5) / 60 * (bottom - top)]).filter((point) => isInside(point, land));
    // The last area drawn is above the others.
    const touched = (point: Point) => outline.contentGroup.filter(({ contentPath }) => contentPath.some(({ d }) => isInside(point, ringsOf(d)))).at(-1)?.id;
    expect(points.length).toBeGreaterThan(20);
    // A few points on the border, simplified
    expect(points.filter((point) => touched(point) !== id).length / points.length).toBeLessThan(0.01);
  });

  it('covers no other territory', () => {
    const inside = outline.contentGroup.filter(({ contentPath }) => contentPath.flatMap(({ d }) => ringsOf(d)).flat().some((point) => isInside(point, [inset])));
    expect(inside.map(({ id }) => id).sort()).toEqual(['AI', 'BL', 'BQ', 'MF', 'SX']);
  });
});

describe('boxes of the territories out of the frame', () => {
  it.each([
    ['europe-iso', ['SJ']],
    ['africa-iso', ['IO', 'TF']],
    ['south-america-iso', ['BV']],
    ['oceania-iso', ['CX', 'CC', 'HM']],
  ])('of %s only have one each, with its capital or its zone', (name, ids) => {
    const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${name}.svg.json`, import.meta.url), 'utf8'));
    const boxes = outline.contentPath.filter((path) => path.class === 'separator').flatMap(({ d }) => ringsOf(d));
    const areas = [...outline.contentPath, ...outline.contentGroup.flatMap(({ id, contentPath }) => contentPath.map((path) => ({ ...path, id })))]
      .filter((path) => ['land', 'neighbour'].includes(path.class));
    const inBox = (box: Point[]) => [...new Set(areas.filter(({ d }) => ringsOf(d).flat().some((point) => isInside(point, [box]))).map(({ id }) => id))];
    expect(boxes.map(inBox)).toEqual(ids.map((id) => [id]));
    boxes.forEach((box, index) => {
      const zone = outline.contentGroup.find(({ id }) => id === ids[index])?.contentPath.find((path) => path.class === 'zone');
      const marks = (outline.capitals ?? []).filter(({ x, y }) => isInside([x, y], [box])).map(({ id }) => id);
      expect(marks).toEqual(zone ? [] : [ids[index]]);
      if (zone) expect(ringsOf(zone.d).some((ring) => ring.every((point) => isInside(point, [box])))).toBe(true);
    });
  });

  it('have nothing of the French Southern Territories outside: the islands around Madagascar are disputed', () => {
    const outline: Outline = JSON.parse(readFileSync(new URL('../outlines/africa-iso.svg.json', import.meta.url), 'utf8'));
    const boxes = outline.contentPath.filter((path) => path.class === 'separator').flatMap(({ d }) => ringsOf(d));
    const drawn = outline.contentGroup.find(({ id }) => id === 'TF')!.contentPath.flatMap(({ d }) => ringsOf(d)).flat();
    expect(drawn.length).toBeGreaterThan(0);
    expect(drawn.every((point) => isInside(point, boxes))).toBe(true);
  });

  it('leave Jan Mayen in its place', () => {
    const outline: Outline = JSON.parse(readFileSync(new URL('../outlines/europe-iso.svg.json', import.meta.url), 'utf8'));
    const boxes = outline.contentPath.filter((path) => path.class === 'separator').flatMap(({ d }) => ringsOf(d));
    const islands = ringsOf(outline.contentPath.find(({ id }) => id === 'SJ')!.d);
    expect(islands.filter((ring) => !ring.some((point) => isInside(point, boxes)))).toHaveLength(1);
  });
});

describe('circles of the tiny countries of a continent', () => {
  /** Points around a zone, whether it is a whole circle or cut next to a small country. */
  const zoneOf = (d: string): Point[] => {
    const [, left, y, radius] = (/^M([\d.-]+),([\d.-]+)a([\d.]+)/.exec(d) ?? []).map(Number);
    if (left === undefined || y === undefined || radius === undefined) return ringsOf(d)[0] ?? [];
    return Array.from({ length: 24 }, (_, i): Point =>
      [left + radius + radius * Math.cos(i * Math.PI / 12), y + radius * Math.sin(i * Math.PI / 12)]);
  };
  const steps = Array.from({ length: 30 }, (_, i) => (i + 0.5) / 30);

  it.each(['europe-un', 'europe-iso', 'africa-un', 'south-america-un', 'north-america-un', 'asia-un', 'oceania-un',
    'africa-iso', 'south-america-iso', 'north-america-iso', 'asia-iso', 'oceania-iso'])('leave most of every other country of %s free', (name) => {
    const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${name}.svg.json`, import.meta.url), 'utf8'));
    const zones = outline.contentGroup.flatMap(({ contentPath }) => contentPath)
      .filter((path) => path.class === 'zone').map(({ d }) => zoneOf(d));
    const hidden = outline.contentPath.filter(({ id }) => id).filter(({ d }) => {
      const rings = ringsOf(d);
      const [xs, ys] = [rings.flat().map(([x]) => x), rings.flat().map(([, y]) => y)];
      const [left, top] = [Math.min(...xs), Math.min(...ys)];
      const points = steps.flatMap((x) => steps.map((y): Point =>
        [left + x * (Math.max(...xs) - left), top + y * (Math.max(...ys) - top)]))
        .filter((point) => isInside(point, rings));
      const covered = points.filter((point) => zones.some((zone) => isInside(point, [zone])));
      return covered.length > points.length / 4;
    });
    expect(hidden.map(({ id }) => id)).toEqual([]);
  });

  it.each(['oceania-un', 'oceania-iso'])('leave every island of the large countries of Oceania free, such as Bougainville (%s)', (name) => {
    const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${name}.svg.json`, import.meta.url), 'utf8'));
    const zones = outline.contentGroup.flatMap(({ contentPath }) => contentPath)
      .filter((path) => path.class === 'zone').flatMap(({ d }) => ringsOf(d));
    const covered = outline.contentPath.filter(({ id }) => id).filter(({ d }) =>
      ringsOf(d).flat().some((point) => zones.some((zone) => isInside(point, [zone]))));
    expect(zones.length).toBeGreaterThan(11);
    expect(covered.map(({ id }) => id)).toEqual([]);
  });

  it.each(['oceania-un', 'oceania-iso'])('surround every island of the archipelagos of Oceania, and none of another one (%s)', (name) => {
    const { contentGroup }: Outline = JSON.parse(readFileSync(new URL(`../outlines/${name}.svg.json`, import.meta.url), 'utf8'));
    type Group = Outline['contentGroup'][number];
    const ringsOfClass = (group: Group, name: string) =>
      group.contentPath.filter((path) => path.class === name).flatMap(({ d }) => ringsOf(d));
    // A zone stops halfway to an island of another country: a dot may stick out a little.
    const isIn = (group: Group, [corner]: Point[], margin: number) =>
      ringsOfClass(group, 'zone').some((zone) => distanceOutside(corner!, [zone]) <= margin);
    const misplaced = contentGroup.filter((group) => ringsOfClass(group, 'land').some((island) =>
      !isIn(group, island, 3) || contentGroup.some((other) => other !== group && isIn(other, island, 0))));
    expect(misplaced.map(({ id }) => id)).toEqual([]);
  });
});

describe('edge of the world map', () => {
  const outline: Outline = JSON.parse(readFileSync(new URL('../outlines/world-country-iso.svg.json', import.meta.url), 'utf8'));
  const [edge] = ringsOf(outline.contentPath.find((path) => path.class === 'ocean')!.d);

  it('is drawn first, behind the grid and the countries', () => {
    expect(outline.contentPath.slice(0, 3).map((path) => path.class)).toEqual(['ocean', 'grid', 'neighbour']);
  });

  it('fits in the frame of the map', () => {
    const { x, y, width, height } = outline.viewBox;
    const outside = edge!.filter((point) => point[0] <= +x || point[0] >= +x + +width || point[1] <= +y || point[1] >= +y + +height);
    expect(outside).toEqual([]);
  });

  it('surrounds every country', () => {
    const paths = [...outline.contentPath, ...outline.contentGroup.flatMap(({ id, contentPath }) => contentPath.map((path) => ({ ...path, id })))];
    const outside = paths.filter((path) => path.class === 'land' && ringsOf(path.d).flat().some((point) => distanceOutside(point, [edge!]) > 1));
    expect(outside.map(({ id }) => id)).toEqual([]);
  });
});

describe('disputed areas', () => {
  // A point of each area and its owner on the UN map, or none when it is neutral (docs/adr/0008-cartes-des-continents.md).
  it.each<[string, string, Point, string | undefined]>([
    ['Kashmir', 'world-country-iso', [1332.6, 272.8], undefined],
    ['the Aksai Chin', 'world-country-iso', [1350.8, 270.3], undefined],
    ['Arunachal Pradesh', 'world-country-iso', [1438.7, 313.9], undefined],
    ['the Golan Heights', 'world-country-iso', [1124.5, 284.3], 'SY'],
    ['Crimea', 'world-country-iso', [1109.9, 207.8], 'UA'],
    ['Western Sahara', 'world-country-iso', [863.2, 337.0], 'EH'],
    ['Kosovo', 'world-country-iso', [1044.6, 224.7], 'XK'],
    ['Taiwan', 'world-country-iso', [1585.7, 341.4], 'TW'],
    ['Abyei', 'world-country-iso', [1090.0, 429.9], undefined],
    ['Bir Tawil', 'world-country-iso', [1117.3, 353.4], undefined],
    ['the Halaib Triangle', 'world-country-iso', [1125.5, 350.1], undefined],
    ['Kunashir', 'world-country-iso', [1664.7, 213.7], undefined],
    ['Iturup', 'world-country-iso', [1670.9, 209.6], 'RU'],
    ['the northwest of Bhutan', 'world-country-iso', [1411.9, 314.6], 'CN'],
    ['Crimea', 'europe-un', [751.9, 574.1], 'UA'],
    ['Transnistria', 'europe-un', [672.6, 555.2], 'MD'],
    ['Kosovo', 'europe-un', [551.6, 669.4], 'RS'],
    ['Crimea', 'europe-iso', [751.9, 574.1], 'UA'],
    ['Transnistria', 'europe-iso', [672.6, 555.2], 'MD'],
    ['Kosovo', 'europe-iso', [551.6, 669.4], 'XK'],
    ['northern Cyprus', 'europe-un', [796, 789.5], 'CY'],
    ['Kashmir', 'asia-un', [354.7, 243.7], undefined],
    ['Kashmir', 'asia-iso', [354.7, 243.7], undefined],
    ['the Aksai Chin', 'asia-un', [384.7, 242.6], undefined],
    ['Arunachal Pradesh', 'asia-un', [510.6, 315.7], undefined],
    ['the Golan Heights', 'asia-un', [40.6, 169.0], 'SY'],
    ['East Jerusalem', 'asia-un', [31.4, 178.0], 'PS'],
    ['Taiwan', 'asia-un', [751.2, 328.1], 'CN'],
    ['the northwest of Bhutan', 'asia-un', [472.4, 315.8], 'CN'],
    ['northern Cyprus', 'asia-un', [37.0, 137.5], 'CY'],
    ['Abkhazia', 'asia-un', [128.5, 92.0], 'GE'],
    ['Kunashir', 'asia-un', [848.2, 56.9], undefined],
    ['Sabah', 'asia-un', [742.1, 520.5], 'MY'],
    ['Western Sahara', 'africa-un', [173.3, 163.1], undefined],
    ['Abyei', 'africa-un', [631.6, 347.1], undefined],
    ['the Halaib Triangle', 'africa-un', [700.2, 195.3], undefined],
    ['Bir Tawil', 'africa-un', [684.0, 202.1], undefined],
    ['the Ilemi Triangle', 'africa-un', [711.4, 401.9], 'SS'],
    ['Somaliland', 'africa-un', [820.4, 340.1], 'SO'],
    ['the Essequibo region', 'south-america-un', [568.2, 154.9], 'GY'],
    ['the upper Courantyne', 'south-america-un', [605.3, 202.2], 'GY'],
    ['the upper Lawa', 'south-america-un', [658.6, 203.2], undefined],
    ['the Corner of Artigas', 'south-america-un', [617.6, 757.7], 'BR'],
    ['the Southern Patagonian Ice Field', 'south-america-un', [412.1, 1066.8], 'AR'],
    ['the Falkland Islands', 'south-america-un', [570.4, 1095.7], undefined],
    ['Bougainville', 'oceania-un', [444.4, 276.7], 'PG'],
  ])('draws %s of %s as the UN does', (_, name, point, owner) => {
    const outline: Outline = JSON.parse(readFileSync(new URL(`../outlines/${name}.svg.json`, import.meta.url), 'utf8'));
    const owners = outline.contentPath.filter(({ id, d }) => id && d && isInside(point, ringsOf(d))).map(({ id }) => id);
    expect(owners).toEqual(owner ? [owner] : []);
    // A neutral area is drawn in grey, without an identifier: it is not a hole.
    const drawn = outline.contentPath.filter(({ class: name, d }) => !['ocean', 'grid'].includes(name) && d && isInside(point, ringsOf(d)));
    expect(drawn).toHaveLength(1);
  });
});
