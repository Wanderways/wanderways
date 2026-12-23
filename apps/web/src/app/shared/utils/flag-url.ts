const FLAG_FOLDERS: Record<string, string> = {
  'france-departments': 'FRANCE_DEPARTMENTS',
  'japan-prefectures': 'JAPAN_PREFECTURES',
  'world-country-iso': 'WORLD_COUNTRIES_ISO3166'
};

/** Territories drawn on the same outline keep their flags in the same folder. */
export function flagUrl(outline: string, territoryId: string): string {
  return `./assets/maps/flags/${FLAG_FOLDERS[outline]}/flag_${territoryId}.svg`;
}
