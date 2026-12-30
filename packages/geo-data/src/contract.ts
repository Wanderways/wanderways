/**
 * Shape of the exported JSON files. The site compiles against these types,
 * so a change of format breaks its build instead of breaking the game.
 */
export interface MapSummary {
  id: string;
  /** Last part of the address of the map, in the language of the file. */
  slug: string;
  group: string;
  answer: 'name' | 'capital';
  outline: string;
  name: string;
  description: string;
  tags: string[];
  territoryCount: number;
  sources: { label: string; url: string }[];
  /** Its list of territories, shared with the map of the capitals. Always named in a group that has several. */
  list?: { id: string; name: string };
  /** The map whose photos it shows: it has no tile on the home page. */
  photosFrom?: string;
}

export interface ExportedTerritory {
  id: string;
  name: string;
  capital?: string;
  /** The territory it belongs to, such as the region of a department. */
  parent?: string;
  /** Accepted answers, the first one being displayed. */
  answers: string[];
  /** Ids of the outline areas to colour. */
  areas: string[];
}

export interface ExportedMap extends MapSummary {
  /** The slug of the map in each language. */
  slugs: Record<string, string>;
  territories: ExportedTerritory[];
  /** Only on the large maps, whose list is split into continents or regions. In the order shown to the player. */
  sectors?: ExportedSector[];
}

/** A continent or a region that splits the territories of a large map. */
export interface ExportedSector {
  id: string;
  name: string;
  /** Ids of its territories, in the order of the map. */
  territories: string[];
}

/** The maps about the same place, presented together on one page. */
export interface ExportedMapGroup {
  id: string;
  /** What the place is. */
  kind: 'world' | 'continent' | 'country';
  /** Last part of the address of the group, in the language of the file. */
  slug: string;
  /** The slug of the group in each language. */
  slugs: Record<string, string>;
  name: string;
  description: string;
  /** Explains the surprising choices of its list of territories. */
  note?: string;
  /** The territory whose flag represents the group. */
  flag?: string;
  /** Its listed maps, those asking for names first. */
  maps: MapSummary[];
}
