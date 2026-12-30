# geo-data

Source of truth for the maps and territories of the game.

- `data/territories/*.yaml`: places, with their accepted spellings in each language, the first one being displayed
- `data/maps/*.yaml`: the maps. A map lists its territories with its `sources`, or reuses those of another map with `territoriesFrom`
- `data/map-groups.yaml`: the groups of maps about the same place, such as France, each with its page on the site; its `kind` (`world`, `continent` or `country`) places it on the maps page
- `data/tags.yaml`: map filters
- `data/capital-positions.yaml`: where the capitals are, from Wikidata, with `npm run capitals:locate`. The scripts that draw the outlines turn them into marks, shown on the capitals maps
- `src/cldr-names.fixture.json`: the names of the countries in the Unicode CLDR, copied from Node with `npm run names:reference`. A test compares ours with them, and gives the reason of each difference
- `outlines/`: map outlines, generated from `outlines/source/*.svg` with `npm run outlines`
  - the continents are drawn from Natural Earth with `npm run outlines:continents` (`docs/adr/0008-cartes-des-continents.md`)
  - after a new drawing, compare them with the UN map with `npm run outlines:compare` (one minute, not in CI because it downloads the map). It fails if an area of the UN is mostly drawn with another country or in grey, or if a border differs or a piece of land is missing by 5 points or more, unless the difference is listed with its place and reason in `scripts/compare-with-un.mjs`. It does not see a thinner difference, such as the Golan Heights, East Jerusalem or a missing islet, nor the inset of the Lesser Antilles, nor the countries that it lists as too small: `outlines.test.ts` checks a point of the most disputed areas
  - France and Japan are drawn from open data (IGN Admin Express, Natural Earth) with `npm run outlines:draw`

`npm run build` validates everything, then writes to `dist/`, for each language, the catalogue of listed maps, the map groups, and one file per map.

The `slug` of a map is its address on the site, in each language, such as `/fr/cartes/departements-francais`. Never change a published one: links to it would break. A group has its address in the same section, such as `/fr/cartes/france`, so validation rejects a slug shared by a group and a map.

When a group has several lists of territories, such as the UN and the European Union, the map that owns each list gives it a short name, `list`: the page of the group asks for the list, then for countries or capitals. These two words are written in the page: a group with several lists of something else, such as departments and regions, needs others. A map can borrow the photos of another one with `photosFrom`: it then has no tile on the home page, and its list comes last.

On a long list, `sectors` splits what the player reads during and after a game by the `parent` of each territory, such as the countries by continent.

Validation rejects duplicates, unknown references, territories that cannot be drawn, and answers designating two territories of the same map. When two places really share a name, like the two Kingstons, declare it in `sharedAnswers`.
