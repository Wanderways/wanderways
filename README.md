# Wanderways

A free, open source game to learn maps: type the names of countries or departments from memory and watch the map fill up.

> **Status**: being revived. The project stopped in 2023 and is not playable yet. Progress is tracked in [docs/STATUS.md](docs/STATUS.md) (in French).

## Repository

| Path | Contents |
|---|---|
| [`apps/web`](apps/web) | Angular application |
| [`packages/geo-data`](packages/geo-data) | Maps and territories: YAML sources, validation, JSON export |
| [`docs`](docs) | Context, design and [architecture decisions](docs/adr) (in French) |

Dependencies go one way: the application uses the packages, never the other way round. The reasons are in [ADR 0004](docs/adr/0004-architecture.md).

## Getting started

Requires Node 18 (see `.nvmrc`).

```sh
npm ci
npm start           # French version on http://localhost:4201
npm test            # every workspace; the web tests need Chrome
npm run validate    # check the geographic data
npm run build
```

## Team

Arno Bidet and Arthur Manneville (development), Chloé Bidet (design), Corentin Gouil (technical advice).

## License

[MIT](LICENSE) for the code. Photos, flags and map outlines keep their own licenses; their credits are being gathered.
