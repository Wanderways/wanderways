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

export const CONTINENTS = [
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
    // The same frame, but nothing is attached: each territory of the ISO list is apart
    file: 'europe-iso.svg',
    map: 'europe-countries-iso3166',
    projection: '+proj=laea +lat_0=52 +lon_0=15',
    around: [-100, 5, 140, 90],
    frame: [-2300000, -1950000, 2750000, 2350000],
    attached: {},
    // One country on this list only
    disputed: { Kosovo: 'XK' },
    // The circles of Guernsey and Jersey would cover each other
    scattered: true,
    // The Faroe Islands are just above the usual limit, and too thin for a finger
    tiny: 10,
    /** Out of the frame, each drawn at the same scale in an empty place: `at` is the left and top of its box, in metres. */
    remote: [{ id: 'SJ', frame: [-190000, 2660000, 420000, 3330000], at: [-760000, 2310000] }]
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
    file: 'africa-iso.svg',
    map: 'africa-countries-iso3166',
    projection: '+proj=laea +lat_0=2 +lon_0=17',
    around: [-70, -70, 105, 75],
    // Down to Tristan da Cunha, a little further than the UN map
    frame: [-4750000, -4450000, 4750000, 4150000],
    attached: {},
    scattered: true,
    // The Kerguelen Islands are too thin for a finger
    tiny: 18,
    atolls: true,
    // Of the French Southern Territories, only the Kerguelen Islands, with their capital, are drawn: `alone` leaves out
    // the Scattered Islands around Madagascar, whose sovereignty is disputed.
    remote: [
      { id: 'IO', frame: [5670000, -1140000, 6070000, -680000], at: [4310000, 560000] },
      { id: 'TF', frame: [3790000, -6090000, 4190000, -5760000], at: [4100000, -3950000], alone: true }
    ]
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
    file: 'south-america-iso.svg',
    map: 'south-america-countries-iso3166',
    projection: '+proj=laea +lat_0=-20 +lon_0=-60',
    around: [-130, -80, 10, 40],
    frame: [-3750000, -4200000, 2950000, 3850000],
    attached: {},
    scattered: true,
    // South Georgia and the Falkland Islands are too thin for a finger
    tiny: 20,
    remote: [{ id: 'BV', frame: [3647000, -5078000, 3947000, -4778000], at: [2550000, -3700000] }]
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
    /** The Lesser Antilles, enlarged in the Pacific Ocean: `at` is the left and top of the inset, in metres. */
    insets: [{ frame: [2850000, -3400000, 3435000, -2480000], scale: 2.5, at: [-3900000, -1950000] }],
    lakes: true
  },
  {
    file: 'north-america-iso.svg',
    map: 'north-america-countries-iso3166',
    projection: '+proj=laea +lat_0=45 +lon_0=-90',
    around: [-180, -10, -5, 88],
    // Up to the north of Greenland, and wider to the west, for the inset
    frame: [-4700000, -4300000, 3520000, 4780000],
    attached: {},
    scattered: true,
    insets: [
      // From the Virgin Islands to Grenada
      { frame: [2655000, -3400000, 3435000, -2420000], scale: 2.5, at: [-4650000, -1780000] },
      // In the Atlantic Ocean, the islands around Saint Martin: too small and too close to each other for a finger in the first inset
      // The last one is above: the zones of the two halves are cut in a straight line, and that of SX would cover a part of MF.
      { only: ['AI', 'BL', 'BQ', 'SX', 'MF'], frame: [2849000, -2599000, 2921000, -2496000], scale: 11, at: [2436000, -1220000] }
    ],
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
    file: 'asia-iso.svg',
    map: 'asia-countries-iso3166',
    projection: '+proj=laea +lat_0=25 +lon_0=90',
    around: [-10, -60, 180, 88],
    frame: [-5200000, -3950000, 5850000, 3850000],
    attached: {},
    // Hong Kong and Macao would cover each other
    scattered: true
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
    file: 'oceania-iso.svg',
    map: 'oceania-countries-iso3166',
    projection: '+proj=robin +lon_0=165',
    around: [-180, -90, 180, 90],
    // Further than the UN map: to Pitcairn in the east, and to the Northern Mariana Islands in the north
    frame: [-5300000, -5250000, 6300000, 2400000],
    attached: {},
    scattered: true,
    tiny: 40,
    gap: 45,
    atolls: true,
    remote: [
      { id: 'CX', frame: [-5749000, -1288000, -5409000, -948000], at: [-5250000, -1250000] },
      { id: 'CC', frame: [-6567000, -1452000, -6227000, -1112000], at: [-5250000, -1700000] },
      { id: 'HM', frame: [-7510000, -5814000, -7170000, -5474000], at: [-5250000, -4850000] }
    ]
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
