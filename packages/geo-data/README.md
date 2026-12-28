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
  - after a new drawing, compare them with the UN map with `npm run outlines:compare` (one minute, not in CI because it downloads the map). It fails on any difference that is not listed with its reason in `scripts/compare-with-un.mjs`
  - France and Japan are drawn from open data (IGN Admin Express, Natural Earth) with `npm run outlines:draw`

`npm run build` validates everything, then writes to `dist/`, for each language, the catalogue of listed maps, the map groups, and one file per map.

The `slug` of a map is its address on the site, in each language, such as `/fr/cartes/departements-francais`. Never change a published one: links to it would break. A group has its address in the same section, such as `/fr/cartes/france`, so validation rejects a slug shared by a group and a map.

Validation rejects duplicates, unknown references, territories that cannot be drawn, and answers designating two territories of the same map. When two places really share a name, like the two Kingstons, declare it in `sharedAnswers`.
