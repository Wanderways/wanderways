import { ExportedTerritory } from '@wanderways/geo-data';

import { territoryFlagUrl } from './flag-url';

/** Few at a time, so that whatever the player asks for goes first. */
const AT_ONCE = 4;

/**
 * Loads the flags of a map in the background, to show each one as soon as its territory is found.
 * Not when the player asks the browser to save data. Returns what stops the loading.
 */
export function preloadFlags(territories: readonly ExportedTerritory[]): () => void {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
  if (connection?.saveData) return () => undefined;

  const waiting = territories.map(territoryFlagUrl).filter(url => url !== undefined);
  // Kept until the end: the browser may forget a picture that nothing uses.
  const loaded: HTMLImageElement[] = [];
  const loadNext = () => {
    const url = waiting.shift();
    if (!url) return;
    const flag = new Image();
    flag.fetchPriority = 'low';
    // A flag that cannot be loaded must not stop the others.
    flag.onload = flag.onerror = loadNext;
    flag.src = url;
    loaded.push(flag);
  };
  for (let i = 0; i < AT_ONCE; i++) loadNext();
  return () => {
    waiting.length = 0;
    loaded.length = 0;
  };
}
