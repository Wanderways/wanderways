import { inBrowser, windowWidth } from './window-width';

describe('windowWidth', () => {
  it('should be the width of the window in a browser', () => {
    expect(inBrowser()).toBe(true);
    expect(windowWidth()).toBe(window.innerWidth);
  });
});
