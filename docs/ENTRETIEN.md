# Carnet d'entretien

Mémoire de l'agent d'entretien (`adr/0009-lots-autonomes.md`). Il le lit avant de commencer, ne revérifie que ce qui a changé depuis, et rend les lignes à y ajouter. La session principale les écrit ici.

Les chiffres du site sont dans `mesures.json`. `npm run measure` les compare au site construit, en une minute environ ; `npm run measure -- --save` les remplace, à la fin d'un lot. Les temps dépendent de l'ordinateur : un écart se confirme en relançant la commande.

Comment les lire :

- **Affichage principal** : le moment où le plus grand élément visible est en place. Sur une partie du monde, il dit 3,0 s depuis #134 parce que le score est redessiné un peu plus grand ; il est visible dès 1,3 s.
- **Premier affichage** : le premier grand élément visible, souvent un titre.
- **Bruit** : sur un ordinateur au repos, deux mesures de suite diffèrent de moins de 100 ms. S'il travaille, les temps peuvent doubler sans que le site ait changé : la commande prévient et refuse `--save`. Elle charge elle-même l'ordinateur : attendre une minute avant de la relancer. Le poids reste juste à 1 % près ; il peut manquer quelques requêtes.
- **Ordinateur** : Arno en utilise deux, celui du travail étant nettement plus lent que celui de la maison. `npm run measure` enregistre le processeur et le navigateur (Chrome, sinon Chromium) : si l'un des deux a changé, il prévient et ne compare que le poids, les requêtes et les sauts. Les chiffres du 2026-12-29 (lot 8) viennent de l'ordinateur du travail, ceux d'avant sans doute de l'autre : la partie du monde, à 3,7 s au lieu de 2,9, n'a donc pas forcément ralenti. Pour juger un changement, mesurer les deux versions du site à la suite.
- **Tests instables** : rares. Sur environ 265 passages de la CI du 2026-12-23 au 2026-12-29, deux échecs dus au hasard, tous deux le 2026-12-29 sur `main` et corrigés : `map-tiles.spec.ts` (#179, mesurait juste après avoir rétréci la fenêtre) et `loading.spec.ts` dans WebKit (attendait 300 ms au lieu d'attendre une image dessinée). Même cause : un test qui n'attend pas l'état qu'il vérifie. La trace Playwright, gardée par la CI, le montre. Arno préfère attendre que ce soit plus fréquent. Idée gardée pour ce moment-là : `retries: 1` dans la CI, avec les tests réussis au second essai signalés dans le résumé pour être corrigés, et les tests nouveaux ou modifiés joués plusieurs fois (`--repeat-each`) dans leur pull request. À proposer de nouveau à Arno au prochain échec de ce genre.
- **Tests** : leur durée vient de la dernière CI réussie de `main`. Une même partie peut varier de 12 à 21 s : ne regarder que les écarts signalés, et les confirmer sur plusieurs CI.

## Passages

| Date | Commit | Regardé |
|---|---|---|
| 2026-12-28 | `56fe0fe` | Tout le projet : dette, lenteurs, contrôles qui manquent |
| 2026-12-28 | `1d59136` | Ce que le lot 4 a changé, sécurité de la CI, dépendances, versions automatiques, durée de la CI |
| 2026-12-28 | `d008758` | Ce que le lot 5 a changé, polices et images chargées, coût des traces |
| 2026-12-28 | `dd88631` | Ce que le lot 6 a changé, clavier dans les tiroirs, axe pendant et après une partie, sélection de la semaine, largeur de 320 px |
| 2026-12-28 | `64e72f2` | Ce que le lot 7 a changé (#151, #152, #154), passage du lundi, durée de la CI. Pas encore #153 ni #155 |
| 2026-12-29 | `4aadd26` | Ce que le lot 8 a changé (#166, #168, #170), avec #153, #155, #162 et #164 ; vitesse comparée à la 0.25.1, couleurs forcées, en-têtes du site publié |
| 2026-12-29 | `c36f367` | Ce que le lot 9 a changé (#178 à #181, #184 à #186) : pannes de réseau sur chaque page, sélection avec 24 cartes, page Europe sur téléphone, lenteur de l'installation de WebKit |
| 2026-12-29 | `4f8a401` | Ce que le lot 10 a changé (#195, #198, #201, #202, #204, #205) : drapeaux légers, cartes ISO 3166 des six continents, page d'un lieu sur téléphone, frappe pendant le chargement des drapeaux, noms longs validés avant la fin |
| 2026-12-30 | `77c8138` | Ce que le lot 11 a changé (#211 à #214, #219, #220) : régularité, fenêtre d'abandon, accueil en grille, durée des nouveaux tests, tutoiement. Lecture du code et des journaux de la CI seulement, sans mesure de vitesse |

## Vérifié et sain

À revérifier seulement si les fichiers cités changent.

| Sujet | Constat | Fichiers |
|---|---|---|
| Fluidité en jeu | Processeur ralenti 4 fois : une lettre est traitée en 28 ms au plus, l'affichage suit en 92 ms au plus. Revérifié au lot 10 pendant le chargement des drapeaux, sur l'autre ordinateur et dans Chromium : 16 et 32 ms | `core/games/time-trial`, `map-generic`, `preload-flags.ts` |
| Traductions | Mêmes 175 textes dans les 5 langues, tous utilisés (revérifié au lot 11) | `src/locale` |
| Données écrites dans la page (#134) | Pages plus légères : 54 Ko de moins pour l'Asie, 97 Ko pour une partie du monde | `page-data.ts` |
| Caractères affichés | Pages et données des 5 langues : tout tient dans `latin` et `latin-ext`, sauf la flèche « → » de la page Cartes | `geo-data`, `src/locale` |
| Droits de la CI | Lecture seule par défaut, écriture pour `version` et `release` seulement ; les forks n'ont pas les secrets | `.github/workflows/ci.yml` |
| Installation | `npm ci --ignore-scripts` partout, `wrangler` à une version exacte | `ci.yml` |
| Protection de `main` | 6 contrôles obligatoires, administrateurs inclus | réglages GitHub |
| Versions automatiques | Des fusions rapprochées ne donnent qu'une version, dont les notes regroupent tout | `adr/0007-versions-automatiques.md` |
| Durée de la CI | 5 à 6 min par pull request au lot 7 (3 mesures ; environ 3 min avant WebKit). `games` fait presque tout : 145 à 204 s dans Chrome, 65 à 105 s pour WebKit | `ci.yml` |
| Photos des tuiles selon la semaine | 82 à 95 Ko pour les quatre photos (`M.webp`) : l'écart reste sous le seuil de poids de `npm run measure` | `weekly-selection.ts`, `assets/thumbnails` |
| Contrôle du site publié (#125) | Passe en 1 s sur une pull request (13 contrôles) | `check-published.mjs`, `ci.yml` |
| WebKit dans la CI (#125) | 10 parties, environ 1 min de plus par CI : 35 s d'installation, 24 s de tests | `ci.yml`, `playwright.config.ts` |
| axe pendant une partie | Rien à signaler : territoire trouvé, déjà trouvé, résultats sur téléphone, question d'abandon, carte après la partie | `core/games/time-trial` |
| Vitesse depuis la 0.25.1 | Trois versions du site mesurées en alternance, 4 fois chacune : premier affichage inchangé. Affichage principal : 3,5 à 2,5 s sur l'Asie, 3,1 à 0,5 s sur les crédits (#166). Aux crédits, c'est surtout le chiffre qui change : le texte était déjà visible à 0,5 s | `side-menu`, `header` |
| Page Changelog (#168) | 5 à 6 Ko de plus sur chaque page, dont 1,7 Ko de textes. Chargée avec le site exprès : un fichier à part disparaîtrait à la publication suivante. Dates conformes aux releases | `changelog.ts`, `app-routing.module.ts` |
| Tests de l'accueil | Deux colonnes sur téléphone : 5 tests de 7 à 9 s. Grandes lettres (#220) : 10 tests de 7 à 8 s, environ 25 s de plus par CI. Toutes les parties dans Chrome : 3,0 min avant #220, 4,9 au premier passage avec, sur une machine lente | `map-tiles.spec.ts` |
| Régularité (#219) | Lu dans le code : données abîmées ou refusées par le navigateur ignorées, clé du meilleur résultat inchangée, un seul bouton efface les deux, règles de `REGLES.md` couvertes par des tests | `consistency.ts`, `consistency.service.ts`, `kept-in-browser.ts` |
| En-têtes du site publié | `nosniff`, `X-Frame-Options`, `Referrer-Policy` présents ; `noindex` sur `pages.dev` seulement, depuis #221 ; une adresse inconnue répond 404 | `_headers` |
| Largeur de 320 px | Aucune page ne défile de côté (accueil, Cartes, Asie, crédits, à propos, une partie) | styles des pages |
| Sélection de la semaine avec 24 cartes | Quatre lieux différents chaque semaine, toutes les cartes en 6 semaines. Une carte d'Europe par semaine : normal, elle en a 6 sur 24 | `weekly-selection.ts`, `map-groups.yaml` |
| Changer de carte sur un même tracé | Le tracé n'est pas rechargé : seulement la liste et la photo. Chypre est cliquable sur la carte de l'Union | `map-group-page`, `map-generic` |
| Drapeaux légers (#198) | 419 fichiers, 520 Ko en tout ; seules les régions n'en ont pas. Une partie du monde ONU charge 194 fichiers et 189 Ko de plus, exprès : après le tracé, 4 à la fois, rien si le joueur économise ses données. Les 250 de la carte ISO arrivent en 13 s sur téléphone simulé | `light-flags.mjs`, `preload-flags.ts`, `flag-url.ts` |
| Crédits : saut de 0,026 | Des liens de sources se décalent dans leur ligne, sans doute à l'arrivée de la police. Seuil gênant : 0,1. L'affichage principal (2,7 s) est un texte déjà visible à 0,4 s, puis redessiné | `credits` |
| Durée des parties avec 36 cartes | 184 s dans Chrome sur `main` (198 au lot 9), 184 à 245 s selon les passages réussis | `every-map.spec.ts` |

## Trouvé

| Constat | Suite |
|---|---|
| Photo trop lourde sur téléphone, en haut d'un lieu | Fait (#121) |
| Tests des tracés lents | Fait (#122) |
| Code et textes inutilisés, documents faux | Fait (#123) |
| Lecteur d'écran, animation de l'accueil | Fait (#124) ; le clavier dans les tiroirs reste, voir plus bas |
| Rien ne contrôle le site après sa publication, ni WebKit | Fait (#125) |
| Alertes de sécurité de GitHub désactivées ; 32 paquets signalés par `npm audit`, des outils | Alertes activées le 2026-12-28 ; correctifs simples faits (#138), 30 paquets restent, voir plus bas |
| Seuil de 1 024 px : le menu et les pages comptent 1 024 px comme un petit écran, le jeu non | Fait (#137) |
| Action SonarQube désignée par une étiquette et non par un commit ; Node 22 au déploiement, 24 ailleurs | Fait (#184) |
| `npm run measure` comptait les images écrites dans la page (`data:`) comme des requêtes | Corrigé à la fin du lot 5 |
| Trois polices de symboles préchargées pour rien (33 Ko) : `beasties` compte le retour à la ligne comme un symbole. Environ 0,3 s sur l'affichage principal de l'accueil et de l'Asie, 0,1 s sur Cartes | Fait (#154) |
| `world.png` : 118 Ko, 72 en WebP sans perte. C'est le plus grand élément de l'accueil : 0,45 s de moins sur l'affichage principal (2,97 à 2,52 s, 7 mesures de chaque) | Fait (#175), en plus léger : 30 Ko, un seul gris et 16 niveaux de transparence, avec une version de 1,2 Ko écrite dans la page |
| Les traces doublent la durée des parties du monde, à cause de `snapshots` ; `every-map` passe de 16,3 à 11,0 s sans elles | Fait (#184) : plus de `snapshots` dans `every-map` |
| README : 24 cartes annoncées, 20 proposées | Fait à la fin du lot 8 |
| Un tracé qui ne se charge pas laisse un cadre vide, sans message | Fait (#185) ; les listes restent, voir plus bas |
| Photos des tuiles de l'accueil : la couleur de la tuile se voyait avant la photo | Fait (#147) |
| Chaque lundi, jusqu'à la publication suivante, l'accueil affiche les cartes de la semaine passée, puis les remplace au démarrage du site (0,3 s puis 3,3 s sur téléphone simulé) | Fait (#151) : la CI republie le site chaque lundi |
| Sélection de la semaine : 1 ou 2 lieux différents sur 4 cartes, car les cartes d'un lieu se suivent | Fait (#151) |
| Tiroirs sur petit écran : le focus n'y entre pas, Échap ne les ferme pas ; focus perdu après « Voir la carte » ; axe ne teste pas l'écran de fin, dont le tableau a une alerte | Fait (#153) |
| Playwright 1.55 n'a pas WebKit pour Ubuntu 26.04 : `games` est fixé à Ubuntu 24.04. La 1.66.1 l'a | Fait (#155) |
| Textes blancs des tuiles de l'accueil : 13 tuiles sur 20 sous le contraste de 4,5, la pire à 1,46 (« Pays d'Afrique ») | Fait (#152) |
| Photo de tuile qui ne se charge pas : icône d'image cassée, aussi sur la page Cartes | Connu depuis le lot 6 |
| Tablette de 1 024 px tournée en portrait : le menu s'ouvre sur la page | Connu depuis le lot 6 |
| Quatre lieux différents par semaine : vrai avec 24 cartes, vérifié par `map-tiles.spec.ts`. Un autre nombre peut casser la règle : en simulant de nouveaux lieux en fin de liste, 26 ou 30 cartes donnent des semaines à deux lieux, 28 et 32 non. Allonger aussi les six semaines écrites en dur dans `accessibility.spec.ts` et `map-tiles.spec.ts` | Les cartes ISO des continents (#98) n'ont pas de tuile : la sélection reste à 24 cartes. À revoir avec #27 |
| Menu du site : si le focus y est déjà quand la fenêtre rétrécit, il est perdu à la fermeture ; Échap ferme le menu entier même si la liste des langues est ouverte | Connu depuis le lot 7 |
| Aucune durée maximale dans la CI : le 2026-12-28, l'installation de WebKit a dépassé 20 min sur `main` (serveur de paquets Ubuntu très lent) et a retenu la publication du lot 7 | Fait (#173) : 15 min par job, 20 pour `games` |
| Numéro du changelog : une branche qui contient une version pas encore sortie échoue à `check:changelog` (PR 172). Si deux versions attendent ensemble sur `main`, le contrôle échouerait et bloquerait la publication | Attendre la release avant de fusionner la version suivante |
| Couleurs forcées, thème clair : les icônes blanches disparaissent (flèche de retour, « Jouer », « Cartes »). Le jeu reste jouable | Connu depuis le lot 8, peu de joueurs |
| Installation de WebKit : 4 passages sur une cinquantaine au-delà de 4 min les 2026-12-28 et 29, dont deux coupés. Seul le téléchargement des paquets Ubuntu (140 Mo) est lent, depuis `azure.archive.ubuntu.com`. Écartés : image Docker de Playwright (1 Go), job séparé, nouvel essai dans le même job | Fait (#191) : paquets gardés en cache, 0 octet sur 140 Mo téléchargé au second passage. Troisième coupure le 2026-12-29 (#187), avant la fusion. À vérifier : un passage avec cache un jour de panne |
| Une liste qui ne se charge pas ne dit rien : carte inerte sur la page d'un lieu, renvoi vers Cartes au départ d'une partie, page Cartes vide, accueil sans tuiles | Fait (#192) pour la page d'un lieu et la partie. Restent Cartes et l'accueil, écartés du ticket |
| Page Europe à 360 × 640 : les 6 cartes empilées poussent « Contre-la-montre » à 627 px (419 pour l'Asie) ; les noms sur deux lignes sont centrés, les autres à gauche | Fait (#193) : choix en deux temps. Depuis #195 et avec quatre listes, « Contre-la-montre » finit à 417 px (377 pour l'Asie) ; rien ne défile de côté, même à 320 px |
| Page d'un lieu, au clavier : quand « Réessayer » réussit, le bouton disparaît et le focus est perdu | Connu depuis le lot 9 |
| Un nom long est validé dès sa forme courte, et la suite reste dans le champ : « Svalbard » puis « et Jan Mayen », « Washington » puis « D.C. », « Teerã » puis « o » en portugais. 33 à 47 noms affichés par langue, surtout des précisions entre parenthèses ; une dizaine en français sont voulus (« Loire » puis « Loiret ») | Fait (#212) : la fin s'efface une fois tapée. Restent 8 noms portugais (« Teerão », « Irão »…), dont la fin commence comme une autre réponse : elle reste dans le champ sans gêner le nom suivant |
| `npm run measure` et `npm run e2e` demandent Google Chrome (`channel: 'chrome'`) : ils échouent sur l'ordinateur i5-12400F, qui n'a que le Chromium de Playwright | Fait (#214) : Chromium prend le relais, sauf dans la CI. À essayer sur cet ordinateur |
| Le test « gives no zone to other countries on the UN map » ne vérifie rien sur la carte ISO | Fait (#213) |
| `photosFrom ?? id` écrit quatre fois ; `check:flags` ne vérifie pas `unusual-flag-widths.json` | Fait (#213) |
| La validation ne vérifie pas qu'une carte qui prête ses photos en a. Les 12 prêteuses actuelles en ont | Priorité très basse, à revoir avec #27 |
| Quitter une partie par la flèche : même fenêtre et même bouton « Abandonner », mais ni le meilleur résultat ni la régularité ne sont gardés, et rien ne le dit | Corrigé (#223), choix d'Arno |
| Espagnol et allemand : tutoiement et vouvoiement mélangés, jusque sur l'écran de fin. 5 textes à changer en espagnol, 13 en allemand dont 4 du changelog | Corrigé (#223), choix d'Arno |
| Accueil en deux colonnes (fenêtre de 601 à environ 1 360 px) : photo de 330 px agrandie jusqu'à 1,33 fois sur un écran ordinaire | Corrigé (#223), choix d'Arno |

## Écarté ou en attente

Ne pas reproposer sans fait nouveau.

| Idée | Raison |
|---|---|
| Garder les fichiers à empreinte en mémoire entre deux visites | En attente. Une 2e visite ne pèse que 9 Ko ; ne jamais le faire pour les JSON de `geo-data`, sans empreinte |
| Explorer la carte au clavier après une partie | En attente, effort moyen |
| Alléger le départ d'une partie (tracé en double, JavaScript) | En attente : environ 0,2 s par mesure. Les polices ont leur propre proposition |
| Répartir les parties de la CI sur deux machines | Environ une minute gagnée, personne n'attend devant |
| Ne plus rejouer les tests sur `main` | Utile : une branche peut être fusionnée sans être à jour |
| Exempter la documentation de la CI | 9 commits sur 84 : peu de gain, contrôles obligatoires plus compliqués |
| Les 30 paquets que `npm audit` signale encore après #138 | Aucun n'arrive chez les joueurs, et chacun demande une version majeure. 26 viennent de `semantic-release` 25, surtout du `npm` qu'il contient (`tar`, `minimatch`, `promzard`…) : la version 26 demande Node 26. 3 viennent de `angular-eslint` 19 (avec `semver`), et le dernier est `zod` 3, qui ne lit que nos propres YAML |
| `semantic-release` 26 | Demande Node 26, le projet est en Node 24 |
| `angular-eslint` 19 avec Angular 22 | Connu |
| `UPCOMING_PLACES` vide | Voulu : sert à annoncer un lieu |

## Jamais vérifié

Un vrai téléphone, le vrai Safari (la CI joue 10 parties dans WebKit, son moteur), Firefox, un vrai lecteur d'écran.
