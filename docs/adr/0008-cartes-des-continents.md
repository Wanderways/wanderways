# Continents selon M49, frontières selon l'ONU

Les cartes des continents suivent le [classement M49](https://unstats.un.org/unsd/methodology/m49/) de l'ONU, avec un seul continent par pays, sans exception. La Russie est en Europe ; Chypre, la Turquie et le Caucase sont en Asie. L'Amérique du Nord comprend l'Amérique centrale et les Caraïbes, comme dans M49 (code 003). L'autre choix, faire figurer un pays sur deux cartes ou suivre l'intuition du joueur, demandait de trancher chaque cas nous-mêmes. Le site explique ce classement au joueur sur la page du continent et dans « En savoir plus », jamais pendant la partie.

Décidé par Arno le 2026-12-28 (#75), et révisable si les essais montrent que cela gêne les joueurs.

## Conséquences

- **Listes** : chaque continent a des cartes ONU (membres et observateurs), puis des cartes ISO 3166, pays et capitales. La liste ISO garde les territoires inhabités ; leur « capitale » est alors le nom du lieu (Bouvet). Sur les cartes ISO, Taïwan est en Asie et le Kosovo en Europe, car M49 ne les classe pas. L'Antarctique, sans continent, reste sur la carte ISO du monde. La liste de l'ONU vient en premier partout, page Monde comprise, et c'est elle qui s'ouvre (Arno, 2026-12-29, #98) : l'ordre est écrit dans `map-groups.yaml`.
- **Autres ensembles** : l'Union européenne et l'espace Schengen suivent leur propre liste officielle, sur la page Europe. Chypre y figure donc. Les autres pays d'Europe y sont gris et non cliquables, comme les voisins (Arno, 2026-12-29, #99).
- **Zones disputées** : le tracé suit l'ONU. La Crimée est dessinée avec l'Ukraine, et le Kosovo n'est pas séparé de la Serbie sur les cartes ONU. Une zone que l'ONU n'attribue à personne est neutre et non cliquable. Un avertissement sur chaque carte concernée dit que Wanderways ne prend pas position.
- **Carte ONU du monde** (#84) : les territoires se colorent avec leur pays. L'ONU tranche elle-même les cas délicats : Taïwan avec la Chine et le Kosovo avec la Serbie (questions-réponses de M49), les Chagos avec Maurice (résolution 73/295). Restent neutres l'Antarctique, le Sahara occidental, les Malouines, Gibraltar et la Géorgie du Sud. La liste et ses sources sont dans `world-countries-un.yaml`.
- **Noms** : le nom affiché est le nom usuel. Il est comparé à la liste Unicode (CLDR) par `names.test.ts`, qui donne la raison de chaque écart.
- **Capitales disputées** : Jérusalem s'affiche « Jérusalem (proclamée) » pour Israël, comme « Jérusalem-Est (proclamée) » pour la Palestine ; « Jérusalem » suffit comme réponse. Décidé par Arno le 2026-12-28.
- **Tracé** : Natural Earth, dont la version par défaut suit le contrôle de fait (Crimée en Russie) et ne convient donc pas telle quelle.
- **Cadrage** : la carte cadre le continent. La Russie est coupée après l'Oural, et les morceaux éloignés d'un pays déjà visible (Hawaï) ne sont pas dessinés. Un territoire à trouver est toujours dessiné, dans un encart s'il est hors du cadre.
- **Voisins** : les pays des autres continents sont en gris discret, non cliquables. Sur les cartes ONU, un territoire se colore avec son pays si celui-ci est sur la même carte (Porto Rico), sinon il est neutre (Guyane).
- **Petits pays** : un cercle cliquable (sur les cartes du monde et de l'Océanie, un contour qui suit chaque archipel), et un encart agrandi pour les Petites Antilles. Sur les cartes ISO, un second encart agrandit les îles autour de Saint-Martin, et chaque territoire trop lointain (Svalbard, Diego Garcia, Kerguelen, Bouvet, Heard) a le sien, cliquable partout.
