# Rules

Thumbnails should follow those rules :

- Support 5 different sizes :
  - XS : 33x8px
  - S : 330x80px
  - M : 660x160px
  - L : 1320x320px
  - XL : 2640x640px
- There should be duplicates such as for each a version in jpg and the other in WEBP. The WEBP version should be the one used.
- The origin of each picture should be kept under source folder to retrieve more easily later
- The XS one is also written in the home page, to show while the real one is loading: add a line for each new map to `src/app/shared/components/map-tile/tiny-tile-photos.ts`.
- `preview.jpg`, 1200x630px, is shown when a page of the map is shared. It is cropped from one of the pictures of the source folder, and it is the only JPG copied into the site. A map without one gets the world's: add its id to `MAPS_WITH_PREVIEW` in `src/app/shared/utils/preview-image.ts`.

To generate WEBP from jpg, use the following command :

To do that on a whole folder :
```bash
for i in *.jpg; do name=$(echo "$i" | cut -f 1 -d '.');ffmpeg -i "./$i" -c:v libwebp "./$name.webp";done
```

