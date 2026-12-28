import { projectPoints } from './capital-marks.mjs';

/** Degrees between two points of a curve, and between two lines of the grid */
const STEP = 3;
const GRID = 30;
/** Room around the edge, so that its line is whole */
const MARGIN = 3;

const range = (from, to, step) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, i) => from + i * step);
const around = longitude => (longitude + 540) % 360 - 180;

/** The whole Earth behind a map of the world: the ocean up to its edge, where the map is cut, and a grid. With the height that shows it all. */
export function globeOf(mapshaper, projection, place) {
  const centre = Number(/\+lon_0=(-?[\d.]+)/.exec(projection)?.[1] ?? 0);
  // Just before the cut: on it, both sides are the same place.
  const [west, east] = [around(centre - 179.999), around(centre + 179.999)];
  const latitudes = range(-90, 90, STEP);
  const meridian = longitude => latitudes.map(latitude => [longitude, latitude]);
  const lines = [
    [...meridian(west), ...meridian(east).reverse()],
    ...range(-180, 180 - GRID, GRID).map(meridian),
    // The parallels are straight.
    ...range(GRID - 90, 90 - GRID, GRID).map(latitude => [[west, latitude], [east, latitude]])
  ];
  const points = projectPoints(lines.flat(), mapshaper, projection).map(place);
  const [edge, ...grid] = lines.map(({ length }) => points.splice(0, length));
  const drawn = line => `M${line.map(point => point.map(value => +value.toFixed(1)).join(',')).join('L')}`;
  const heights = edge.map(([, y]) => y);
  const top = Math.floor(Math.min(...heights) - MARGIN);
  return {
    top,
    height: Math.ceil(Math.max(...heights) + MARGIN) - top,
    elements: [
      `        <path class="ocean" d="${drawn(edge)}Z"></path>`,
      `        <path class="grid" d="${grid.map(drawn).join('')}"></path>`
    ]
  };
}
