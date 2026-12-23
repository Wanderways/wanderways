/** Countries (FR) come from the flag-icons package, and the territories inside them (FR-01) from this site. */
export function flagUrl(territoryId: string): string {
  const isCountry = !territoryId.includes('-');
  return `./assets/flags/${isCountry ? territoryId.toLowerCase() : territoryId}.svg`;
}

/** The flag shown next to the name of a map. */
export function mapFlagUrl(mapId: string): string {
  if (mapId.startsWith('FRANCE_')) return flagUrl('FR');
  if (mapId.startsWith('JAPAN_')) return flagUrl('JP');
  if (mapId.startsWith('WORLD_COUNTRIES_UN')) return flagUrl('UN');
  return './assets/icons/globe.svg';
}
