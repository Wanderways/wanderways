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
  /** The map, or the upcoming place, whose picture was made from this photo. */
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
const CC_BY_SA_3: License = { name: 'CC BY-SA 3.0', url: 'https://creativecommons.org/licenses/by-sa/3.0/' };
const CC_BY_SA_4: License = { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' };
const CC_BY_2: License = { name: 'CC BY 2.0', url: 'https://creativecommons.org/licenses/by/2.0/' };
const CC_BY_3: License = { name: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' };
const CC_BY_4: License = { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' };
const CC0: License = { name: 'CC0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' };
const MIT: License = { name: 'MIT', url: 'https://opensource.org/license/mit' };
const OPEN_FONT: License = { name: 'OFL 1.1', url: 'https://openfontlicense.org' };

const unsplash = (mapId: string, author: string, photoId: string): PictureCredit =>
  ({ mapId, author, url: `https://unsplash.com/photos/${photoId}`, license: UNSPLASH });

const commons = (mapId: string, author: string, file: string, license: License): PictureCredit =>
  ({ mapId, author, url: `https://commons.wikimedia.org/wiki/File:${file}`, license });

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
  commons('WORLD_COUNTRIES_UN', 'Tom Page', 'United_Nations_Flags_-_cropped.jpg', CC_BY_SA_2),
  commons('WORLD_COUNTRIES_UN', 'Patrick Gruban, Pine', 'UN_General_Assembly_hall.jpg', CC_BY_SA_2),
  commons('FRANCE_DEPARTMENTS_CAPITAL', 'Marc Ryckaert', 'Bordeaux_Bourse_R03.jpg', CC_BY_SA_3),
  commons('FRANCE_DEPARTMENTS_CAPITAL', 'Terragio67', 'Annecy_-_palais_de_l%27Isle_vu_du_pont_Bacchus_-_2026-10-08_20-34-00_001.jpg', CC_BY_SA_4),
  commons('FRANCE_DEPARTMENTS_CAPITAL', 'kallerna', 'Notre-Dame_de_la_Garde_Marseille_2024.jpg', CC_BY_SA_4),
  commons('FRANCE_DEPARTMENTS_CAPITAL', 'Flocci Nivis', '20180914_Ponts_Couverts_Strasbourg_05.jpg', CC_BY_SA_4),
  commons('JAPAN_PREFECTURES_CAPITAL', 'Basile Morin', 'Buildings_with_colorful_neon_street_signs_at_blue_hour,_Shinjuku,_Tokyo.jpg', CC_BY_SA_4),
  commons('JAPAN_PREFECTURES_CAPITAL', 'Syced', 'Nagoya_Castle_(23700).jpg', CC0),
  commons('JAPAN_PREFECTURES_CAPITAL', 'Jakub Hałun', 'Fushimi_Inari,_Kyoto,_20240818_1400_4476.jpg', CC_BY_4),
  commons('WORLD_COUNTRIES_UN_CAPITAL', 'Jebulon', 'Arch_Colosseum_Rome_Italy.jpg', CC0),
  commons('WORLD_COUNTRIES_UN_CAPITAL', 'Rhododendrites', 'Capitol_at_dusk_(87785p)2.jpg', CC_BY_SA_4),
  commons('WORLD_COUNTRIES_UN_CAPITAL', 'Arjunfotografer', 'Humayun%E2%80%99s_Tomb_mirrored_in_still_waters,_with_three_pigeons_completing_the_frame_%E2%80%94_one_sipping_gently,_the_others_standing_guard.jpg', CC_BY_SA_4),
  commons('WORLD_COUNTRIES_UN_CAPITAL', 'Saffron Blaze', 'Centre_Block_-_Parliament_Hill.jpg', CC_BY_SA_3),
  commons('WORLD_COUNTRIES_ISO3166_CAPITAL', 'Diego Delso', 'El_caminito7_-_Buenos_Aires_-_Argentina.jpg', CC_BY_SA_3),
  commons('WORLD_COUNTRIES_ISO3166_CAPITAL', 'Diego Delso', 'Castillo_de_Praga_y_puente_Carlos,_Praga,_Rep%C3%BAblica_Checa,_2022-07-01,_DD_17-19_HDR.jpg', CC_BY_SA_4),
  commons('WORLD_COUNTRIES_ISO3166_CAPITAL', 'Jakub Hałun', '20190502_Budapeszt_parlament_0643_1852_DxO.jpg', CC_BY_SA_4),
  commons('WORLD_COUNTRIES_ISO3166_CAPITAL', 'Diego Delso', 'Vista_de_Reikiavik_desde_Perlan,_Distrito_de_la_Capital,_Islandia,_2014-08-13,_DD_112-114_HDR.JPG', CC_BY_SA_4),
  commons('AFRICA_COUNTRIES_UN', 'Timothy A. Gonsalves', 'Acacia_Tree_Savanna_Serengeti_Nov26_A7CR_16374.jpg', CC_BY_SA_4),
  commons('AFRICA_COUNTRIES_UN_CAPITAL', 'Petar Milošević', 'Fortifications_of_Rabat,_Kasbah_Udayas_(%D8%A3%D8%B3%D9%88%D8%A7%D8%B1_%D8%A7%D9%84%D8%B1%D8%A8%D8%A7%D8%B7).jpg', CC_BY_SA_4),
  commons('NORTH_AMERICA_COUNTRIES_UN_CAPITAL', 'Saffron Blaze', 'Centre_Block_-_Parliament_Hill.jpg', CC_BY_SA_3),
  commons('NORTH_AMERICA_COUNTRIES_UN', 'King of Hearts', 'Forrest_Gump_Point_Monument_Valley_November_2018_001.jpg', CC_BY_SA_4),
  commons('ASIA_COUNTRIES_UN', 'NKSTTSSHNVN', 'NKS07164.jpg', CC_BY_SA_4),
  commons('ASIA_COUNTRIES_UN_CAPITAL', 'Arjunfotografer', 'Humayun%E2%80%99s_Tomb_mirrored_in_still_waters,_with_three_pigeons_completing_the_frame_%E2%80%94_one_sipping_gently,_the_others_standing_guard.jpg', CC_BY_SA_4),
  commons('EUROPE_COUNTRIES_UN', 'Berthold Werner', 'Ireland_Cliffs_of_Moher_BW_2025-09-11_14-27-51.jpg', CC_BY_SA_4),
  commons('EUROPE_COUNTRIES_UN_CAPITAL', 'Jakub Hałun', '20190502_Budapeszt_parlament_0643_1852_DxO.jpg', CC_BY_SA_4),
  commons('EUROPEAN_UNION', 'Superbass', '2022-05-12-Berlaymont_building-8831.jpg', CC_BY_SA_4),
  commons('EUROPEAN_UNION_CAPITAL', 'Diego Delso', 'Edificios_en_la_Grand-Place,_Bruselas,_B%C3%A9lgica,_2021-12-15,_DD_184-186_HDR.jpg', CC_BY_SA_4),
  commons('SCHENGEN_AREA', 'Flocci Nivis', '20180915_Europabr%C3%BCcke_Kehl_Stra%C3%9Fburg.jpg', CC_BY_4),
  commons('SCHENGEN_AREA_CAPITAL', 'Norbert Nagel', 'View_of_Lisbon_and_Tejo_-_01.jpg', CC_BY_SA_4),
  commons('AFRICA_COUNTRIES_ISO3166', 'Alexandre Péribé', 'Piton_de_La_Fournaise_-_Paysage_de_l%27%C3%AEle_de_La_R%C3%A9union.jpg', CC_BY_SA_4),
  commons('AFRICA_COUNTRIES_ISO3166_CAPITAL', 'Luke McKernan', 'Jamestown_from_the_wharf_(27245035128).jpg', CC_BY_SA_2),
  commons('ASIA_COUNTRIES_ISO3166', 'Diliff', 'Hong_Kong_Skyline_Restitch_-_Dec_2007.jpg', CC_BY_3),
  commons('ASIA_COUNTRIES_ISO3166_CAPITAL', 'Heeheemalu', '%2720210726_Taipei_City_Skyline.jpg', CC_BY_SA_4),
  commons('EUROPE_COUNTRIES_ISO3166', 'Ekrem Canli', 'M%C3%BAlafossur2.jpg', CC_BY_SA_4),
  commons('EUROPE_COUNTRIES_ISO3166_CAPITAL', 'Ekrem Canli', 'Tinganes1_2022.jpg', CC_BY_SA_4),
  commons('NORTH_AMERICA_COUNTRIES_ISO3166', 'Buiobuione', 'Artic_Scenic_view_of_Greenland_icebergs_in_Baffin_Bay_in_Disko_Bay_-_buiobuione_-_photo_01.jpg', CC_BY_SA_4),
  commons('NORTH_AMERICA_COUNTRIES_ISO3166_CAPITAL', 'Martin Falbisoner', 'Facades_of_Handelskade,_Willemstad,_Cura%C3%A7ao_-_February_2020.jpg', CC_BY_SA_4),
  commons('SOUTH_AMERICA_COUNTRIES_ISO3166', 'Liam Quinn', 'St._Andrews_Bay,_South_Georgia_(5848832367).jpg', CC_BY_SA_2),
  commons('SOUTH_AMERICA_COUNTRIES_ISO3166_CAPITAL', 'John5199', 'Government_House_in_Stanley,_Falkland_Islands.jpg', CC_BY_2),
  commons('OCEANIA_COUNTRIES_ISO3166', 'Michelle Maria', 'Bora-Bora_French_Polynesia_-_panoramio_(17).jpg', CC_BY_3),
  commons('OCEANIA_COUNTRIES_ISO3166_CAPITAL', 'P. Hughes', 'Pago_Pago_-_View_of_harbor.jpg', CC_BY_SA_4),
  commons('OCEANIA_COUNTRIES_UN_CAPITAL', 'Thennicke', 'Parliament_House_at_dusk,_Canberra_ACT.jpg', CC_BY_SA_4),
  commons('OCEANIA_COUNTRIES_UN', 'Hush Neo', 'Whitehaven_Beach_-_Northern_End.jpg', CC_BY_SA_4),
  commons('SOUTH_AMERICA_COUNTRIES_UN', 'Pedro Szekely', 'Cuernos_del_Paine_in_Torres_del_Paine_National_Park.jpg', CC_BY_SA_2),
  commons('SOUTH_AMERICA_COUNTRIES_UN_CAPITAL', 'Diego Delso', 'El_caminito7_-_Buenos_Aires_-_Argentina.jpg', CC_BY_SA_3)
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
  }
];

/** Where the capitals are. */
export const CAPITALS: SourceCredit = { name: 'Wikidata', url: 'https://www.wikidata.org/', license: CC0 };

export const COUNTRY_FLAGS: SourceCredit =
  { name: 'flag-icons', url: 'https://github.com/lipis/flag-icons', license: MIT };

export const FONTS: readonly SourceCredit[] = [
  { name: 'Outfit', url: 'https://github.com/Outfitio/Outfit-Fonts', license: OPEN_FONT },
  { name: 'Roboto', url: 'https://github.com/googlefonts/roboto-3-classic', license: OPEN_FONT }
];

export const CODE: SourceCredit =
  { name: 'Wanderways', url: 'https://github.com/Wanderways/wanderways', license: MIT };
