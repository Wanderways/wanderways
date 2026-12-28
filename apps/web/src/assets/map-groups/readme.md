# Pictures of the map groups

One WEBP per group, named by its id, shown on the maps page: 720x388px, or 1456x388px for the world, whose tile is twice as wide. Each is a crop of a single photo from `../thumbnails/source`:

- `FRANCE`: Dan Wilding, Mont-Saint-Michel
- `JAPAN`: David Edelstein, Mount Fuji
- `EUROPE`: Berthold Werner, Cliffs of Moher (CC BY-SA 4.0)
- `AFRICA`: Timothy A. Gonsalves, Serengeti (CC BY-SA 4.0)
- `SOUTH_AMERICA`: Pedro Szekely, Cuernos del Paine (CC BY-SA 2.0)
- `ASIA`: NKSTTSSHNVN, rice terraces in Vietnam (CC BY-SA 4.0)
- `NORTH_AMERICA`: King of Hearts, Monument Valley (CC BY-SA 4.0)
- `OCEANIA`: Hush Neo, Whitehaven Beach (CC BY-SA 4.0)
- `WORLD`: Tom Page, flags of the United Nations (CC BY-SA 2.0), cropped from the full-size photo on Wikimedia Commons

The same photo, 32 pixels wide, goes in `src/app/core/maps-page/tiny-photos`, with its line in `tiny-photos.ts`: `ffmpeg -i ASIA.webp -vf scale=32:-1 -quality 60 ../../app/core/maps-page/tiny-photos/ASIA.webp`. It shows while the real one is loading.

A new photo is credited in `src/app/core/credits/credits.ts`.
