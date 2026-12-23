/**
 * Shape of the exported JSON files. The site compiles against these types,
 * so a change of format breaks its build instead of breaking the game.
 */
export interface MapSummary {
  id: string;
  group: string;
  answer: 'name' | 'capital';
  outline: string;
  name: string;
  description: string;
  tags: string[];
  territoryCount: number;
  sources: { label: string; url: string }[];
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
  territories: ExportedTerritory[];
}
