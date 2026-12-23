export interface License {
  name: string;
  url?: string;
}

export interface FlagCredit {
  title: string;
  author: string;
  license: string;
  licenseUrl?: string;
  url: string;
  territories: string[];
}

export interface PictureCredit {
  /** The map whose picture was made from this photo. */
  mapId: string;
  author: string;
  url: string;
  license: License;
}

export interface SourceCredit {
  name: string;
  url: string;
  license: License;
}

const UNSPLASH: License = { name: 'Unsplash', url: 'https://unsplash.com/license' };
const CC_BY_SA_2: License = { name: 'CC BY-SA 2.0', url: 'https://creativecommons.org/licenses/by-sa/2.0/' };
const MIT: License = { name: 'MIT', url: 'https://opensource.org/license/mit' };
const OPEN_FONT: License = { name: 'OFL 1.1', url: 'https://openfontlicense.org' };

const unsplash = (mapId: string, author: string, photoId: string): PictureCredit =>
  ({ mapId, author, url: `https://unsplash.com/photos/${photoId}`, license: UNSPLASH });

export const PICTURES: readonly PictureCredit[] = [
  unsplash('FRANCE_DEPARTMENTS', 'Antony Bec', 'nD9tEn63suc'),
  unsplash('FRANCE_DEPARTMENTS', 'Bruno Abatti', 'mEfIhOTH27w'),
  unsplash('FRANCE_DEPARTMENTS', 'Dan Wilding', 'IQ1EuGwD-Lw'),
  unsplash('FRANCE_DEPARTMENTS', 'Ilnur Kalimullin', 'ZtdNFSpugQE'),
  unsplash('JAPAN_PREFECTURES', 'David Edelstein', 'N4DbvTUDikw'),
  unsplash('WORLD_COUNTRIES_ISO3166', 'Aniket Deole', 'M6XC789HLe8'),
  unsplash('WORLD_COUNTRIES_ISO3166', 'J Balla Photography', '6wmFPgnd__Q'),
  unsplash('WORLD_COUNTRIES_ISO3166', 'Niko Photos', 'tGTVxeOr_Rs'),
  unsplash('WORLD_COUNTRIES_ISO3166', 'Or Hakim', 'aXHVRpXI2cg'),
  {
    mapId: 'WORLD_COUNTRIES_UN',
    author: 'Tom Page',
    url: 'https://commons.wikimedia.org/wiki/File:United_Nations_Flags_-_cropped.jpg',
    license: CC_BY_SA_2
  },
  {
    mapId: 'WORLD_COUNTRIES_UN',
    author: 'Patrick Gruban, Pine',
    url: 'https://commons.wikimedia.org/wiki/File:UN_General_Assembly_hall.jpg',
    license: CC_BY_SA_2
  }
];

export const OUTLINES: readonly SourceCredit[] = [
  {
    name: 'IGN, Admin Express COG 2018 (france-geojson)',
    url: 'https://github.com/gregoiredavid/france-geojson',
    license: { name: 'Licence Ouverte', url: 'https://www.etalab.gouv.fr/licence-ouverte-open-licence/' }
  },
  {
    name: 'Natural Earth',
    url: 'https://www.naturalearthdata.com/',
    license: { name: 'Public domain', url: 'https://www.naturalearthdata.com/about/terms-of-use/' }
  },
  {
    name: 'SimpleMaps',
    url: 'https://simplemaps.com/resources/svg-world',
    license: { name: 'SimpleMaps', url: 'https://simplemaps.com/resources/svg-license' }
  }
];

export const COUNTRY_FLAGS: SourceCredit =
  { name: 'flag-icons', url: 'https://github.com/lipis/flag-icons', license: MIT };

export const FONTS: readonly SourceCredit[] = [
  { name: 'Outfit', url: 'https://github.com/Outfitio/Outfit-Fonts', license: OPEN_FONT },
  { name: 'Roboto', url: 'https://github.com/googlefonts/roboto-3-classic', license: OPEN_FONT }
];

export const CODE: SourceCredit =
  { name: 'Wanderways', url: 'https://github.com/Wanderways/wanderways', license: MIT };
