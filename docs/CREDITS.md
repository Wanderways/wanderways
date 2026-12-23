# Origine des images et des tracés

Recherche du 2026-12-23 pour la page de crédits ([#16](https://github.com/Wanderways/wanderways/issues/16)), obligatoire avant la mise en ligne.

## Origine connue

| Élément | Source | Licence |
|---|---|---|
| Vignette des pays ONU | [Tom Page](https://commons.wikimedia.org/wiki/File:United_Nations_Flags_-_cropped.jpg) et [Patrick Gruban, recadré par Pine](https://commons.wikimedia.org/wiki/File:UN_General_Assembly_hall.jpg), Wikimedia Commons | CC BY-SA 2.0 : auteurs et licence à citer |
| Vignette des départements | Antony Bec, Bruno Abatti, Dan Wilding, Ilnur Kalimullin, Unsplash | Licence Unsplash |
| Vignette des préfectures du Japon | David Edelstein, Unsplash | Licence Unsplash |
| Vignette des pays ISO | Aniket Deole, J Balla Photography, Niko Photos, Or Hakim, Unsplash | Licence Unsplash |
| Tracé du monde | [SimpleMaps](https://simplemaps.com/resources/svg-world) : le début du tracé est identique pour 83 des 160 identifiants communs | [Usage libre](https://simplemaps.com/resources/svg-license), à confirmer sur la page de la licence |
| Tracé des départements | IGN, Admin Express COG 2018, via [france-geojson](https://github.com/gregoiredavid/france-geojson) | Licence Ouverte : source à citer |
| Tracé des préfectures | [Natural Earth](https://www.naturalearthdata.com/) | Domaine public |
| 34 drapeaux de départements | Wikimedia Commons, fichiers identiques | 33 en CC BY-SA 3.0 ou 4.0, auteurs à citer ; 1 du domaine public |
| 5 drapeaux de préfectures | Wikimedia Commons, fichiers identiques | Domaine public |
| Drapeaux des pays et de l'ONU | [flag-icons](https://github.com/lipis/flag-icons) | MIT |
| Fond défilant de l'accueil | [Natural Earth](https://www.naturalearthdata.com/) | Domaine public |

Les noms des photos viennent des fichiers sources retirés du dépôt, encore dans l'historique git (`thumbnails/source`). Les vignettes finales sont supposées être montées à partir de ces photos.

## Origine inconnue

- Les autres drapeaux de départements et de préfectures. Des versions sous licence claire existent sur Wikimedia Commons (`SVG flags of departments of France`, `SVG flags of prefectures of Japan`).
- Carte défilante de l'accueil (`world.png`), et les 3 photos de la page d'une carte (`map_illustrative_picture`).

Les anciens tracés de la France et du Japon, d'origine inconnue, ont été redessinés avec `npm run outlines:draw -w @wanderways/geo-data` (accord d'Arno, 2026-12-23).
