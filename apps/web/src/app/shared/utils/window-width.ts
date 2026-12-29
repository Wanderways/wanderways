/** Whether the code runs in a browser, rather than at build time to generate a page. */
export function inBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Class of what is only written for a large screen in the generated pages: until the site starts,
 * the styles alone can put it right on a small one. Empty in a browser.
 */
export const GENERATED_CLASS = inBrowser() ? '' : 'generated';

/**
 * Whether the window is below `$large-screen`, exactly like `$below-large-screen` in the styles.
 * The width in pixels is not enough: with the zoom of the browser, it can be 1023.6 and be rounded to 1024.
 * Pages generated at build time are laid out for a large screen.
 */
export function isBelowLargeScreen(): boolean {
  return inBrowser() && window.matchMedia('(max-width: 1023.98px)').matches;
}
