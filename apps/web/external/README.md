# External assets

Since Angular 21, `angular.json` only takes assets from inside this project. These symbolic links bring in the files the site serves from elsewhere in the repository:

| Link | Target | Served at |
|---|---|---|
| `geo-data` | `packages/geo-data/dist`, built by `npm run build:data` | `/assets/geo-data` |
| `geo-data-outlines` | `packages/geo-data/outlines` | `/assets/geo-data/outlines` |
| `flags` | `node_modules/flag-icons/flags/4x3` | `/assets/flags` |
