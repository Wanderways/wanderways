// Draws the outlines of the world and of the continents from Natural Earth (docs/adr/0008-cartes-des-continents.md).
// Usage: npm run outlines:continents
/* global fetch */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, URL } from 'node:url';
import { capitalMarks } from './capital-marks.mjs';
import { globeOf } from './globe.mjs';
import { CONTINENTS, MAPSHAPER, NATURAL_EARTH, territoriesOf, WIDTH } from './continents.mjs';

/** The npm running this script, by its full path: nothing is looked up in the PATH. */
const NPM = process.env.npm_execpath;
if (!NPM) throw new Error('Run this script with npm run outlines:continents');
const PACKAGE = new URL('../', import.meta.url);
// The `iso` variant of Natural Earth follows the ISO list of countries: it does not separate Kosovo
// from Serbia, the north of Cyprus from Cyprus, nor Somaliland from Somalia. It leaves holes where countries disagree.

/** Territories smaller than this, in units of the map, get a dotted circle to be seen and clicked. */
const TINY = 9;
const CIRCLE = 10;
/** Islands no further apart than this share one circle. */
const CLOSE = 40;
const DOT = 1.5;
/** Islands smaller than this, in square units of the map, are left out unless they are the whole territory. */
const SMALLEST_ISLAND = 0.3;
/** The same for the islands of a scattered territory: a smaller one cannot be seen, even enlarged. */
const SMALLEST_ISLET = 0.01;
/** Smaller islands get a dot on the maps with `atolls`. */
const SMALLEST_ATOLL = 2;

/**
 * Disputed areas that the `iso` variant leaves out or gives to one side, and whom to draw them with.
 * Unless said otherwise, from the UN map (BNDA and BNDL layers): https://geoservices.un.org/arcgis/rest/services/ClearMap_WebTopo/MapServer
 * A function chooses the owner of each polygon of an area.
 * An area given to anything but a country is neutral. The UN map keeps most of them apart; it colours the Halaib
 * Triangle and Bir Tawil with one country, but behind an administrative line instead of an international border.
 */
const DISPUTED = {
  // UN General Assembly, resolution 68/262, Territorial integrity of Ukraine: https://undocs.org/A/RES/68/262
  Crimea: 'UA',
  // A Non-Self-Governing Territory without an administering power: https://www.un.org/dppa/decolonization/en/nsgt
  'W. Sahara': 'EH',

  // Neutral
  Abyei: 'Abyei', // Sudan and South Sudan
  'Bir Tawil': 'Bir Tawil', // Between Egypt and Sudan, claimed by neither
  'Halayib Triangle': 'Halaib', // Egypt and Sudan
  'Jammu and Kashmir': 'Kashmir', // India and Pakistan
  'Azad Kashmir': 'Kashmir',
  'Gilgit-Baltistan': 'Kashmir',
  'Siachen Glacier': 'Kashmir',
  Demchok: 'Kashmir', // Partly in China on the UN map, too small to be split here
  'Aksai Chin': 'Aksai Chin', // China and India
  'Arunachal Pradesh': 'Arunachal Pradesh', // China and India
  // Japan and Russia: the UN map keeps Kunashir, Shikotan and Habomai apart, and gives Iturup, east of them, to Russia.
  'Kuril Is.': ([outer]) => outer.some(([longitude]) => longitude > 147) ? 'RU' : 'Kuril Islands',

  // Africa
  'Ilemi Triangle': 'SS',
  'Ilemi Triange': 'KE', // Misspelt in Natural Earth: its other side, across the UN border

  // America
  'West of Essequibo River': 'GY',
  'Courantyne Headwaters': 'GY',
  'Lawa Headwaters': 'GF',
  'Corner of Artigas': 'BR',
  'Southern Patagonian Ice Field': 'AR', // The UN border leaves a narrow strip of it to Chile, too thin for this map
  Belize: 'BZ',
  'Guantanamo Bay USNB': 'CU',

  // Asia
  'Golan Heights': 'SY',
  'Shebaa Farms': 'SY', // Shared with Lebanon on the UN map, too small to be split here
  'East Jerusalem': 'PS',
  'Mount Scopus': 'PS',
  "No Man's Land (Fort Latrun)": 'IL',
  "No Man's Land (Jerusalem)": 'PS',
  'Tiran and Sanafir Is.': 'SA',
  'Korean Demilitarized Zone (north)': 'KP',
  'Korean Demilitarized Zone (south)': 'KR',
  'Korean islands under UN jurisdiction': 'KR',
  'Shaksam Valley': 'CN',
  'Tirpani Valleys': 'CN',
  'Bhutan (northwest valleys)': 'CN',
  'Samdu Valleys': 'IN',
  'Bara Hotii Valleys': 'IN',
  'Junagadh and Manavadar': 'IN',
  'Near Om Parvat': 'NP',
  'North Borneo': 'MY',

  // Europe and Oceania
  'Dragonja River': 'SI',
  Olivenza: 'ES',
  Transnistria: 'MD',
  'Swains Island': 'AS',
  'Wake Atoll': 'UM'
};

async function featuresOf(name) {
  const response = await fetch(`${NATURAL_EARTH}/${name}.geojson`);
  if (!response.ok) throw new Error(`${response.status} ${name}`);
  return (await response.json()).features;
}

/** Gives the disputed areas to the countries chosen above, whatever the side Natural Earth took. */
const SETTLE = ['-erase', 'disputed', 'target=countries', '-merge-layers', 'target=countries,disputed', 'force', 'name=countries'];
const DIG_LAKES = ['-erase', 'lakes', 'target=countries', '-drop', 'target=lakes'];

/** Projects, frames and simplifies the countries together, so that their common borders still match. */
function draw(countries, disputed, lakes, { projection, around, frame, width = WIDTH, detail = 1 }, height) {
  const folder = mkdtempSync(join(tmpdir(), 'continents-'));
  const output = join(folder, 'output.json');
  const inputs = Object.entries({ countries, disputed, ...(lakes && { lakes }) }).map(([name, features]) => {
    const file = join(folder, `${name}.json`);
    writeFileSync(file, JSON.stringify({ type: 'FeatureCollection', features }));
    return file;
  });
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', MAPSHAPER, '-i', ...inputs, 'combine-files', 'snap', ...SETTLE, ...(lakes ? DIG_LAKES : []), '-dissolve', 'id', '-clip', `bbox=${around}`, '-proj', projection,
    // Island by island, to keep them all: `keep-shapes` alone keeps only one per country.
    '-clip', `bbox=${frame}`, '-explode', '-simplify', `resolution=${Math.round(width * detail)}x${Math.round(height * detail)}`, 'keep-shapes', '-dissolve', 'id',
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
function circled({ left, right, top, bottom }, points, mainIsland, limit = TINY) {
  const size = Math.max(right - left, bottom - top);
  const [xs, ys] = [mainIsland.map(([x]) => x), mainIsland.map(([, y]) => y)];
  const [west, east, north, south] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const mainSize = Math.max(east - west, south - north);
  const together = size <= CLOSE;
  const centre = together ? [(left + right) / 2, (top + bottom) / 2] : [(west + east) / 2, (north + south) / 2];
  const farthest = Math.max(...points.map(([x, y]) => Math.hypot(x - centre[0], y - centre[1])));
  return {
    size,
    tiny: mainSize < limit,
    // Alone in its circle and too small to be seen
    dot: mainSize < 2 * DOT && (!together || size < 2 * DOT),
    centre,
    radius: together ? Math.max(CIRCLE, Math.ceil(farthest + 1)) : CIRCLE
  };
}

const circle = (x, y, radius) =>
  `M${(x - radius).toFixed(1)},${y.toFixed(1)}a${radius},${radius} 0 1,0 ${2 * radius},0a${radius},${radius} 0 1,0 -${2 * radius},0`;

const around = ([x, y], radius) => Array.from({ length: 24 }, (_, i) => i * Math.PI / 12)
  .map(angle => [x + radius * Math.cos(angle), y + radius * Math.sin(angle)]);

/** The convex hull of some points, as a ring. */
function hullOf(points) {
  const sorted = [...points].sort(([ax, ay], [bx, by]) => ax - bx || ay - by);
  const half = list => list.reduce((hull, point) => {
    const turns = ([ax, ay], [bx, by]) => (bx - ax) * (point[1] - ay) - (by - ay) * (point[0] - ax) > 0;
    while (hull.length > 1 && !turns(hull.at(-2), hull.at(-1))) hull.pop();
    return [...hull, point];
  }, []);
  return [...half(sorted).slice(0, -1), ...half(sorted.reverse()).slice(0, -1)];
}

/** The groups of islands no further apart than `gap`, each with its hull and the zone around it: a circle if it is small. */
function groupsOf(islands, gap = 12) {
  const boxOf = points => [Math.min(...points.map(([x]) => x)), Math.min(...points.map(([, y]) => y)),
    Math.max(...points.map(([x]) => x)), Math.max(...points.map(([, y]) => y))];
  const groups = [];
  for (const island of islands) {
    const [left, top, right, bottom] = boxOf(island);
    const near = groups.filter(group => {
      const [l, t, r, b] = boxOf(group.flat());
      return left - r <= gap && l - right <= gap && top - b <= gap && t - bottom <= gap;
    });
    near.forEach(group => groups.splice(groups.indexOf(group), 1));
    groups.push([island, ...near.flat()]);
  }
  return groups.map(group => {
    const points = group.flat();
    const largest = group.reduce((main, island) => areaOf(island) > areaOf(main) ? island : main, group[0]);
    const [left, top, right, bottom] = boxOf(points);
    const centre = [(left + right) / 2, (top + bottom) / 2];
    const farthest = Math.max(...points.map(([x, y]) => Math.hypot(x - centre[0], y - centre[1])));
    const hull = hullOf(points);
    return {
      centre, hull,
      // Where a dot shows a group too small to be seen
      dot: farthest < DOT ? centre : areaOf(largest) < SMALLEST_ISLET ? largest[0] : undefined,
      zone: farthest + 1 <= CIRCLE ? around(centre, CIRCLE) : hullOf(hull.flatMap(point => around(point, CIRCLE / 2)))
    };
  });
}

/** The closest points of two hulls, `a` on the first and `b` on the second: a corner of one and a point of a side of the other. */
function closest(first, second) {
  const toSides = (corners, ring) => corners.flatMap(corner => ring.map((start, i) => {
    const end = ring[(i + 1) % ring.length];
    const [dx, dy] = [end[0] - start[0], end[1] - start[1]];
    const along = ((corner[0] - start[0]) * dx + (corner[1] - start[1]) * dy) / (dx * dx + dy * dy || 1);
    const kept = Math.max(0, Math.min(1, along));
    const point = [start[0] + kept * dx, start[1] + kept * dy];
    return { corner, point, distance: Math.hypot(corner[0] - point[0], corner[1] - point[1]) };
  }));
  const pairs = [
    ...toSides(first, second).map(({ corner, point, distance }) => ({ a: corner, b: point, distance })),
    ...toSides(second, first).map(({ corner, point, distance }) => ({ a: point, b: corner, distance }))
  ];
  return pairs.reduce((nearest, pair) => pair.distance < nearest.distance ? pair : nearest, pairs[0]);
}

const contains = (ring, [x, y]) => ring.reduce((inside, [x1, y1], i) => {
  const [x2, y2] = ring[(i + 1) % ring.length];
  return (y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1 ? !inside : inside;
}, false);
const meet = (first, second, distance) => distance < 0.01 || first.some(point => contains(second, point)) || second.some(point => contains(first, point));

/** Cuts a ring halfway to the other groups of islands, so that none covers another. */
function shared(ring, group, others) {
  return others.reduce((points, other) => {
    let { a, b, distance } = closest(group.hull, other.hull);
    if (meet(group.hull, other.hull, distance)) {
      // Two halves of an island, such as Saint Martin, are cut halfway between their centres; a circle stays on the land around it.
      if (!other.centre) return points;
      [a, b] = [group.centre, other.centre];
    }
    // Above 0 on the side of the other group
    const side = ([x, y]) => (x - (a[0] + b[0]) / 2) * (b[0] - a[0]) + (y - (a[1] + b[1]) / 2) * (b[1] - a[1]);
    return points.flatMap((point, i) => {
      const next = points[(i + 1) % points.length];
      const [from, to] = [side(point), side(next)];
      const cut = point.map((value, axis) => value + (next[axis] - value) * from / (from - to));
      return [...(from <= 0 ? [point] : []), ...((from < 0 && to > 0) || (from > 0 && to < 0) ? [cut] : [])];
    });
  }, ring);
}

const pathOf = (ring, digits = 1) => `M${ring.map(point => point.map(value => +value.toFixed(digits)).join(',')).join('L')}Z`;

function shapeOf({ type, coordinates }, place, tiny) {
  const all = (type === 'Polygon' ? [coordinates] : coordinates)
    .map(rings => rings.map(ring => ring.slice(0, -1).map(place)))
    .sort(([a], [b]) => areaOf(b) - areaOf(a));
  const polygons = all.filter(([outer], index) => index === 0 || areaOf(outer) >= SMALLEST_ISLAND);
  const points = polygons.flat(2);
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return {
    path: polygons.flat().map(ring => pathOf(ring)).join(''),
    islands: all.map(([outer]) => outer),
    ...circled({ left, right, top, bottom }, points, polygons[0][0], tiny)
  };
}

/** The circle of a tiny country, cut halfway to a small country that it would hide, such as Qatar next to Bahrain. */
function zoneOf({ islands, centre, radius }, small) {
  const group = { hull: hullOf(islands.flat()) };
  const hidden = small.filter(({ hull }) => closest(hull, [centre]).distance < radius);
  const zone = shared(around(centre, radius), group, hidden);
  return hidden.length ? pathOf(zone) : circle(...centre, radius);
}

function elementOf(id, shape, small) {
  const { path, dot, tiny, centre } = shape;
  if (!tiny) return `        <path class="land" id="${id}" d="${path}"></path>`;
  const land = dot ? circle(...centre, DOT) : path;
  return `        <g class="tiny" id="${id}">
            <path class="land" d="${land}"></path>
            <path class="zone" d="${zoneOf(shape, small)}"></path>
        </g>`;
}

const countries = (await featuresOf('ne_10m_admin_0_countries_iso'))
  .map(({ properties, geometry }) => ({ id: properties.ISO_A2_EH, geometry }));
/** The largest lakes of the world, such as the Great Lakes and Lake Victoria. */
const lakes = (await featuresOf('ne_110m_lakes')).map(({ geometry }) => ({ type: 'Feature', properties: {}, geometry }));
const disputed = await featuresOf('ne_10m_admin_0_disputed_areas');
function disputedOf(owners) {
  const absent = Object.keys(owners).filter(name => !disputed.some(({ properties }) => properties.BRK_NAME === name));
  if (absent.length) throw new Error(`Natural Earth has no disputed area named ${absent.join(', ')}`);
  return disputed.filter(({ properties }) => properties.BRK_NAME in owners)
    .flatMap(({ properties, geometry }) => {
      const owner = owners[properties.BRK_NAME];
      if (typeof owner === 'string') return [{ id: owner, geometry }];
      const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
      return polygons.map(coordinates => ({ id: owner(coordinates), geometry: { type: 'Polygon', coordinates } }));
    });
}

/** Where to put a dot on the islands of a group that are too small to be seen: one for those of an atoll. */
function atollsOf(islands) {
  const seen = islands.filter(island => areaOf(island) >= SMALLEST_ATOLL).flat();
  return islands.filter(island => areaOf(island) < SMALLEST_ATOLL).map(island => island[0]).reduce((dots, [x, y]) =>
    [...seen, ...dots].some(([otherX, otherY]) => Math.hypot(x - otherX, y - otherY) < 3 * DOT) ? dots : [...dots, [x, y]], []);
}

/** A territory of tiny islands far from each other: a zone, shared with its neighbours, around each group of islands. */
function scatteredElement({ id, islands, groups }, everyGroup, atolls) {
  const others = everyGroup.filter(group => !groups.includes(group));
  const zones = groups.map(group => shared(group.zone, group, others));
  const marked = atolls ? atollsOf(islands) : [];
  const isMarked = ([[x, y]]) => marked.some(([dotX, dotY]) => Math.hypot(x - dotX, y - dotY) < DOT);
  const dots = atolls ? marked.map(dot => around(dot, DOT))
    : groups.filter(({ dot }) => dot).map(group => shared(around(group.dot, DOT), group, others));
  // The main island first
  const land = islands.filter(island => areaOf(island) >= SMALLEST_ISLET && !isMarked(island));
  return `        <g class="tiny" id="${id}">
            <path class="land" d="${[...land, ...dots].map(ring => pathOf(ring, 2)).join('')}"></path>
            <path class="zone" d="${zones.map(ring => pathOf(ring)).join('')}"></path>
        </g>`;
}

const separator = (left, top, width, height) =>
  `        <path class="separator" d="${pathOf([[left, top], [left + width, top], [left + width, top + height], [left, top + height]])}"></path>`;

/**
 * An enlarged copy of a part of the map, in an empty place: `only` some of its territories, if there are too many.
 * A piece of the continent has no zone.
 */
function insetOf(inset, continent, areas, territories, place, scale) {
  const [left, bottom, right, top] = inset.frame;
  const enlarged = scale * inset.scale;
  const [width, height] = [(right - left) * enlarged, (top - bottom) * enlarged];
  const [x0, y0] = place(inset.at);
  const placeInside = ([x, y]) => [x0 + (x - left) * enlarged, y0 + (top - y) * enlarged];
  const copies = draw(...areas, undefined, { ...continent, frame: inset.frame, width }, height)
    .filter(({ properties: { id } }) => !inset.only || inset.only.includes(id))
    .map(({ properties: { id }, geometry }) => ({ id, ...shapeOf(geometry, placeInside) }));
  // One zone per country, cut halfway to the others.
  copies.filter(({ size }) => inset.only || size < height / 4).forEach(copy => { [copy.group] = groupsOf(copy.islands, height); });
  const cut = copies.filter(({ id, group }) => !group && territories.includes(id));
  if (cut.length) throw new Error(`The inset is too small for ${cut.map(({ id }) => id).join(', ')}`);
  const groups = copies.flatMap(({ group }) => group ?? []);
  copies.filter(({ group }) => group).forEach(copy => {
    copy.zone = shared(copy.group.zone, copy.group, groups.filter(other => other !== copy.group));
  });
  const isTerritory = ({ id, group }) => group && territories.includes(id);
  return {
    countries: copies.filter(isTerritory),
    neighbours: copies.filter(copy => !isTerritory(copy)).map(({ path }) => `        <path class="neighbour" d="${path}"></path>`),
    borders: [separator(x0, y0, width, height), separator(...place([left, top]), (right - left) * scale, (top - bottom) * scale)],
    /** Whether a point of the map is in the part that is enlarged. */
    covers: ([x, y]) => {
      const [cornerX, cornerY] = place([left, top]);
      return x >= cornerX && x <= cornerX + (right - left) * scale && y >= cornerY && y <= cornerY + (top - bottom) * scale;
    }
  };
}

/**
 * The countries of the insets, drawn where they are and in each inset in the same area, so that all take the same colour.
 * Their zone is in the last inset, the most enlarged one, and around their islands out of the insets, such as Bonaire.
 */
function insetElements(insets, shapes, everyGroup) {
  return [...new Set(insets.flatMap(({ countries }) => countries.map(({ id }) => id)))].map(id => {
    const copies = insets.flatMap(({ countries }) => countries.filter(country => country.id === id));
    const shape = shapes.find(one => one.id === id);
    const outside = (shape.groups ?? []).filter(({ centre }) => !insets.some(({ covers }) => covers(centre)));
    const others = everyGroup.filter(group => !shape.groups?.includes(group));
    const zones = [copies.at(-1).zone, ...outside.map(group => shared(group.zone, group, others))];
    return `        <g class="tiny" id="${id}">
            <path class="land" d="${shape.path}${copies.map(({ path }) => path).join('')}"></path>
            <path class="zone" d="${zones.map(ring => pathOf(ring)).join('')}"></path>
        </g>`;
  });
}

/** Territories too far to be in the frame, each in its own inset, all of which can be clicked. `at` is its left and top, on the map. */
function distantOf(continent, areas) {
  return (continent.distant ?? []).map(({ id, centre: [longitude, latitude], size: [width, height], metres, at: [left, top] }) => {
    const halves = [width, height].map(side => side * metres / 2);
    const frame = [-halves[0], -halves[1], ...halves];
    const local = {
      projection: `+proj=laea +lat_0=${latitude} +lon_0=${longitude}`,
      around: [longitude - 20, Math.max(-90, latitude - 10), longitude + 20, Math.min(90, latitude + 10)],
      frame, width
    };
    const [countries, disputed] = areas;
    const isOwn = ({ properties }) => properties.id === id;
    const drawn = draw(countries.filter(isOwn), disputed, undefined, local, height).find(isOwn);
    if (!drawn) throw new Error(`The inset of ${id} is empty`);
    const placeInside = ([x, y]) => [left + (x - frame[0]) / metres, top + (frame[3] - y) / metres];
    const edge = pathOf([[left, top], [left + width, top], [left + width, top + height], [left, top + height]]);
    return { id, edge, path: shapeOf(drawn.geometry, placeInside).path };
  });
}

const distantPaths = ({ path, edge }) => `            <path class="land" d="${path}"></path>
            <path class="zone" d="${edge}"></path>`;

/** Adds its insets to a territory, already in the frame with its closest islands or not. */
function withDistant(id, element, insets) {
  const added = insets.filter(inset => inset.id === id).map(distantPaths).join('\n');
  if (!added) return element;
  if (!element) return `        <g class="tiny" id="${id}">\n${added}\n        </g>`;
  return element.replace(/\n {8}<\/g>$/, () => `\n${added}\n        </g>`);
}

const only = process.argv.slice(2);
for (const continent of CONTINENTS.filter(({ file }) => !only.length || only.includes(file))) {
  const territories = territoriesOf(continent);
  const [left, bottom, right, top] = continent.frame;
  const width = continent.width ?? WIDTH;
  const scale = width / (right - left);
  const height = Math.round((top - bottom) * scale);
  const place = ([x, y]) => [(x - left) * scale, (top - y) * scale];
  const featuresOfAreas = areas => areas.map(({ id, geometry }) =>
    ({ type: 'Feature', properties: { id: continent.attached[id] ?? id }, geometry }));
  const settled = disputedOf({ ...DISPUTED, ...continent.disputed });
  const areas = [featuresOfAreas(countries), featuresOfAreas(settled)];
  const shapes = draw(...areas, continent.lakes && lakes, continent, height).map(({ properties: { id }, geometry }) =>
    ({ id, ...shapeOf(geometry, place, continent.tiny) }));

  const distant = distantOf(continent, areas);
  const missing = territories.filter(id => ![...shapes, ...distant].some(shape => shape.id === id));
  if (missing.length) throw new Error(`${continent.file} does not show ${missing.join(', ')}`);

  // An island of a distant territory is easier to touch in a zone, such as Jan Mayen.
  shapes.filter(shape => distant.some(({ id }) => id === shape.id)).forEach(shape => { shape.tiny = true; });
  const scattered = shapes.filter(({ tiny }) => continent.scattered && tiny);
  scattered.forEach(shape => { shape.groups = groupsOf(shape.islands, continent.gap); });
  // The zones also stop halfway to the small countries.
  const small = shapes.filter(({ id, tiny, size }) => territories.includes(id) && !tiny && size < 3 * CIRCLE)
    .map(({ islands }) => ({ hull: hullOf(islands.flat()) }));
  // On the maps with wide zones, they also stop halfway to each island of the large countries, such as Bougainville.
  const islands = continent.atolls ? shapes.filter(({ id, tiny }) => territories.includes(id) && !tiny)
    .flatMap(shape => shape.islands).filter(island => areaOf(island) >= SMALLEST_ISLAND).map(island => ({ hull: hullOf(island) })) : [];
  const everyGroup = [...scattered.flatMap(({ groups }) => groups), ...small, ...islands];
  const insets = (continent.insets ?? []).map(inset => insetOf(inset, continent, areas, territories, place, scale));
  const isInInset = id => insets.some(({ countries }) => countries.some(country => country.id === id));
  const neighbours = [...shapes.filter(({ id }) => !territories.includes(id))
    .map(({ path }) => `        <path class="neighbour" d="${path}"></path>`), ...insets.flatMap(inset => inset.neighbours)];
  // Circles come last, to stay above the country around them.
  const alone = shapes.filter(({ id }) => territories.includes(id) && !isInInset(id)).sort((a, b) => b.size - a.size)
    .map(shape => withDistant(shape.id, continent.scattered && shape.tiny ? scatteredElement(shape, everyGroup, continent.atolls) : elementOf(shape.id, shape, small), distant));
  const onlyDistant = [...new Set(distant.map(({ id }) => id))].filter(id => !shapes.some(shape => shape.id === id))
    .map(id => withDistant(id, undefined, distant));
  const drawn = [...alone, ...insetElements(insets, shapes, everyGroup), ...onlyDistant];
  // A tiny country already has its circle.
  const marked = shapes.filter(({ id, tiny }) => territories.includes(id) && !tiny && !isInInset(id)).map(({ id }) => id);
  const marks = capitalMarks(marked, MAPSHAPER, continent.projection, place);
  const globe = continent.globe && globeOf(MAPSHAPER, continent.projection, place);
  writeFileSync(fileURLToPath(new URL(`outlines/source/${continent.file}`, PACKAGE)),
    `<svg viewBox="0 ${globe?.top ?? 0} ${width} ${globe?.height ?? height}" id="map-container" xmlns="http://www.w3.org/2000/svg">
    <g id="scaled-map-container">
${[...(globe?.elements ?? []), ...neighbours, ...insets.flatMap(({ borders }) => borders), ...drawn, ...marks].join('\n')}
    </g>
</svg>
`);
  console.log(`${continent.file}: ${drawn.length} territories, ${neighbours.length} neighbours`);
}
