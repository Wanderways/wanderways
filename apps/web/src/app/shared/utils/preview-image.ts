import site from '../addresses/site.json';

/** The maps with a picture of 1200×630, the size sites show when a page is shared. */
const MAPS_WITH_PREVIEW = new Set([
  'AFRICA_COUNTRIES_UN', 'AFRICA_COUNTRIES_UN_CAPITAL',
  'ASIA_COUNTRIES_UN', 'ASIA_COUNTRIES_UN_CAPITAL',
  'EUROPE_COUNTRIES_UN', 'EUROPE_COUNTRIES_UN_CAPITAL',
  'EUROPEAN_UNION', 'EUROPEAN_UNION_CAPITAL',
  'FRANCE_DEPARTMENTS', 'FRANCE_DEPARTMENTS_CAPITAL',
  'JAPAN_PREFECTURES', 'JAPAN_PREFECTURES_CAPITAL',
  'NORTH_AMERICA_COUNTRIES_UN', 'NORTH_AMERICA_COUNTRIES_UN_CAPITAL',
  'OCEANIA_COUNTRIES_UN', 'OCEANIA_COUNTRIES_UN_CAPITAL',
  'SCHENGEN_AREA', 'SCHENGEN_AREA_CAPITAL',
  'SOUTH_AMERICA_COUNTRIES_UN', 'SOUTH_AMERICA_COUNTRIES_UN_CAPITAL',
  'WORLD_COUNTRIES_ISO3166', 'WORLD_COUNTRIES_ISO3166_CAPITAL',
  'WORLD_COUNTRIES_UN', 'WORLD_COUNTRIES_UN_CAPITAL'
]);
const DEFAULT_MAP = 'WORLD_COUNTRIES_ISO3166';

/** The picture shown when a page is shared: the map's own, or the world's for the other pages. */
export function previewImage(mapId?: string): string {
  const id = mapId && MAPS_WITH_PREVIEW.has(mapId) ? mapId : DEFAULT_MAP;
  return `${site.origin}/assets/thumbnails/${id}/preview.jpg`;
}
