export interface UpcomingPlace {
  /** Also the name of its picture, in `assets/map-groups`. */
  id: string;
  name: string;
}

/** The places whose maps are planned but not playable yet. Remove one as soon as `geo-data` has its map group. */
export const UPCOMING_PLACES: readonly UpcomingPlace[] = [
  { id: 'AFRICA', name: $localize`:@@place-africa:Africa` },
  { id: 'AMERICAS', name: $localize`:@@place-americas:Americas` },
  { id: 'ASIA', name: $localize`:@@place-asia:Asia` },
  { id: 'EUROPE', name: $localize`:@@place-europe:Europe` },
  { id: 'OCEANIA', name: $localize`:@@place-oceania:Oceania` }
];
