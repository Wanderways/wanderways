import { flagRatio, flagUrl, groupFlagUrl, lightFlagUrl, lightGroupFlagUrl, mapFlagUrl, territoryFlagUrl } from './flag-url';

describe('flags', () => {
  it('should tell countries from the territories inside them', () => {
    expect(flagUrl('FR')).toBe('/assets/flags/fr.svg');
    expect(flagUrl('FR-2A')).toBe('/assets/flags/FR-2A.svg');
    expect(flagUrl('JP-01')).toBe('/assets/flags/JP-01.svg');
  });

  it('should give a light version of each flag', () => {
    expect(lightFlagUrl('FR')).toBe('/assets/flags/light/fr.webp');
    expect(lightFlagUrl('FR-2A')).toBe('/assets/flags/light/FR-2A.webp');
  });

  it('should know the shape of each flag before it arrives', () => {
    expect(flagRatio('FR')).toBe(4 / 3);
    expect(flagRatio('FR-12')).toBe(3 / 2);
    expect(flagRatio('FR-75')).toBe(1);
    expect(flagRatio('FR-01')).toBeCloseTo(5 / 3);
  });

  it('should know that regions have no flag', () => {
    expect(territoryFlagUrl({ id: 'FR-BRE', parent: 'FR' })).toBeUndefined();
    expect(territoryFlagUrl({ id: 'FR-29', parent: 'FR-BRE' })).toBe('/assets/flags/light/FR-29.webp');
    expect(territoryFlagUrl({ id: 'FR', parent: 'EUROPE' })).toBe('/assets/flags/light/fr.webp');
  });

  it('should give each map a flag', () => {
    expect(mapFlagUrl('FRANCE_DEPARTMENTS_CAPITAL')).toBe('/assets/flags/light/fr.webp');
    expect(mapFlagUrl('JAPAN_PREFECTURES')).toBe('/assets/flags/light/jp.webp');
    expect(mapFlagUrl('WORLD_COUNTRIES_UN')).toBe('/assets/flags/light/un.webp');
    expect(mapFlagUrl('EUROPE_COUNTRIES_UN_CAPITAL')).toBe('/assets/flags/light/un.webp');
    expect(mapFlagUrl('EUROPEAN_UNION_CAPITAL')).toBe('/assets/flags/light/eu.webp');
    // Four of its countries are not in the European Union.
    expect(mapFlagUrl('SCHENGEN_AREA')).toBe('/assets/icons/globe.svg');
    expect(mapFlagUrl('WORLD_COUNTRIES_ISO3166')).toBe('/assets/icons/globe.svg');
  });

  it('should give each group a flag, or a globe', () => {
    expect(groupFlagUrl('JP')).toBe('/assets/flags/jp.svg');
    expect(lightGroupFlagUrl('JP')).toBe('/assets/flags/light/jp.webp');
    expect(lightGroupFlagUrl(undefined)).toBe('/assets/icons/globe.svg');
    expect(groupFlagUrl(undefined)).toBe('/assets/icons/globe.svg');
  });
});
