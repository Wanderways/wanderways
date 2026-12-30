import { ExportedSector, ExportedTerritory } from '@wanderways/geo-data';

export interface SectorTerritories {
  /** Undefined when the list is not split: everything is then in a single part. */
  sector?: ExportedSector;
  territories: ExportedTerritory[];
}

/** The territories of each sector of a map, both in their own order. */
export function inSectors(territories: readonly ExportedTerritory[], sectors: readonly ExportedSector[] | undefined): SectorTerritories[] {
  if (!sectors) return [{ territories: [...territories] }];
  return sectors.map(sector => {
    const ids = new Set(sector.territories);
    return { sector, territories: territories.filter(({ id }) => ids.has(id)) };
  });
}
