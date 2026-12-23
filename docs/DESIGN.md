# Design

Fichier Figma : https://www.figma.com/design/e4CvCKWCVwQpbWYfnyG4O4/WanderWays (designer : Chloé Bidet).

> **Quota** : le plan Figma gratuit limite fortement les appels MCP (atteint le 2026-12-22 après une quinzaine d'appels). Pars des identifiants ci-dessous, sans réexplorer le fichier, et ne demande qu'un écran à la fois.

## Où regarder

| Page Figma | Contenu |
|---|---|
| `pages` (247:5778), cadre `nouveau` (1604:16698) | Maquettes de 2023, d'où viennent les captures de référence, avec des images d'inspiration autour |
| `pages`, cadre `archives` (1604:16697) | Anciennes versions, à ne pas suivre sans décision |
| `admin` (835:10460) | Panneau d'administration : entités et traductions (1405:14298). Accueil (1405:14297) non vu, statistiques (1405:14659) vide |
| `generic` (19:38) | Composants, surtout de l'ancienne version |

## Écrans de référence

**La référence, ce sont les captures de `docs/design/`**, choisies par Arno le 2026-12-23 parmi les maquettes du fichier Figma, qui mélange versions et brouillons. Elles sont en pleine définition : ne pas les réduire, on y perdrait les détails (tailles, espacements, bordures). Ce qu'elles ne montrent pas se fait dans le même style.

| Écran | Ordinateur | Mobile | Dans le code |
|---|---|---|---|
| Accueil | [homepage-desktop](design/homepage-desktop.png) | [accueil-mobile](design/accueil-mobile.webp) (ancien aperçu réduit) | Fait |
| Groupe de cartes (consultation) | [map-group-desktop](design/map-group-desktop.png) | | Fait (#15), sans favoris ni « En savoir plus » |
| Lancement d'une partie | [game-launch-desktop](design/game-launch-desktop.png) | [game-launch-mobile](design/game-launch-mobile.png) | Remplacé par un bouton par mode de jeu, tant qu'il n'y en a qu'un |
| En jeu | [game-desktop](design/game-desktop.png) | [game-mobile](design/game-mobile.png) | Fait |
| Défaite : « Pas cette fois… » | [lose-screen-desktop](design/lose-screen-desktop.png) | [lose-screen-mobile](design/lose-screen-mobile.png) | Fait (#10) |
| Victoire | [win-screen-desktop](design/win-screen-desktop.png) | [win-screen-mobile](design/win-screen-mobile.png) | Fait (#10) |

Les écrans de fin montrent un message, deux boutons (dont rejouer) et un tableau : nom, taux de connaissance des joueurs, trouvé ou non.

**Sans maquette** : la page Cartes et ses filtres. Le quizz n'a pas été repéré.

### Identifiants dans Figma

Pour un détail absent des captures, à quota compté.

| Écran | Ordinateur | Mobile |
|---|---|---|
| Accueil, menu ouvert | 1453:15371 | 1460:21043 |
| Accueil, menu fermé | 1457:17151 | 922:27400 |
| En jeu | 1441:14674 | 1447:15431 |
| En jeu, menu ouvert | 1447:16899 | |
| Résultats en panneau latéral | | 1447:16662 |
| Survol du bouton d'abandon | 1458:17797 | |
| « Êtes-vous sûr de vouloir arrêter ? » | 1452:15153 | 1458:17996 |
| Défaite | 1458:18230 | 1459:18555 |
| Victoire | 1530:16699 | 1530:17184 |
| Groupe de cartes | cadre `Consultation-1`, identifiant à relever | |

## Décisions relevées dans les commentaires (2022-2023)

- **L'ordinateur est la cible principale** : le mobile doit rester lisible, mais on attend une minorité de joueurs mobiles.
- Fond uni pour les menus, pas d'effet de verre.
- L'accueil est tourné vers la communauté (carte de la semaine, plus jouées, moins jouées) ; la page Cartes propose tout, avec des filtres.
- Pas de rubrique statistiques : elles s'affichent en fin de partie, par couple carte + mode de jeu.
- Pas de longs textes sur les territoires : un lien ou une vignette Wikipédia.
- Carte du monde sans défilement circulaire.
- « Cartes du moment » : renouvelées environ chaque semaine.
- Toutes les cartes d'un même lieu sont regroupées sur une page (maquette `Consultation-1`, faite en décembre 2026).

**Resté ouvert** : animation du logo en smiley à lunettes (idée approuvée, en SVG si possible).
