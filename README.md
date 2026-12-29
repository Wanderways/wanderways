# Wanderways

[![Quality gate](https://sonarcloud.io/api/project_badges/measure?project=Wanderways_wanderways&metric=alert_status)](https://sonarcloud.io/summary/overall?id=Wanderways_wanderways)

A free, open source game to learn maps: type the names of countries or departments from memory and watch the map fill up.

**[Play Wanderways](https://wanderways.pages.dev)**, in English, French, German, Spanish or Portuguese.

> **Status**: revived in December 2026 after a stop in 2023. The time trial can be played on 36 maps: the world and its continents (UN and ISO 3166 lists), the European Union, the Schengen Area, France and Japan. Progress is tracked in [docs/STATUS.md](docs/STATUS.md) (in French).

## Repository

| Path | Contents |
|---|---|
| [`apps/web`](apps/web) | Angular application |
| [`packages/game-core`](packages/game-core) | Rules of the game, in plain TypeScript |
| [`packages/geo-data`](packages/geo-data) | Maps and territories: YAML sources, validation, JSON export |
| [`docs`](docs) | Context, design and [architecture decisions](docs/adr) (in French) |

Dependencies go one way: the application uses the packages, never the other way round. The reasons are in [ADR 0004](docs/adr/0004-architecture.md).

## Getting started

Requires Node 24 (see `.nvmrc`).

```sh
npm ci
npm start           # French version on http://localhost:4201
npm test            # every workspace; the web tests run in the Chrome at `CHROME_BIN`, or else in Playwright's Chromium
npm run lint        # code and direction of dependencies
npm run validate    # check the geographic data
npm run build
```

## Team

Arno Bidet and Arthur Manneville (development), Chloé Bidet (design), Corentin Gouil (technical advice).

## License

[MIT](LICENSE) for the code. Photos, flags and map outlines keep their own licenses, listed on the [credits page](https://wanderways.pages.dev/en/credits).
