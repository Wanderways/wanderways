export interface UpcomingPlace {
  /** Also the name of its picture, in `assets/map-groups`. */
  id: string;
  name: string;
}

/** The places whose maps are planned but not playable yet. Remove one as soon as `geo-data` has its map group. */
export const UPCOMING_PLACES: readonly UpcomingPlace[] = [
  { id: 'NORTH_AMERICA', name: $localize`:@@place-north-america:North America` },
  { id: 'ASIA', name: $localize`:@@place-asia:Asia` },
  { id: 'OCEANIA', name: $localize`:@@place-oceania:Oceania` }
];
