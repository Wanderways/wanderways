/** The contrast that WCAG asks for between a text and its background. */
export const READABLE_CONTRAST = 4.5;

/** The contrast of a white text on a color, given in degrees and in shares of 1. */
export function contrastWithWhite(hue: number, saturation: number, lightness: number): number {
  // From https://www.w3.org/TR/css-color-4/#hsl-to-rgb, then https://www.w3.org/TR/WCAG22/#dfn-relative-luminance
  const [red, green, blue] = [0, 8, 4].map(offset => {
    const position = (offset + hue / 30) % 12;
    const channel = lightness - saturation * Math.min(lightness, 1 - lightness) * Math.max(-1, Math.min(position - 3, 9 - position, 1));
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 1.05 / (0.2126 * red + 0.7152 * green + 0.0722 * blue + 0.05);
}

/** The brightest lightness, in percent, that keeps a white text readable: `lightness` itself if it already does. */
export function readableLightness(hue: number, saturation: number, lightness: number): number {
  let readable = lightness;
  while (readable > 0 && contrastWithWhite(hue, saturation / 100, readable / 100) < READABLE_CONTRAST) readable--;
  return readable;
}
