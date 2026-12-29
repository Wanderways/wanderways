import { ExportedTerritory } from '@wanderways/geo-data';

import { preloadFlags } from './preload-flags';

describe('preloadFlags', () => {
  const asked: { src?: string; fetchPriority?: string; onload?: () => void; onerror?: () => void }[] = [];
  const territories = ['FR', 'DE', 'FR-01', 'JP-01', 'ES', 'PT'].map(id => ({ id }) as ExportedTerritory);
  const names = () => asked.map(({ src }) => src?.split('/').at(-1));

  beforeEach(() => {
    asked.length = 0;
    vi.stubGlobal('Image', class { constructor() { asked.push(this); } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('should load a few flags at a time, without passing before the rest', () => {
    preloadFlags(territories);
    expect(names()).toEqual(['fr.webp', 'de.webp', 'FR-01.webp', 'JP-01.webp']);
    expect(asked.every(({ fetchPriority }) => fetchPriority === 'low')).toBe(true);
  });

  it('should go on after each flag, even one that cannot be loaded', () => {
    preloadFlags(territories);
    asked[0].onload!();
    asked[1].onerror!();
    asked[2].onload!();
    expect(names().slice(4)).toEqual(['es.webp', 'pt.webp']);
  });

  it('should ask for nothing on a map of regions, which have no flag', () => {
    preloadFlags([{ id: 'FR-BRE', parent: 'FR' } as ExportedTerritory]);
    expect(asked.length).toBe(0);
  });

  it('should stop when asked', () => {
    const stop = preloadFlags(territories);
    stop();
    asked[0].onload!();
    expect(asked.length).toBe(4);
  });

  it('should load nothing when the player saves data', () => {
    vi.stubGlobal('navigator', { connection: { saveData: true } });
    preloadFlags(territories)();
    expect(asked.length).toBe(0);
  });
});
