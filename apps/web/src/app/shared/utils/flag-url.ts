const REGIONAL_FLAGS: Record<string, string> = {
  FR: './assets/maps/flags/FRANCE_DEPARTMENTS/flag_',
  JP: './assets/maps/flags/JAPAN_PREFECTURES/flag_'
};

/** Countries have two letters (FR), and the territories inside them more (FR-01). */
export function flagUrl(territoryId: string): string {
  const [country, subdivision] = territoryId.split('-');
  return subdivision
    ? `${REGIONAL_FLAGS[country]}${territoryId}.svg`
    : `./assets/flags/${country.toLowerCase()}.svg`;
}

/** The flag shown next to the name of a map. */
export function mapFlagUrl(mapId: string): string {
  if (mapId.startsWith('FRANCE_')) return flagUrl('FR');
  if (mapId.startsWith('JAPAN_')) return flagUrl('JP');
  if (mapId.startsWith('WORLD_COUNTRIES_UN')) return flagUrl('UN');
  return './assets/icons/globe.svg';
}
