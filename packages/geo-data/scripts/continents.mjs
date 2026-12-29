/** How the world and each continent are framed, to draw them and to compare them with the UN map. */
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { parse } from 'yaml';

export const MAPSHAPER = 'mapshaper@0.6.102';
/** Public domain */
export const NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/ca96624a56bd078437bca8184e78163e5039ad19/geojson';
/** Unless an outline has its own. */
export const WIDTH = 1000;

/** The territories drawn with their identifier, not in grey. */
export function territoriesOf({ map, others = [] }) {
  const { territories } = parse(readFileSync(new URL(`../data/maps/${map}.yaml`, import.meta.url), 'utf8'));
  return [...territories, ...others];
}

/** In the Pacific Ocean */
const LESSER_ANTILLES = { frame: [2850000, -3400000, 3435000, -2480000], scale: 2.5, at: [-3900000, -1950000] };

const OUTLINES = [
  {
    file: 'europe-un.svg',
    /** The map whose territories are drawn; every other country is a neighbour. */
    map: 'europe-countries-un',
    /** Not on that map, but on another one with the same outline: Cyprus is in the European Union. */
    others: ['CY'],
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
  },
  {
    file: 'north-america-un.svg',
    map: 'north-america-countries-un',
    projection: '+proj=laea +lat_0=45 +lon_0=-90',
    around: [-180, -10, -5, 88],
    // From the first Aleutian Islands to Barbados; Hawaii is left out
    frame: [-3950000, -4300000, 3520000, 4330000],
    // Puerto Rico, the Virgin Islands of the United States and Navassa Island
    attached: { PR: 'US', VI: 'US', UM: 'US' },
    /** Enlarged parts of the map: `at` is the left and top of the inset, in metres. */
    insets: [LESSER_ANTILLES],
    lakes: true
  },
  {
    file: 'asia-un.svg',
    map: 'asia-countries-un',
    projection: '+proj=laea +lat_0=25 +lon_0=90',
    around: [-10, -60, 180, 88],
    // From Turkey to the Indonesian side of New Guinea; Russia goes on to the north
    frame: [-5200000, -3950000, 5850000, 3850000],
    // Taiwan as on the UN map of the world
    attached: { HK: 'CN', MO: 'CN', TW: 'CN' }
  },
  {
    file: 'oceania-un.svg',
    map: 'oceania-countries-un',
    // Like the world, but cut in the Atlantic Ocean: the 180th meridian crosses this map
    projection: '+proj=robin +lon_0=165',
    around: [-180, -90, 180, 90],
    // From Australia to the last islands of Kiribati, and from the Marshall Islands to New Zealand
    frame: [-5300000, -5250000, 4600000, 2050000],
    // As on the UN map of the world
    attached: { NF: 'AU', CC: 'AU', CX: 'AU', CK: 'NZ', NU: 'NZ', TK: 'NZ' },
    scattered: true,
    // The islands of Fiji, the Solomon Islands and Vanuatu are too thin for a finger
    tiny: 40,
    /** Islands no further apart than this share one zone, in units of the map: here, one for most countries. */
    gap: 45,
    /** A dot on each atoll: most cannot be seen. */
    atolls: true
  },
  {
    file: 'world-country-iso.svg',
    map: 'world-countries-iso3166',
    width: 2000,
    // Cut in the Bering Strait, just east of American Samoa
    projection: '+proj=robin +lon_0=12',
    around: [-180, -90, 180, 90],
    frame: [-17150000, -8650000, 17150000, 8400000],
    attached: {},
    // One country on this list only
    disputed: { Kosovo: 'XK' },
    scattered: true,
    tiny: 5,
    lakes: true,
    // The ocean and the edge of the Earth, where the map is cut
    globe: true,
    // Fewer points than on a continent, for a lighter file
    detail: 0.6
  }
];

/** The same continent for the ISO list, where every area is a territory of its own, with what changes in its frame. */
function iso(continent, changes = {}) {
  const outline = OUTLINES.find(({ file }) => file === `${continent}-un.svg`);
  return { ...outline, file: `${continent}-iso.svg`, map: `${continent}-countries-iso3166`, others: [], attached: {}, ...changes };
}

/** `distant` territories are drawn in an inset: at its `size` on the map, a unit is this many `metres`. */
export const CONTINENTS = [
  ...OUTLINES,
  iso('europe', {
    disputed: { Kosovo: 'XK' },
    scattered: true,
    // At the scale of the map, south of its place: Jan Mayen is in the frame
    distant: [{ id: 'SJ', centre: [21.5, 78.8], size: [110, 95], metres: 5050, at: [300, 45] }]
  }),
  iso('africa', {
    // The islands around Madagascar, Ascension and Tristan da Cunha each get a zone.
    scattered: true,
    // Down to Tristan da Cunha
    frame: [-4750000, -4550000, 4750000, 4150000],
    distant: [
      // Diego Garcia, the largest of the Chagos and the only one with inhabitants, then Kerguelen
      { id: 'IO', centre: [72.42, -7.34], size: [70, 70], metres: 450, at: [920, 745] },
      { id: 'TF', centre: [69.5, -49.3], size: [70, 70], metres: 3000, at: [920, 830] }
    ]
  }),
  iso('south-america', {
    // Down to the South Sandwich Islands
    frame: [-3750000, -4620000, 2950000, 3850000],
    distant: [{ id: 'BV', centre: [3.41, -54.42], size: [60, 60], metres: 300, at: [930, 1120] }]
  }),
  iso('north-america', {
    // Up to the north of Greenland
    frame: [-3950000, -4300000, 3520000, 4700000],
    scattered: true,
    insets: [LESSER_ANTILLES, {
      // In the Atlantic Ocean: too small and too close to each other for the first inset
      only: ['AI', 'BL', 'BQ', 'MF', 'SX'], frame: [2853000, -2599000, 2921000, -2496000], scale: 11, at: [2480000, -1220000]
    }]
  }),
  iso('asia', { scattered: true }),
  iso('oceania', {
    // From the Cocos Islands to the Pitcairn Islands, at the same scale as the UN map
    frame: [-6600000, -5250000, 6700000, 2450000],
    width: 1343,
    distant: [{ id: 'HM', centre: [73.5, -53.1], size: [60, 60], metres: 1200, at: [20, 660] }]
  })
];
