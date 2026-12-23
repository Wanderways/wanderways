/** Width of a desktop screen, which pages generated at build time are laid out for. */
const DESKTOP_WIDTH = 1440;

/** Whether the code runs in a browser, rather than at build time to generate a page. */
export function inBrowser(): boolean {
  return typeof window !== 'undefined';
}

/** Width of the window, or of a desktop screen when a page is generated at build time. */
export function windowWidth(): number {
  return inBrowser() ? window.innerWidth : DESKTOP_WIDTH;
}
