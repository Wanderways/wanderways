import { flagUrl, groupFlagUrl, mapFlagUrl } from './flag-url';

describe('flags', () => {
  it('should tell countries from the territories inside them', () => {
    expect(flagUrl('FR')).toBe('/assets/flags/fr.svg');
    expect(flagUrl('FR-2A')).toBe('/assets/flags/FR-2A.svg');
    expect(flagUrl('JP-01')).toBe('/assets/flags/JP-01.svg');
  });

  it('should give each map a flag', () => {
    expect(mapFlagUrl('FRANCE_DEPARTMENTS_CAPITAL')).toBe('/assets/flags/fr.svg');
    expect(mapFlagUrl('JAPAN_PREFECTURES')).toBe('/assets/flags/jp.svg');
    expect(mapFlagUrl('WORLD_COUNTRIES_UN')).toBe('/assets/flags/un.svg');
    expect(mapFlagUrl('EUROPE_COUNTRIES_UN_CAPITAL')).toBe('/assets/flags/un.svg');
    expect(mapFlagUrl('EUROPEAN_UNION_CAPITAL')).toBe('/assets/flags/eu.svg');
    // Four of its countries are not in the European Union.
    expect(mapFlagUrl('SCHENGEN_AREA')).toBe('/assets/icons/globe.svg');
    expect(mapFlagUrl('WORLD_COUNTRIES_ISO3166')).toBe('/assets/icons/globe.svg');
  });

  it('should give each group a flag, or a globe', () => {
    expect(groupFlagUrl('JP')).toBe('/assets/flags/jp.svg');
    expect(groupFlagUrl(undefined)).toBe('/assets/icons/globe.svg');
  });
});
