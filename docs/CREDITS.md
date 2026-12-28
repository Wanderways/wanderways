# Origine des images et des tracés

Recherche du 2026-12-23 pour la page de crédits ([#16](https://github.com/Wanderways/wanderways/issues/16)).

## Origine connue

| Élément | Source | Licence |
|---|---|---|
| Vignette des pays ONU | [Tom Page](https://commons.wikimedia.org/wiki/File:United_Nations_Flags_-_cropped.jpg) et [Patrick Gruban, recadré par Pine](https://commons.wikimedia.org/wiki/File:UN_General_Assembly_hall.jpg), Wikimedia Commons | CC BY-SA 2.0 : auteurs et licence à citer |
| Vignette des départements | Antony Bec, Bruno Abatti, Dan Wilding, Ilnur Kalimullin, Unsplash | Licence Unsplash |
| Vignette des préfectures du Japon | David Edelstein, Unsplash | Licence Unsplash |
| Vignette des pays ISO | Aniket Deole, J Balla Photography, Niko Photos, Or Hakim, Unsplash | Licence Unsplash |
| Tracé des départements | IGN, Admin Express COG 2018, via [france-geojson](https://github.com/gregoiredavid/france-geojson) | Licence Ouverte : source à citer |
| Tracés du monde, de l'Europe, de l'Afrique, de l'Amérique du Sud, de l'Asie, de l'Amérique du Nord et de l'Océanie | [Natural Earth](https://www.naturalearthdata.com/), avec les zones disputées selon l'ONU (`docs/adr/0008-cartes-des-continents.md`) | Domaine public |
| Position des capitales | [Wikidata](https://www.wikidata.org/) | CC0 |
| Noms des pays, pour comparaison dans les tests | [Unicode CLDR](https://cldr.unicode.org/) | [Unicode License v3](https://www.unicode.org/license.txt) |
| Tracé des préfectures | [Natural Earth](https://www.naturalearthdata.com/) | Domaine public |
| Drapeaux des départements et préfectures | Wikimedia Commons, liste dans `apps/web/src/assets/flags/credits.json` | Domaine public, CC0 ou CC BY-SA : auteurs à citer |
| Drapeaux des pays et de l'ONU | [flag-icons](https://github.com/lipis/flag-icons) | MIT |
| Fond défilant de l'accueil | [Natural Earth](https://www.naturalearthdata.com/) | Domaine public |

Les noms des photos viennent des fichiers sources (`apps/web/src/assets/thumbnails/source`). Les vignettes finales sont supposées être montées à partir de ces photos.

## À savoir

- Les tuiles de la page Cartes (`apps/web/src/assets/map-groups`) sont des recadrages de trois photos déjà créditées : Dan Wilding (France), David Edelstein (Japon), Tom Page (Monde, CC BY-SA 2.0). Celles des continents, pas encore disponibles, viennent de cinq photos de Wikimedia Commons en CC BY-SA 4.0, citées sur la page de crédits.
- La page « Sources et crédits » du site affiche tout cela. Un nouveau visuel s'y ajoute (`apps/web/src/app/core/credits/credits.ts`, ou `credits.json` pour un drapeau).
- Hiroshima : le fichier du drapeau n'indique aucune licence, on montre l'emblème seul, qui est du domaine public. Haute-Savoie : drapeau de la Savoie. Guadeloupe, Guyane et La Réunion : drapeau français.
- Les vignettes des capitales sont des montages de photos de Wikimedia Commons, partagés en CC BY-SA 4.0. Les photos d'origine sont dans `apps/web/src/assets/thumbnails/source`.
- Les polices sont servies par le site lui-même (Roboto par le paquet `@fontsource/roboto`), pour ne pas donner l'adresse IP des visiteurs à Google.
- Les icônes du site (`apps/web/src/assets/icons`) sont dessinées par Arno.
- Les pages d'Unsplash refusent les robots : leurs liens sont à vérifier à la main.

Les anciens tracés de la France et du Japon, d'origine inconnue, ont été redessinés avec `npm run outlines:draw -w @wanderways/geo-data` (accord d'Arno, 2026-12-23).

Le tracé du monde de 2023, venu de SimpleMaps, a été remplacé par le nôtre le 2026-12-28.
