import type { GeoData, Language, MapDefinition, Territory } from './schema.js';

/** Resolves the links between maps, territories and outlines. */
export class Atlas {
  private readonly territories: Map<string, Territory>;
  private readonly maps: Map<string, MapDefinition>;
  private readonly children = new Map<string, Territory[]>();

  constructor(readonly data: GeoData) {
    this.territories = new Map(data.territories.map((territory) => [territory.id, territory]));
    this.maps = new Map(data.maps.map((map) => [map.id, map]));
    for (const territory of data.territories) {
      if (!territory.parent) continue;
      const siblings = this.children.get(territory.parent) ?? [];
      this.children.set(territory.parent, [...siblings, territory]);
    }
  }

  territory(id: string): Territory | undefined {
    return this.territories.get(id);
  }

  /** The map that owns the list of territories: itself, or the one it reuses. */
  listOwner(map: MapDefinition): Extract<MapDefinition, { territories: string[] }> | undefined {
    if ('territories' in map) return map;
    const owner = this.maps.get(map.territoriesFrom);
    return owner && 'territories' in owner ? owner : undefined;
  }

  territoriesOf(map: MapDefinition): Territory[] {
    return (this.listOwner(map)?.territories ?? []).flatMap((id) => this.territory(id) ?? []);
  }

  answersOf(map: MapDefinition, territory: Territory, language: Language): string[] {
    return (map.answer === 'capital' ? territory.capital : territory.name)?.[language] ?? [];
  }

  /** Areas to colour for a territory: its own, or those of the territories it contains, and those attached to it. */
  areasOf(map: MapDefinition, territory: Territory): string[] {
    return [...this.ownAreasOf(map, territory), ...(this.listOwner(map)?.attached?.[territory.id] ?? [])];
  }

  private ownAreasOf(map: MapDefinition, territory: Territory): string[] {
    const drawable = this.data.outlines[map.outline] ?? [];
    if (drawable.includes(territory.id)) return [territory.id];
    return (this.children.get(territory.id) ?? []).flatMap((child) => this.ownAreasOf(map, child));
  }
}
