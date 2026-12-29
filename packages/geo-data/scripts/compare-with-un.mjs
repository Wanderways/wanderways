// Compares the published outlines with the UN map, on a grid of points (docs/adr/0008-cartes-des-continents.md).
// Usage: npm run outlines:compare [-- asia-un.svg]
/* global fetch */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { URL } from 'node:url';
import { CONTINENTS, MAPSHAPER, NATURAL_EARTH, territoriesOf, WIDTH } from './continents.mjs';

const NPM = process.env.npm_execpath;
if (!NPM) throw new Error('Run this script with npm run outlines:compare');
/** The areas of the UN map, simplified to 0.02 degree: about 2 km. */
const UN_MAP = 'https://geoservices.un.org/arcgis/rest/services/ClearMap_WebTopo/MapServer/110/query?where=1%3D1&outFields=iso3cd,maplab&returnGeometry=true&outSR=4326&maxAllowableOffset=0.02&geometryPrecision=4&f=geojson';
/** Between two points, in units of the map. */
const STEP = 1;
/** Two maps never draw a border at the same place: a difference thinner than this, in points, counts only if it takes most of an area. */
const THICKNESS = 5;

/** How far from its place an accepted difference may be, in units of the map. */
const NEAR = 10;

/** Our code of each area of the UN map. Those not listed, such as Kashmir (xJK), are neutral for the UN. */
const CODES = Object.fromEntries((
  'ABW:AW AFG:AF AGO:AO AIA:AI ALA:AX ALB:AL AND:AD ARE:AE ARG:AR ARM:AM ASM:AS ATA:AQ ATF:TF ATG:AG AUS:AU ' +
  'AUT:AT AZE:AZ BDI:BI BEL:BE BEN:BJ BES:BQ BFA:BF BGD:BD BGR:BG BHR:BH BHS:BS BIH:BA BLM:BL BLR:BY BLZ:BZ ' +
  'BMU:BM BOL:BO BRA:BR BRB:BB BRN:BN BTN:BT BVT:BV BWA:BW CAF:CF CAN:CA CCK:CC CHE:CH CHL:CL CHN:CN CIV:CI ' +
  'CMR:CM COD:CD COG:CG COK:CK COL:CO COM:KM CPV:CV CRI:CR CUB:CU CUW:CW CXR:CX CYM:KY CYP:CY CZE:CZ DEU:DE ' +
  'DJI:DJ DMA:DM DNK:DK DOM:DO DZA:DZ ECU:EC EGY:EG ERI:ER ESH:EH ESP:ES EST:EE ETH:ET FIN:FI FJI:FJ FLK:FK ' +
  'FRA:FR FRO:FO FSM:FM GAB:GA GBR:GB GEO:GE GGY:GG GHA:GH GIB:GI GIN:GN GLP:GP GMB:GM GNB:GW GNQ:GQ GRC:GR ' +
  'GRD:GD GRL:GL GTM:GT GUF:GF GUM:GU GUY:GY HKG:HK HMD:HM HND:HN HRV:HR HTI:HT HUN:HU IDN:ID IMN:IM IND:IN ' +
  'IOT:IO IRL:IE IRN:IR IRQ:IQ ISL:IS ISR:IL ITA:IT JAM:JM JEY:JE JOR:JO JPN:JP KAZ:KZ KEN:KE KGZ:KG KHM:KH ' +
  'KIR:KI KNA:KN KOR:KR KWT:KW LAO:LA LBN:LB LBR:LR LBY:LY LCA:LC LIE:LI LKA:LK LSO:LS LTU:LT LUX:LU LVA:LV ' +
  'MAC:MO MAF:MF MAR:MA MCO:MC MDA:MD MDG:MG MDV:MV MEX:MX MHL:MH MKD:MK MLI:ML MLT:MT MMR:MM MNE:ME MNG:MN ' +
  'MNP:MP MOZ:MZ MRT:MR MSR:MS MTQ:MQ MUS:MU MWI:MW MYS:MY MYT:YT NAM:NA NCL:NC NER:NE NFK:NF NGA:NG NIC:NI ' +
  'NIU:NU NLD:NL NOR:NO NPL:NP NRU:NR NZL:NZ OMN:OM PAK:PK PAN:PA PCN:PN PER:PE PHL:PH PLW:PW PNG:PG POL:PL ' +
  'PRI:PR PRK:KP PRT:PT PRY:PY PSE:PS PYF:PF QAT:QA REU:RE ROU:RO RUS:RU RWA:RW SAU:SA SDN:SD SEN:SN SGP:SG ' +
  'SGS:GS SHN:SH SJM:SJ SLB:SB SLE:SL SLV:SV SMR:SM SOM:SO SPM:PM SRB:RS SSD:SS STP:ST SUR:SR SVK:SK SVN:SI ' +
  'SWE:SE SWZ:SZ SXM:SX SYC:SC SYR:SY TCA:TC TCD:TD TGO:TG THA:TH TJK:TJ TKL:TK TKM:TM TLS:TL TON:TO TTO:TT ' +
  'TUN:TN TUR:TR TUV:TV TWN:TW TZA:TZ UGA:UG UKR:UA UMI:UM URY:UY USA:US UZB:UZ VAT:VA VCT:VC VEN:VE VGB:VG ' +
  'VIR:VI VNM:VN VUT:VU WLF:WF WSM:WS YEM:YE ZAF:ZA ZMB:ZM ZWE:ZW'
).split(' ').map((pair) => pair.split(':')));

const HALAIB = 'the Halaib Triangle, coloured with Sudan but behind an administrative line: disputed with Egypt';
const BASES = 'the British bases of Cyprus, too small to be drawn apart';
const KOSOVO = 'Kosovo, apart on the ISO maps only (docs/adr/0008-cartes-des-continents.md)';
const LAGOON = 'the Garabogazköl, a lagoon of the Caspian Sea';
/** Differences that we want: what we draw, what the UN draws, around which point of the map, on how many points at most, and why. */
const ACCEPTED = [
  { file: 'africa-un.svg', difference: 'grey here, SDN for the UN', near: [702, 196], points: 240, why: HALAIB },
  { file: 'world-country-iso.svg', difference: 'grey here, SDN for the UN', near: [1126, 350], points: 70, why: HALAIB },
  { file: 'asia-un.svg', difference: 'CY here, xUK for the UN', near: [30, 141], points: 3, why: BASES },
  { file: 'europe-un.svg', difference: 'CY here, xUK for the UN', near: [794, 795], points: 3, why: BASES },
  { file: 'world-country-iso.svg', difference: 'CY here, xUK for the UN', near: [1108, 273], points: 3, why: BASES },
  { file: 'asia-un.svg', difference: 'nothing here, TKM for the UN', near: [201, 141], points: 170, why: LAGOON },
  { file: 'world-country-iso.svg', difference: 'nothing here, TKM for the UN', near: [1209, 232], points: 70, why: LAGOON },
  { file: 'africa-iso.svg', difference: 'grey here, SDN for the UN', near: [702, 196], points: 240, why: HALAIB },
  { file: 'asia-iso.svg', difference: 'CY here, xUK for the UN', near: [30, 141], points: 3, why: BASES },
  { file: 'asia-iso.svg', difference: 'nothing here, TKM for the UN', near: [201, 141], points: 170, why: LAGOON },
  { file: 'europe-iso.svg', difference: 'XK here, SRB for the UN', near: [551, 668], points: 440, why: KOSOVO }
];

const outline = (file) => JSON.parse(readFileSync(new URL(`../outlines/${file}.json`, import.meta.url), 'utf8'));

/** Waters that the UN map counts as land: the large lakes, as we draw them, the Caspian Sea and the ice shelves of Antarctica. */
async function watersOf() {
  const files = ['ne_110m_lakes', 'ne_50m_geography_marine_polys', 'ne_50m_antarctic_ice_shelves_polys'];
  const [lakes, seas, ice] = await Promise.all(files.map(async (name) => (await download(`${NATURAL_EARTH}/${name}.geojson`)).features));
  return [...lakes, ...seas.filter(({ properties }) => properties.name === 'Caspian Sea'), ...ice]
    .map(({ geometry }) => ({ type: 'Feature', properties: { iso3cd: 'water' }, geometry }));
}

async function download(address) {
  const response = await fetch(address);
  if (!response.ok) throw new Error(`${response.status} ${address}`);
  return response.json();
}

/** Projects the UN map like our outline, in the units of its drawing. `densify` bends its long straight borders, such as the 49th parallel. */
function project(folder, input, { file, projection, around, frame, width = WIDTH }) {
  const output = join(folder, `${file}.json`);
  execFileSync(process.execPath, [NPM, 'exec', '--yes', '--', MAPSHAPER, '-i', input, '-clip', `bbox=${around}`, '-proj', projection, 'densify',
    '-clip', `bbox=${frame}`, '-o', output, 'format=geojson', 'gj2008'], { stdio: ['ignore', 'ignore', 'inherit'] });
  const [left, , right, top] = frame;
  const scale = width / (right - left);
  // Without any area in the frame, such as the waters around Oceania, there are no features.
  const { features = [] } = JSON.parse(readFileSync(output, 'utf8'));
  return features.filter(({ geometry }) => geometry).map(({ properties, geometry }) => ({
    id: properties.iso3cd.trim(),
    rings: (geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates).flat()
      .map((ring) => ring.map(([x, y]) => [(x - left) * scale, (top - y) * scale]))
  }));
}

/** The land of an outline, with that of the tiny countries, but neither their zones nor the frame of an inset. */
function landOf({ contentPath, contentGroup }) {
  const tiny = contentGroup.flatMap(({ id, contentPath: paths }) => paths.map((path) => ({ ...path, id })));
  return [...contentPath, ...tiny].filter((path) => ['land', 'neighbour'].includes(path.class) && path.d).map(({ id, d: drawn }) => {
    // The dot of a country too small to be seen: the square in its circle
    const d = drawn.replace(/M([\d.-]+),([\d.-]+)a([\d.]+),[^M]*/g, (_, x, y, radius) =>
      `M${x},${y}L${+x + +radius},${y - radius}L${+x + 2 * radius},${y}L${+x + +radius},${+y + +radius}Z`);
    if (/[^MLZ\d.,-]/.test(d)) throw new Error(`Only straight lines can be compared: ${id}`);
    return { id: id || 'grey', rings: d.split('M').slice(1).map((ring) => ring.replace('Z', '').split('L').map((point) => point.split(',').map(Number))) };
  });
}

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

function compare(continent, un, waters, folder) {
  const { file, attached, width = WIDTH, frame: [left, bottom, right, top] } = continent;
  const territories = territoriesOf(continent);
  /** What we should draw there: a country to find, with the areas attached to it, or anything else in grey. */
  const expected = (area) => {
    const country = attached[CODES[area]] ?? CODES[area];
    return territories.includes(country) ? country : 'grey';
  };
  const columns = Math.ceil(width / STEP);
  const rows = Math.ceil((top - bottom) * width / (right - left) / STEP);
  const ours = paint(landOf(outline(file)), columns, rows);
  const theirs = paint(project(folder, un, continent), columns, rows);
  const water = paint(project(folder, waters, continent), columns, rows);

  // Where the UN has land. The coasts are not compared: a missing strip or islet is thinner than THICKNESS.
  const areas = {};
  const wrong = Array.from(theirs, (area, i) => {
    const id = ours[i];
    if (!area || (!id && water[i])) return undefined;
    if (id) {
      areas[area] ??= { points: 0, wrong: 0 };
      areas[area].points++;
      if (id === expected(area)) return undefined;
      areas[area].wrong++;
    }
    return `${id ?? 'nothing'} here, ${area} for the UN`;
  });
  const isMostlyWrong = (area) => areas[area]?.wrong * 2 > areas[area]?.points;

  const all = Object.values(areas);
  const land = all.reduce((sum, { points }) => sum + points, 0);
  if (!land) throw new Error(`Nothing to compare: ${file}`);
  const agreed = land - all.reduce((sum, { wrong: count }) => sum + count, 0);
  console.log(`${file}: ${(100 * agreed / land).toFixed(2)} % of ${land} points agree`);
  const compared = new Set(Object.keys(areas).map(expected));
  const missing = territories.filter((id) => !compared.has(id));
  if (missing.length) console.log(`  not compared, too small or not apart on the UN map: ${missing.join(', ')}`);
  return patchesOf(wrong, columns)
    .filter(({ thick, first }) => thick || (ours[first] && isMostlyWrong(theirs[first])))
    .map((patch) => ({ file, ...patch }));
}

/** Gathers the neighbouring points with the same difference: each patch is judged on its own. */
function patchesOf(wrong, columns) {
  const reach = (THICKNESS - 1) / 2;
  const isThick = (i) => {
    for (let y = -reach; y <= reach; y++) for (let x = -reach; x <= reach; x++) if (wrong[i + y * columns + x] !== wrong[i]) return false;
    return true;
  };
  const seen = new Uint8Array(wrong.length);
  const patches = [];
  wrong.forEach((difference, first) => {
    if (!difference || seen[first]) return;
    const points = [first];
    seen[first] = 1;
    let thick = 0;
    for (const i of points) {
      if (isThick(i)) thick++;
      for (const next of [i - 1, i + 1, i - columns, i + columns]) {
        if (wrong[next] !== difference || seen[next]) continue;
        seen[next] = 1;
        points.push(next);
      }
    }
    const middle = (value) => Math.round(points.reduce((sum, i) => sum + value(i), 0) / points.length * STEP);
    patches.push({ difference, first, thick, points: points.length, at: [middle((i) => i % columns), middle((i) => Math.floor(i / columns))] });
  });
  return patches;
}

const only = process.argv.slice(2);
const chosen = CONTINENTS.filter(({ file }) => !only.length || only.includes(file));
if (!chosen.length) throw new Error(`Unknown outline: ${only}`);
const [map, water] = await Promise.all([download(UN_MAP), watersOf()]);
if (!map.features?.length) throw new Error('The UN map is empty');

const folder = mkdtempSync(join(tmpdir(), 'un-map-'));
let differences;
try {
  const un = join(folder, 'un.json');
  writeFileSync(un, JSON.stringify(map));
  const waters = join(folder, 'waters.json');
  writeFileSync(waters, JSON.stringify({ type: 'FeatureCollection', features: water }));
  differences = chosen.flatMap((continent) => compare(continent, un, waters, folder));
} finally {
  rmSync(folder, { recursive: true });
}

for (const { file, difference, points, at } of differences) {
  const accepted = ACCEPTED.find((one) => one.file === file && one.difference === difference && points <= one.points
    && Math.hypot(at[0] - one.near[0], at[1] - one.near[1]) < NEAR);
  console.log(`  ${accepted ? 'accepted' : 'UNEXPECTED'}: ${file}, ${difference}, around ${at} (${points} points)${accepted ? `: ${accepted.why}` : ''}`);
  if (!accepted) process.exitCode = 1;
}
