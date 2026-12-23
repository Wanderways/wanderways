# Design

Fichier Figma : https://www.figma.com/design/e4CvCKWCVwQpbWYfnyG4O4/WanderWays (designer : Chloé Bidet).

> **Quota** : le plan Figma gratuit limite fortement les appels MCP (atteint le 2026-12-22 après une quinzaine d'appels). Pars des identifiants ci-dessous, sans réexplorer le fichier, et ne demande qu'un écran à la fois.

## Où regarder

| Page Figma | Contenu |
|---|---|
| `pages` (247:5778), cadre `nouveau` (1604:16698) | **Maquettes de référence** (2023), avec des images d'inspiration autour |
| `pages`, cadre `archives` (1604:16697) | Anciennes versions, à ne pas suivre sans décision |
| `admin` (835:10460) | Panneau d'administration : entités et traductions (1405:14298). Accueil (1405:14297) non vu, statistiques (1405:14659) vide |
| `generic` (19:38) | Composants, surtout de l'ancienne version |

## Écrans de référence

Aperçus basse définition : [accueil](design/accueil.webp), [accueil mobile](design/accueil-mobile.webp), [contre la montre](design/contre-la-montre.webp).

| Écran | Ordinateur | Mobile | Dans le code |
|---|---|---|---|
| Accueil, menu ouvert | 1453:15371 | 1460:21043 | Fait, mais tuiles vides sans API |
| Accueil, menu fermé | 1457:17151 | 922:27400 | Fait, idem |
| En jeu | 1441:14674 | 1447:15431 | Partiel : ancien style, pas de bouton d'abandon |
| En jeu, menu ouvert | 1447:16899 | | Partiel |
| Résultats en panneau latéral | | 1447:16662 | Partiel |
| Survol du bouton d'abandon | 1458:17797 | | **À faire** |
| « Êtes-vous sûr de vouloir arrêter ? » | 1452:15153 | 1458:17996 | **À faire** |
| Défaite : « Pas cette fois… » | 1458:18230 | 1459:18555 | **À faire** |
| Victoire | 1530:16699 | 1530:17184 | **À faire** |

Les écrans de fin montrent un message, deux boutons (dont rejouer) et un tableau : nom, taux de connaissance des joueurs, trouvé ou non.

**Sans maquette récente** : page Cartes et ses filtres, page d'une carte (consultation). Elles n'existent que dans `archives`. Le quizz n'a pas été repéré.

## Décisions relevées dans les commentaires (2022-2023)

- **L'ordinateur est la cible principale** : le mobile doit rester lisible, mais on attend une minorité de joueurs mobiles.
- Fond uni pour les menus, pas d'effet de verre.
- L'accueil est tourné vers la communauté (carte de la semaine, plus jouées, moins jouées) ; la page Cartes propose tout, avec des filtres.
- Pas de rubrique statistiques : elles s'affichent en fin de partie, par couple carte + mode de jeu.
- Pas de longs textes sur les territoires : un lien ou une vignette Wikipédia.
- Carte du monde sans défilement circulaire.
- « Cartes du moment » : renouvelées environ chaque semaine.

**Resté ouvert** : regrouper toutes les cartes d'un pays sur une même page (Arno penchait pour oui) ; animation du logo en smiley à lunettes (idée approuvée, en SVG si possible).
