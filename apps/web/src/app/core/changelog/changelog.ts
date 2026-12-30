/** A version worth telling. */
export interface ChangelogEntry {
  version: string;
  /** The day it was published, such as 2026-12-29. */
  date: string;
  /** What players notice. */
  changes: string[];
  /** What is interesting for those who look at the code. */
  technical: string[];
}

/**
 * The latest version first. Written by hand: a version with nothing worth telling is left out.
 * The number of a new version is only known once merged: `npm run check:changelog` tells which one to write.
 */
export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '0.41.0',
    date: '2026-12-30',
    changes: [
      $localize`:@@changelog-sectors:On the maps of the world, of the French departments and of the Japanese prefectures, the list is split by continent or region, during the game and at the end. Each one shows its count: you see at a glance where some are missing.`
    ],
    technical: []
  },
  {
    version: '0.40.1',
    date: '2026-12-30',
    changes: [
      $localize`:@@changelog-leave-counts:Leaving a game for another page of the site now keeps your result, as when you give up. The photos of the home page are also sharper on small computers.`
    ],
    technical: []
  },
  {
    version: '0.40.0',
    date: '2026-12-30',
    changes: [
      $localize`:@@changelog-domain:Wanderways has its own address, wanderways.fr, and search engines can now find it. The results kept in your browser do not follow: they belong to the former address.`
    ],
    technical: []
  },
  {
    version: '0.39.1',
    date: '2026-12-30',
    changes: [
      $localize`:@@changelog-home-grid:On a computer or a tablet, the four maps of the week are all in sight on the home page, without scrolling sideways.`
    ],
    technical: []
  },
  {
    version: '0.39.0',
    date: '2026-12-30',
    changes: [
      $localize`:@@changelog-last-games:The end screen tells how often you found each territory in your last 10 games, on all maps together: you see what to learn, and what you never miss. A game you give up counts once a quarter of the territories is found: a mark on the progress bar lights up. All this stays in your browser.`
    ],
    technical: []
  },
  {
    version: '0.38.0',
    date: '2026-12-30',
    changes: [
      $localize`:@@changelog-long-names:The end of a long name no longer stays in the field: after “Washington”, it goes away once “D.C.” is typed.`
    ],
    technical: []
  },
  {
    version: '0.37.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-saint-martin:On the ISO 3166 maps of North America, a second inset enlarges the islands around Saint Martin, easier to touch. The page of the World now opens on the UN list, like those of the continents.`
    ],
    technical: []
  },
  {
    version: '0.36.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-continents-iso:Ten new maps: Africa, Asia, Oceania and the two Americas also have their ISO 3166 list, countries and capitals. They include Greenland, Hong Kong, French Polynesia and Bouvet Island.`
    ],
    technical: []
  },
  {
    version: '0.35.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-europe-iso:Two new maps on the page of Europe: the 51 countries and territories of Europe in the ISO 3166 standard, Kosovo, and their capitals, with Jersey, the Faroe Islands or Svalbard, which the UN list does not count separately.`
    ],
    technical: []
  },
  {
    version: '0.34.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-light-flags:Flags show up at once and no longer push the text when they arrive. During a game, those of the map are loaded in advance, unless your browser is set to save data.`
    ],
    technical: [
      $localize`:@@changelog-light-flags-technical:Each flag has a light version, less than 6 KB, for small displays: the Spanish one goes from 15 to 0.8 KB, and that of Tarn-et-Garonne from 70 to 2.9 KB. The SVG is only used where the flag is large.`
    ]
  },
  {
    version: '0.33.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-map-near-choices:On the page of a place, the map is now right under the choices: you see it change as you choose. The explanations moved below it.`
    ],
    technical: []
  },
  {
    version: '0.32.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-choose-list:On the pages of Europe and of the World, you choose a map in two steps: the list, such as the UN or the European Union, then countries or capitals. On a small phone, “Time trial” no longer slips out of the screen.`
    ],
    technical: []
  },
  {
    version: '0.31.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-territories-not-loaded:When the network fails before the territories of a map are there, the page and the game say so and offer to try again. Before, the map did not react, or the game sent you back to the maps.`
    ],
    technical: []
  },
  {
    version: '0.30.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-european-union:Four new maps on the page of Europe: the 27 countries of the European Union, the 29 of the Schengen Area, and their capitals.`
    ],
    technical: []
  },
  {
    version: '0.29.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-map-not-loaded:When a map cannot be loaded, the page says so and offers to try again, instead of an empty frame.`
    ],
    technical: []
  },
  {
    version: '0.28.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-best-result:The game keeps your best result on each map: the end screen tells you when you beat it, and the page of the place reminds you of it. It stays in your browser, and you can erase it from the “Learn more” page.`,
      $localize`:@@changelog-end-screen-scroll:On a phone or in a low window, the end screen scrolls as a whole: the list of results no longer scrolls inside a panel that scrolls too.`
    ],
    technical: []
  },
  {
    version: '0.27.1',
    date: '2026-12-29',
    changes: [],
    technical: [
      $localize`:@@changelog-light-world:The world map behind the home page went from 118 to 30 KB: it is a single grey, so 16 levels of transparency are enough. A 1.2 KB version, written in the page, is shown until the real one is there.`
    ]
  },
  {
    version: '0.27.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-weekly-columns:On a phone, the weekly selection is shown in two columns, without scrolling sideways.`
    ],
    technical: []
  },
  {
    version: '0.26.1',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-phone-first-display:On a phone, the page has its whole width from the start: the menu no longer squeezes it while the site loads.`
    ],
    technical: []
  },
  {
    version: '0.26.0',
    date: '2026-12-29',
    changes: [
      $localize`:@@changelog-changelog:This changelog tells what changes on the site, version by version.`
    ],
    technical: []
  },
  {
    version: '0.25.1',
    date: '2026-12-28',
    changes: [],
    technical: [
      $localize`:@@changelog-glass:The frosted glass of the header no longer flickers when the page scrolls. The blur now extends 60 pixels below the header, hidden by a mask, so it sees what is coming before it reaches the edge.`
    ]
  },
  {
    version: '0.25.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-phone-places:On a phone, the maps page shows every place in two columns, without scrolling sideways.`
    ],
    technical: []
  },
  {
    version: '0.24.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-weekly:The weekly selection shows maps from four different places, and the menus and the end of a game can be used with the keyboard.`
    ],
    technical: [
      $localize`:@@changelog-tile-colors:The color of each home tile is darkened just enough for its white text to stay readable.`,
      $localize`:@@changelog-fonts:Most pages load 30 KB less, without the fonts of symbols they do not use.`
    ]
  },
  {
    version: '0.23.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-screen-reader:The site is much easier to use with a screen reader and a keyboard.`
    ],
    technical: [
      $localize`:@@changelog-checks:Games are also tested in WebKit, the engine of Safari, and after each publication the online pages are compared with the ones that were built.`
    ]
  },
  {
    version: '0.22.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-slow-start:On a slow connection, the page stays visible while the site starts, and a message tells that the map is loading.`
    ],
    technical: [
      $localize`:@@changelog-page-data:The data read when a page is built is written inside it, so the site starts from it instead of downloading it again.`
    ]
  },
  {
    version: '0.21.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-blurred-photos:A tiny blurred photo is shown while the real one loads.`
    ],
    technical: [
      $localize`:@@changelog-inline-photos:On the maps page, these tiny photos are written in the page itself: as separate files, they arrived after the real ones on a slow network.`
    ]
  },
  {
    version: '0.20.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-world-edge:On the world map, the ocean is drawn up to the edge where the map is cut.`
    ],
    technical: []
  },
  {
    version: '0.19.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-oceania:New maps: the 14 countries of Oceania and their capitals.`
    ],
    technical: []
  },
  {
    version: '0.18.0',
    date: '2026-12-28',
    changes: [],
    technical: [
      $localize`:@@changelog-compare:A script compares our outlines with the map of the UN: they agree on more than 99.5% of the land.`
    ]
  },
  {
    version: '0.17.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-names:Many names of countries are corrected in the 5 languages.`
    ],
    technical: [
      $localize`:@@changelog-unicode:A test now compares these names with the Unicode list.`
    ]
  },
  {
    version: '0.16.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-north-america:New maps: the 23 countries of North America and their capitals, with an enlarged view of the Lesser Antilles.`
    ],
    technical: []
  },
  {
    version: '0.15.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-asia:New maps: the 48 countries of Asia and their capitals.`
    ],
    technical: []
  },
  {
    version: '0.14.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-world:The world map is redrawn, and its capitals are marked.`
    ],
    technical: [
      $localize`:@@changelog-natural-earth:A script draws it from the open data of Natural Earth, in the Robinson projection.`
    ]
  },
  {
    version: '0.13.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-south-america:New maps: the 12 countries of South America and their capitals.`
    ],
    technical: []
  },
  {
    version: '0.12.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-africa:New maps: the 54 countries of Africa and their capitals.`
    ],
    technical: []
  },
  {
    version: '0.11.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-capitals:A dot marks the capitals and chief towns on the maps of Europe, France and Japan.`
    ],
    technical: []
  },
  {
    version: '0.10.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-remote:On the UN maps of the world, remote territories take the color of their country.`
    ],
    technical: []
  },
  {
    version: '0.9.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-europe:First maps of a continent: the 44 countries of Europe and their capitals.`
    ],
    technical: []
  },
  {
    version: '0.8.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-scroll:On the page of a place, the page scrolls over the map. To zoom, use two fingers, or Ctrl and the mouse wheel.`
    ],
    technical: []
  },
  {
    version: '0.7.0',
    date: '2026-12-28',
    changes: [
      $localize`:@@changelog-already-found:The message about a territory already found is shown above the answer field, and no longer hides the score on a phone.`
    ],
    technical: []
  },
  {
    version: '0.6.0',
    date: '2026-12-24',
    changes: [
      $localize`:@@changelog-immersive:During a game, the header and the menu disappear to leave room for the map.`
    ],
    technical: []
  },
  {
    version: '0.5.0',
    date: '2026-12-24',
    changes: [
      $localize`:@@changelog-found:The territory just found is shown above the answer field.`
    ],
    technical: []
  },
  {
    version: '0.4.0',
    date: '2026-12-24',
    changes: [
      $localize`:@@changelog-maps-page:The maps page has a new look: choose a place from large photos.`
    ],
    technical: []
  },
  {
    version: '0.3.0',
    date: '2026-12-24',
    changes: [
      $localize`:@@changelog-comeback:The project starts again, and a whole game can be played, from the first letter to the end screen, on France, Japan and the world, in 5 languages.`
    ],
    technical: [
      $localize`:@@changelog-static:The site no longer needs a server of its own: every page is generated in advance, and the rules run in the browser.`,
      $localize`:@@changelog-angular:Angular goes from version 15 to 22, and the number of each version is computed from its commits.`
    ]
  },
  {
    version: '0.2.5',
    date: '2023-07-23',
    changes: [
      $localize`:@@changelog-beginnings:The beginnings, from October 2021 to July 2023: the French departments, then Japan and the world, a timer, zoom and the first translations.`
    ],
    technical: [
      $localize`:@@changelog-api:An API in Rust with a PostgreSQL database was started, then abandoned when the project came back.`
    ]
  }
];
