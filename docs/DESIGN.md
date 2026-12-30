# Design

Fichier Figma : https://www.figma.com/design/e4CvCKWCVwQpbWYfnyG4O4/WanderWays (designer : Chloé Bidet).

> **Accès** : le plugin `figma-local` pilote le fichier ouvert dans le Chrome d'Arno, sans quota. La page `Maquettes` ne se charge que si l'onglet Figma est au premier plan. À défaut, le MCP Figma officiel est limité par le plan gratuit (atteint le 2026-12-22 après une quinzaine d'appels) : pars des identifiants ci-dessous et ne demande qu'un écran à la fois.

## Où regarder

Fichier rangé le 2026-12-23. Le plan gratuit limite un fichier à 3 pages : on range avec des sections.

| Page Figma | Contenu |
|---|---|
| `Présentation` (835:10460) | 12 planches de 1920 × 1080 à montrer (CV, portfolio) : couverture, vue d'ensemble, une planche par version, comparaison, fondations. Les écrans y sont des images : les remplacer si une maquette change |
| `Maquettes` (247:5778) | Une section par version, de V7 (actuelle) à V1, avec des copies modifiables. **Pour faire évoluer le design, partir de la section V7** (1819:40725) |
| `Maquettes`, cadres `Original · …` (1604:16698, 1604:16697, 1430:14402) | Planches de travail de 2021 à 2023, verrouillées et laissées telles quelles, avec les images d'inspiration |
| `Composants et administration` (19:38) | Composants de la première version, panneau d'administration (1405:14298) |

Pour ajouter une version : dupliquer le cadre `Modèle · prochaine version` de `Présentation`, et créer sa section en haut de `Maquettes`.

| Version | Nom | Période |
|---|---|---|
| V1 | Learn Your Maps, bandeau bleu canard | 2021 – début 2022 |
| V2 | Learn Your Maps, bleu nuit et dégradé | Printemps 2022 |
| V3 | Learn Your Maps, nouveau logo | 2022 |
| V4 | Wander Way, violet | 2022 |
| V5 | Wanderways, premier style | Début 2023 |
| V6 | Wanderways, couleurs franches et panneau indigo | 2023, en ligne en 2026 |
| V7 | Wanderways, style V3 retrouvé | Décembre 2026, en ligne |

Numéros et périodes déduits des noms, des captures présentes dans le fichier et de l'historique git ; ceux de V3 et V4 sont approximatifs. Un thème clair a aussi été essayé vers V4, sans suite.

## Version 7 (actuelle)

Faite le 2026-12-23 (#69) : le panneau de jeu d'une nouvelle maquette, et les écrans de fin au style V3 avec le logo, les polices et les textes actuels. Les écrans de fin de la section V7 sont construits en auto-layout d'après le site ; ce sont eux qui font référence, plus les captures `game-*`, `lose-screen-*` et `win-screen-*` de `docs/design/`.

| Écran | Ordinateur | Mobile |
|---|---|---|
| En jeu | 1810:39990 | 1819:40726 |
| Résultats en panneau latéral | | 1819:40790 |
| Défaite | 1819:41126 | 1819:41442 |
| Victoire | 1819:41285 | 1819:41553 |
| Cartes | 1883:28436 | 1883:29039 |
| Territoire trouvé | 1883:29284 | 1883:29507 |
| Partie immersive, retenue (#89) | 1890:29688 (proposition A) | 1890:30292 (proposition B) |
| Partie immersive, écartée | 1890:29897 (proposition B) | 1890:30126 (proposition A) |

- La défaite et la victoire ont la même disposition : un large panneau translucide (`#263D59` à 79 %, flou de 20 px) à bordure en dégradé jaune-rose, au centre. Décision d'Arno : le panneau de défaite à droite, dans la maquette V3, était une erreur.
- Avec la fiche du territoire trouvé, ces panneaux sont le seul effet de verre du site : les menus restent en fond uni.
- Couleurs du jeu : panneau `#2E4A6B` à 55 %, progression `#76CEFF`, minuteur `#FCC82C` puis orange (`#FF8A65`) sur les 30 derniers pourcents, score vert `#6FD893` à la victoire et orange à la défaite.
- Territoire trouvé (#87) : une ligne translucide au-dessus du champ de réponse, à la place du bloc de `En jeu`. Elle disparaît seule après 5 s, sauf sous le pointeur ; le territoire reste sélectionné. La même ligne sert après la partie et sur la page d'un lieu (#94), où elle reste jusqu'à ce qu'on la ferme. Le message « déjà trouvé » prend sa place pendant 1,5 s, sur fond opaque. Captures : `design/found-territory-desktop.png` et `design/found-territory-mobile.png`.
- Marque des capitales (#85) : un petit point clair cerclé de sombre, de la même taille à l'écran quel que soit le zoom, sur les cartes de capitales et de chefs-lieux seulement, dès le début de la partie. Pas de marque pour les territoires déjà entourés d'un cercle. Point gardé par Arno le 2026-12-28, plutôt qu'une étoile. Sur la carte du monde, chaque archipel de petites îles est entouré d'un contour pointillé qui suit ses îles.
- Bord de la carte du monde (#120) : l'océan est dessiné derrière les pays, un peu plus clair que le fond, avec un bord fin là où la carte est coupée et une grille très discrète. Choisi par Arno le 2026-12-28 sur des essais. Les continents n'ont pas de bord : ce sont des extraits.
- Partie immersive (#89) : ni bandeau, ni logo, ni menu pendant une partie, une flèche ramène à la page du lieu. Choix d'Arno du 2026-12-24 : A sur ordinateur (le panneau de jeu reste), B sur mobile (le score et le temps en chiffres, sans cercle, puis le nom de la carte en petit). La barre ne revient pas après la partie tant qu'on reste sur la carte. Captures : `design/immersive-*.png`.
- Gestes sur la carte (#86) : sur la page d'un lieu, la molette et un doigt font défiler la page ; Ctrl + molette zoome, deux doigts déplacent et zooment, et un message l'explique 1,2 s sur la carte assombrie. En jeu, rien ne défile : la carte garde tous les gestes.
- Page d'un lieu (#194) : la carte est juste sous les choix et le bouton de jeu, pour voir quels pays se grisent quand on change de liste, demande d'Arno du 2026-12-29. Description, sources et notes passent sous la carte, « Consultation » n'est plus qu'un titre pour les lecteurs d'écran, et sous 600 px les choix prennent toute la largeur. L'ordre de `map-group-desktop.png` ne vaut donc plus.
- Polices : Outfit (toutes les graisses) pour les titres, le panneau de jeu et la liste ; Roboto pour le reste.
- Sélection de la semaine sur téléphone (#170) : sous 600 px, deux colonnes et plus de défilement sur le côté, comme la page Cartes, accord d'Arno le 2026-12-29. Le nom passe sous le drapeau pour ne couper aucun mot dès 320 px. Une seule colonne si les lettres sont très agrandies.
- Sélection de la semaine sur ordinateur et tablette : plus de défilement sur le côté non plus, demande d'Arno du 2026-12-30 (« moche et pas pratique »). Quatre tuiles côte à côte quand chacune a la place, sinon deux par deux. À revoir s'il y a un jour plus de cartes à montrer.
- Page Cartes (#74), d'après `Choix de la carte` en V3 (1807:19999, mobile 1807:21559) : une tuile par lieu, qui mène à la page du groupe, rangée dans « Monde et continents » ou « Pays ». Une seule photo par tuile, estompée vers le bas, le nom dessous. Le Monde prend deux colonnes. Au survol, la photo grandit lentement de 5 % dans son cadre et une flèche glisse à côté du nom. Écartés par Arno : éclaircir la photo (nuages brûlés) et le cadre en verre dépoli. Sur mobile, deux colonnes sous le Monde, en pleine largeur, et seule la page défile : la maquette faisait défiler chaque section sur le côté, écarté par Arno le 2026-12-28 (peu pratique, et l'écran paraissait vide). Les cinq continents à venir (#75 à #80) sont annoncés par une photo grisée et « Pas encore disponible », sans lien : décision d'Arno du 2026-12-24. Sans favoris (#35), recherche ni filtres (#32).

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

**Sans maquette V7** : la recherche et les filtres de la page Cartes. Le quizz n'a pas été repéré.

### Identifiants dans Figma

Pour un détail absent des captures, à quota compté. Ce sont les originaux ; leurs copies modifiables sont dans la section V6 de `Maquettes`.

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
| Groupe de cartes (style V5) | 1508:32029, 1508:32260 | 1508:33528 (style V3) |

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
