import { MapSummary } from '@wanderways/geo-data';

/** The id of the map whose photos are shown for this one: its own, or those it borrows. */
export function photosOf({ id, photosFrom }: Pick<MapSummary, 'id' | 'photosFrom'>): string {
  return photosFrom ?? id;
}
