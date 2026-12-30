import { inBrowser } from './window-width';

/**
 * What the site keeps about the player, in this browser only: the page "Learn more" says so.
 * The browser may refuse to keep anything: the game goes on without it.
 * Read again each time: another tab may have changed it.
 */
export function readKept(key: string): Record<string, unknown> {
  if (!inBrowser()) return {};
  try {
    return asRecord(JSON.parse(localStorage.getItem(key) ?? '{}'));
  } catch {
    return {};
  }
}

export function keepInBrowser(key: string, value: Record<string, unknown>): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private browsing or no room left.
  }
}

export function eraseKept(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    // Nothing could be kept either.
  }
}

/** Empty when it is something else: the player may have changed it by hand. */
export function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) ? { ...value } : {};
}
