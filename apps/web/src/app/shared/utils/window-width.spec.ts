import { inBrowser, isBelowLargeScreen, windowWidth } from './window-width';

describe('windowWidth', () => {
  it('should be the width of the window in a browser', () => {
    expect(inBrowser()).toBe(true);
    expect(windowWidth()).toBe(window.innerWidth);
  });
});

describe('isBelowLargeScreen', () => {
  it('should follow the media queries of the styles, not the rounded width of the window', () => {
    const style = document.createElement('style');
    style.textContent = 'body { --small: no } @media screen and (max-width: 1023.98px) { body { --small: yes } }';
    document.head.append(style);
    expect(isBelowLargeScreen()).toBe(getComputedStyle(document.body).getPropertyValue('--small').trim() === 'yes');
    style.remove();
  });
});
