import { contrastWithWhite, READABLE_CONTRAST, readableLightness } from './readable-color';

describe('readable colors', () => {
  it('should compute the contrast of a white text', () => {
    expect(contrastWithWhite(0, 0, 0)).toBeCloseTo(21);
    expect(contrastWithWhite(0, 0, 1)).toBeCloseTo(1);
    expect(contrastWithWhite(240, 1, 0.5)).toBeCloseTo(8.59, 2);
    expect(contrastWithWhite(60, 1, 0.5)).toBeCloseTo(1.07, 2);
  });

  it('should keep a color that is already readable', () => {
    expect(readableLightness(0, 75, 50)).toBe(50);
  });

  it('should darken a bright color just enough', () => {
    for (let hue = 0; hue < 360; hue++) {
      const lightness = readableLightness(hue, 75, 50);
      expect(contrastWithWhite(hue, 0.75, lightness / 100)).toBeGreaterThanOrEqual(READABLE_CONTRAST);
      if (lightness < 50) expect(contrastWithWhite(hue, 0.75, (lightness + 1) / 100)).toBeLessThan(READABLE_CONTRAST);
    }
  });
});
