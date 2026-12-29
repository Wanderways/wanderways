import { ExportedTerritory } from '@wanderways/geo-data';

/** Countries (FR) come from the flag-icons package, and the territories inside them (FR-01) from this site. */
export function flagUrl(territoryId: string): string {
  return `/assets/flags/${fileName(territoryId)}.svg`;
}

/** The same flags for a small display, drawn by `scripts/light-flags.mjs`: a detailed SVG can weigh 100 times more. */
export function lightFlagUrl(territoryId: string): string {
  return `/assets/flags/light/${fileName(territoryId)}.webp`;
}

/** The light flag of a territory, if it has one: the site has none for the regions, right under a country. */
export function territoryFlagUrl({ id, parent }: Pick<ExportedTerritory, 'id' | 'parent'>): string | undefined {
  const isRegion = !isCountry(id) && parent !== undefined && isCountry(parent);
  return isRegion ? undefined : lightFlagUrl(id);
}

/** The flags of countries all have the same shape, 4:3. */
export function isCountry(territoryId: string): boolean {
  return !territoryId.includes('-');
}

function fileName(territoryId: string): string {
  return isCountry(territoryId) ? territoryId.toLowerCase() : territoryId;
}

/** The flag shown next to the name of a map, in small. */
export function mapFlagUrl(mapId: string): string {
  if (mapId.startsWith('FRANCE_')) return lightFlagUrl('FR');
  if (mapId.startsWith('JAPAN_')) return lightFlagUrl('JP');
  if (mapId.startsWith('EUROPEAN_UNION')) return lightFlagUrl('EU');
  if (mapId.includes('_COUNTRIES_UN')) return lightFlagUrl('UN');
  return '/assets/icons/globe.svg';
}

/** The flag of a group of maps, or a globe for a group without one, such as the world. */
export function groupFlagUrl(flag: string | undefined): string {
  return flag ? flagUrl(flag) : '/assets/icons/globe.svg';
}

/** Shown under the flag of a group until it covers it. */
export function lightGroupFlagUrl(flag: string | undefined): string {
  return flag ? lightFlagUrl(flag) : '/assets/icons/globe.svg';
}
