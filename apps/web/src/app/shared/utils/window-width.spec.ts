import { isBelowLargeScreen } from './window-width';

describe('isBelowLargeScreen', () => {
  it('should follow the media queries of the styles, not the rounded width of the window', () => {
    const style = document.createElement('style');
    style.textContent = 'body { --small: no } @media screen and (max-width: 1023.98px) { body { --small: yes } }';
    document.head.append(style);
    expect(isBelowLargeScreen()).toBe(getComputedStyle(document.body).getPropertyValue('--small').trim() === 'yes');
    style.remove();
  });
});
