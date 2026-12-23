# geo-data

Source of truth for the maps and territories of the game.

- `data/territories/*.yaml`: places, with their accepted spellings in each language, the first one being displayed
- `data/maps/*.yaml`: the maps. A map lists its territories with its `sources`, or reuses those of another map with `territoriesFrom`
- `data/tags.yaml`: map filters
- `outlines/`: map outlines, generated from `outlines/source/*.svg` with `npm run outlines`
  - France and Japan are drawn from open data (IGN Admin Express, Natural Earth) with `npm run outlines:draw`

`npm run build` validates everything, then writes one catalogue and one file per map and language to `dist/`.

The `slug` of a map is its address on the site, in each language, such as `/fr/cartes/departements-francais`. Never change a published one: links to it would break.

Validation rejects duplicates, unknown references, territories that cannot be drawn, and answers designating two territories of the same map. When two places really share a name, like the two Kingstons, declare it in `sharedAnswers`.
