# État du projet

> À mettre à jour à chaque fin de session.

## En bref (30 décembre 2026)

Étapes 1 à 7 du plan faites. **On peut jouer une partie du début à la fin** dans les 5 langues, sur https://wanderways.fr, avec Angular 22. Les pages sont générées au build et se décrivent aux moteurs de recherche, qui peuvent indexer le site depuis le 2026-12-30 (#26). Le jeu a pris le style V7.

Les cartes ONU du monde et des six continents sont en ligne, pays et capitales (`adr/0008-cartes-des-continents.md`). L'Union européenne et l'espace Schengen aussi, sur la page Europe. Chaque continent a aussi sa liste ISO 3166 (#98). `UPCOMING_PLACES` est vide : y ajouter un lieu l'annonce « pas encore disponible » sur la page des cartes.

Le projet s'était arrêté en 2023 au milieu de la migration du front vers une API, aujourd'hui abandonnée.

## Ce qui marche

- `npm ci` et le build des 5 langues, avec Node 24 et Angular 22.
- Le contre la montre : règles de `REGLES.md` dans `packages/game-core`, minuteur, saisie, couleurs, liste, fiche avec drapeau, abandon, écran de fin, meilleur résultat de chaque carte et régularité de chaque territoire gardés dans le navigateur, confirmation avant de quitter la page.
- Les données (`packages/geo-data`) : 40 cartes, dont 36 proposées sur le site, et 427 territoires valides, un JSON par carte et par langue.
- La CI sur chaque pull request : lint du code et de l'architecture, contrôle des données, tests, build, parties complètes dans Chrome, quelques-unes dans WebKit (le moteur de Safari), puis contrôle du site publié.

## Ce qui est cassé

### Front

Rien de connu.

### En ligne

- Le site : https://wanderways.fr. Domaine acheté chez OVH, géré par Cloudflare (`MISE-EN-LIGNE.md`).
- L'ancienne version est retirée (#22) : `learn-your-maps.web.app` ne répond plus, Arno a supprimé les projets Google Cloud le 2026-12-23 (récupérables 30 jours), et les dépôts `wanderways-api` et `wanderways-doc` sont archivés sur GitHub, avec un renvoi vers celui-ci.
- `wanderways.io` : domaine abandonné volontairement par Arno, par économie. Il n'est plus cité que dans les dépôts archivés et `docs/archive`.

## Ce qui n'a jamais été fait (périmètre V1)

- Cartes : 9 tracés SVG existent (départements, préfectures du Japon, monde et les six continents). Ils couvrent les 28 cartes : les chefs-lieux et capitales reprennent le tracé de leur territoire, les régions regroupent des tracés (leurs tracés viennent des départements ou préfectures qu'elles contiennent).
- Quizz, recherche de carte, vraie sélection de la semaine, FAQ, panneau d'administration.

## Branches

Aucun travail important hors de `main`.

- Déjà fusionnées, à supprimer : `WAN-47`, `againstClock`, `gameModeRefactoring`.
- `WAN-45` (3 commits de style, dont les équivalents sont dans `main`) et `headerRefa` (1 commit sur l'en-tête, février 2023).
- `docs/credits-research` (1 commit) : première version de `CREDITS.md`, reprise et complétée dans `main` (#16).

## Plan de travail (validé par Arno le 2026-12-23)

1. ✅ Contexte dans `main`, ancienne CI retirée.
2. ✅ Monorepo et données.
3. ✅ Règles du jeu extraites et réparées (`packages/game-core`), avec le contrôle du sens des dépendances en CI.
4. ✅ Une partie complète sur les départements : [milestone 1](https://github.com/Wanderways/wanderways/milestone/1).
5. Les 8 cartes, les crédits, la mise en ligne : [milestone 2](https://github.com/Wanderways/wanderways/milestone/2).
6. Mise à jour d'Angular : [milestone 3](https://github.com/Wanderways/wanderways/milestone/3).
7. ✅ Référencement et domaine : [milestone 4](https://github.com/Wanderways/wanderways/milestone/4). Pages générées au build (#24) et décrites (#25), domaine et indexation (#26).
8. Après la V1 : cartes de régions, meilleur résultat, taux de connaissance, contenus préparés avec l'IA, page Cartes au style V3, versions automatiques : [milestone 5](https://github.com/Wanderways/wanderways/milestone/5).
9. ✅ Cartes ONU des continents : Afrique, Amériques, Asie, Europe, Océanie : [milestone 6](https://github.com/Wanderways/wanderways/milestone/6).

Le détail de ce qui reste à faire vit dans les [issues](https://github.com/Wanderways/wanderways/issues), en anglais. Ce fichier garde l'état général, les décisions et le journal.

## Décisions de cadrage (2026-12-23)

- **But** : un jeu en ligne et terminé, dont le dépôt public sert aussi de vitrine technique. Arno reprend seul, avec des agents.
- **Première version** : une partie complète de contre la montre, en 5 langues, sans taux de connaissance. Départements d'abord, puis 8 cartes : départements, préfectures du Japon, pays ISO, pays ONU, et leurs versions chefs-lieux ou capitales. Les 4 cartes de régions ensuite.
- **Données et API** : voir `adr/0001-jeu-statique-sans-api.md`.
- **Front** : on garde Angular, à mettre à jour de la version 15 à l'actuelle.
- **Hébergement** : Cloudflare en statique, déployé par GitHub Actions, sans Raspberry Pi.
- **IA** : pour développer seulement, dans la première version. Ensuite, du contenu préparé à l'avance et relu (anecdotes, moyens mnémotechniques). Pas d'IA en direct dans le jeu.
- **Design** : section V7 du fichier Figma, après la V6 (ancien cadre `nouveau`). Ce qui n'a pas de maquette se fait dans le même style.

- **Adresse et dépôts** : voir `adr/0002-cloudflare-pages.md` et `adr/0003-monorepo.md`.
- **Carte des pays ONU** : 193 membres et 2 observateurs (Vatican, Palestine). Retirer Taïwan, Hong Kong, Bermudes, Îles Féroé, Îles Falkland et Saint-Barthélemy, qui restent sur la carte ISO.
- **Sources** : chaque carte indique d'où vient sa liste de territoires.
- **Firebase** : déploiement retiré de la CI, puis site et projets Google fermés une fois le nouveau site en ligne (fait le 2026-12-23).
- **Ordre** : réparer le jeu sur Angular 15, mettre en ligne, puis passer à la version actuelle d'Angular (22 au 2026-12-23), une version majeure à la fois, avec des tests sur une partie complète.

- **Licence** : MIT. Arthur Manneville et Chloé Bidet ont donné leur accord (rapporté par Arno le 2026-12-23).
- **Langues** : une adresse par langue, courte (`/fr/`, `/en/`…). La racine envoie vers la langue du navigateur, l'anglais par défaut. Images partagées entre les langues.
- **Publication** : une branche et une pull request par changement. La CI construit et teste, Cloudflare fournit une adresse d'essai, Arno fusionne, ce qui publie. Réparer ou supprimer les 15 tests en échec, et ajouter une partie complète jouée dans un vrai navigateur.
- **Audience** : Cloudflare Web Analytics, sans cookies, annoncé dans « En savoir plus ». Une mesure plus poussée viendra peut-être ensuite.
- **Sources et crédits** : une page dédiée, obligatoire avant la mise en ligne (une image de `WORLD_COUNTRIES_UN` est en CC BY-SA 2.0, auteur Tom Page). Les autres photos viennent surtout d'Unsplash. Origine des drapeaux et des tracés à retrouver.

- **Architecture, adresses et référencement** : voir `adr/0004-architecture.md` et `adr/0005-adresses-et-referencement.md`.
- **Langue du dépôt** : code, commits, pull requests et README en anglais ; glossaire, ADR et docs de travail en français.

- **Règles du contre la montre** : voir `REGLES.md`.
- **Groupes de cartes** (2026-12-23) : chaque lieu (France, Japon, Monde) a sa page, comme `/fr/cartes/france`, dans la même rubrique que les cartes. Les tuiles mènent toujours directement au jeu ; la page Cartes mène aux groupes. Sur la page d'un groupe, un bouton par mode de jeu remplace la fenêtre de lancement de la maquette, tant qu'il n'y a qu'un mode.
- **Durée** (2026-12-23) : 6 s par territoire sur toutes les cartes, à revoir après des essais de vrais joueurs.
- **Maquettes** : les captures de `docs/design/`, choisies par Arno, font référence (voir `DESIGN.md`).

## Journal

- **2026-12-22** : reprise. État des lieux des trois dépôts, création de ce contexte. Maquettes Figma inventoriées dans `DESIGN.md`. Aucun code modifié.
- **2026-12-23** : cadrage terminé (glossaire, ADR 0001 à 0005). Ancienne CI Firebase retirée.
- **2026-12-23** : monorepo et paquet `geo-data`.
  - Cartes corrigées : PACA ajoutée, Kantō à la place d'un second Kansai, Okinawa dans sa région, carte ONU à 195 pays, étiquettes Amérique du Nord et du Sud remises à l'endroit.
  - Traductions corrigées : capitales de la Suisse, du Pakistan, de l'Afrique du Sud et de l'Ouzbékistan, chefs-lieux nommés « Chambéry », 36 départements tronqués en espagnol, Guyana, entre autres. Faites par l'agent, validées par Arno le 2026-12-23 (#18).
  - Script des tracés réparé : il perdait les 42 archipels de la carte du monde.
  - 11 tests générés par Angular, tous en échec et sans vraie vérification, supprimés ; ceux de l'accueil réécrits. Seuil de couverture de 80 % retiré : il n'était pas atteint (39 %).
- **2026-12-23** : règles du contre la montre cadrées (`REGLES.md`), puis étape 3. Moteur `game-core`, ADR 0006, écran de jeu et page d'une carte branchés sur `geo-data`, anciennes données du site supprimées. Partie de 101 départements jouée dans Chrome. Kaboul n'accepte plus « Pachtou » ni « Dari ».
- **2026-12-23** : pull requests #4, #5 et #6 fusionnées. Reste du travail découpé en 5 milestones et 24 issues.
- **2026-12-23** : accueil et page Cartes branchés sur `geo-data`, avec un lien vers le jeu.
  - La sélection de la semaine tourne chaque lundi. « Les plus populaires » est retiré : rien ne mesure la popularité.
  - Les filtres et la recherche, qui n'ont jamais marché, sont retirés (#32).
  - Les 4 cartes de régions restent jouables par leur adresse, mais ne sont pas proposées (`listed: false`, #27).
- **2026-12-23** : ESLint (code, Angular, accessibilité) et dependency-cruiser (architecture) sur chaque pull request (#36). Le menu et le choix de la langue sont devenus de vrais boutons. SonarQube Cloud prévu (#37), cartes populaires aussi (#35).
- **2026-12-23** : abandon avec confirmation, aussi demandée avant de quitter la page (#9). Le champ de réponse reste visible quelle que soit la hauteur de la fenêtre, et le panneau de jeu suit la maquette (#12).
- **2026-12-23** : écran de fin (#10) et exploration de la carte après la partie (#11). Les territoires manqués ont leur couleur, et on peut recommencer depuis la carte.
- **2026-12-23** : la CI joue des parties complètes dans Chrome (victoire, abandon, temps écoulé, une réponse par langue) sur le site construit (#13). La milestone « A complete game » est terminée. Suite : page de crédits (#16), puis mise en ligne (#20).
- **2026-12-23** : tracés de la France et du Japon, drapeaux et fond de l'accueil remplacés par des versions sous licence claire, et page « Sources et crédits » (#16). Détail dans `CREDITS.md`.
- **2026-12-23** : déploiement sur Cloudflare Pages prêt dans la CI (#20) : `main` en production, une adresse d'essai par pull request, indexation refusée. Mode d'emploi dans `MISE-EN-LIGNE.md`.
- **2026-12-23** : premier déploiement, le site est en ligne sur https://wanderways.pages.dev. Les tests de parties y passent aussi.
- **2026-12-23** : vignettes des cartes de capitales, noms entiers sur les tuiles et menu traduit (#33). Un test Chrome le vérifie dans les 5 langues.
- **2026-12-23** : adresses stables et traduites, comme `/fr/cartes/departements-francais` (#14). Changer de langue garde la page et la carte. Les adresses de la première mise en ligne (`/fr-FR/…`) ne sont pas redirigées.
- **2026-12-23** : images et données publiées une seule fois, dans `/assets`, pour les 5 langues (#17). Le site passe de 83 à 19 Mo.
- **2026-12-23** : la CI envoie le code et la couverture des tests à SonarQube Cloud (#37), sur `main` et chaque pull request. Réglages dans `sonar-project.properties`.
- **2026-12-23** : page « En savoir plus » (règles, données, participation), et mesure d'audience par Cloudflare Web Analytics (#21). Polices hébergées par le site : un test vérifie que le site construit ne contacte aucun autre serveur et n'enregistre rien (Cloudflare ajoute sa mesure au déploiement). Si le jeu garde un jour des résultats (#28), cette page est à mettre à jour.
- **2026-12-23** : page d'un groupe de cartes, d'après la maquette `Consultation-1` (#15). Les groupes passent dans `geo-data` (`map-groups.yaml`), l'ancienne page `/sightseeing` et `maps_groups.json` sont supprimés. Chaque groupe montre ses cartes, la carte à explorer et la source de sa liste de territoires. Arno a choisi dans Figma les maquettes de référence, rangées dans `docs/design/`. Textes de présentation des groupes écrits par l'agent, validés par Arno avec les traductions (#18).
- **2026-12-23** : les 8 cartes vérifiées (#19). Chacune se gagne dans les 5 langues en tapant les réponses affichées lettre à lettre : les tests de `geo-data` le vérifient avec le moteur du jeu, et Chrome joue chaque carte une fois en français pour vérifier que tout se colore. Les 36 territoires invisibles sur la carte du monde (Vatican, Monaco, Singapour, Antilles…) ont un cercle pointillé cliquable, généré à leur centre. Corrigés en français : Bahreïn, Salvador, Îles Heard-et-MacDonald, Saint-Barthélemy.
- **2026-12-23** : ancienne version retirée (#22). Projets Google Cloud supprimés par Arno, `wanderways-api` et `wanderways-doc` archivés avec un renvoi vers ce dépôt. La milestone « Go live » n'attend plus que la relecture des traductions (#18).
- **2026-12-23** : Angular 15 → 22, une version par pull request (#57 à #63, fusionnées par l'agent avec l'accord d'Arno), et Node 24 à partir d'Angular 20. Aucun changement visible : les dialogues ont été comparés au site en ligne à chaque étape. Ce qu'il a fallu reprendre à la main : les styles Material « legacy » (17), l'ombre et la largeur des dialogues (19-20), l'indentation cassée par la migration vers `@if`/`@for` (21), la CLI 21 qui ne voit pas les dépendances du site dans le workspace npm (versions montées à la main, puis `ng update --migrate-only`), les assets hors du projet Angular, servis par des liens symboliques dans `apps/web/external` (21), et `baseUrl` refusé par TypeScript 6 (22). Karma remplacé par Vitest (#64, fusionnée à la demande d'Arno) : elle passe aussi le site sur le builder esbuild, RxJS 7 et Vitest 5 partout.
- **2026-12-23** : traductions et textes de présentation des groupes validés par Arno (#18). La milestone « Go live » est terminée.
- **2026-12-23** : fichier Figma rangé en 3 pages : présentation des six versions du design, maquettes par version, composants. Planches d'origine conservées. Détail dans `DESIGN.md`.
- **2026-12-23** : dependency-cruiser ne contrôlait plus rien depuis TypeScript 6 (0 module) : passé en version 18 (#67).
- **2026-12-23** : pages générées au build (#68, #24), avec `@angular/ssr` en mode statique : 95 pages, lisibles sans JavaScript. Les fichiers de données sont lus sur le disque pendant le build.
- **2026-12-23** : chaque page a son titre, sa description, son adresse canonique et ses liens `hreflang` vers les 4 autres langues, et le site a un `sitemap.xml` et un `robots.txt` (#70). Une image d'aperçu de 1200 × 630 par carte, recadrée dans ses photos, pour les partages (#71, #25). L'adresse du site est dans `site.json`, à changer avec le domaine. Descriptions des pages écrites par l'agent dans les 5 langues, à relire.
- **2026-12-23** : style V7 (#72, #69). Panneau de jeu d'après la nouvelle maquette (colonne bleu nuit, score et minuteur), écrans de fin au style V3 (panneau translucide à bordure en dégradé). Arno a tranché : la défaite a la même disposition que la victoire, le panneau à droite de la maquette V3 était une erreur. Police Outfit variable. Libellé « Masquer les résultats » traduit par l'agent, à relire.
- **2026-12-23** : Figma : section V7 en haut de `Maquettes`, planche 12 de la présentation, planche 02 à sept versions, couleur du panneau de jeu mise à jour sur la planche 11. Détail dans `DESIGN.md`.
- **2026-12-23** : nouveaux tickets. Versions automatiques d'après les conventional commits, avec un outil npm (#73, décidé par Arno ; reste le choix de l'outil). Page Cartes au style V3, validée par Arno (#74). Milestone « Continent maps » : choix des pays et tracés (#75), puis un ticket par continent (#76 à #80).
- **2026-12-24** : descriptions des pages et libellé « Masquer les résultats » validés par Arno. Le domaine (#26) est encore repoussé.
- **2026-12-24** : versions automatiques avec semantic-release (#73, pull request #82), détail dans `adr/0007-versions-automatiques.md`.
- **2026-12-24** : page Cartes au style V3 (#74), maquettes ajoutées à la section V7 de Figma. Elle ne liste plus chaque carte, seulement les lieux : les cartes se choisissent sur la page du groupe. Textes des deux sections écrits par l'agent dans les 5 langues, à relire.
- **2026-12-24** : version 0.3.0 en ligne, première release automatique. Continents annoncés « Pas encore disponible » sur la page Cartes, avec cinq photos libres. Nouveaux tickets : cartes ISO et ONU différentes avec avertissements (#84), marque des capitales toujours affichée (#85), zoom involontaire à la molette (#86), fiche du territoire trouvé au-dessus du champ (#87, maquettes faites).
- **2026-12-24** : version 0.4.0 en ligne (page Cartes). Fiche du territoire trouvé au-dessus du champ de réponse, qui disparaît seule après 5 s (#87).
- **2026-12-24** : #87 fusionnée. Version 0.5.0 en ligne. Partie sans bandeau ni menu (#89) : proposition A sur ordinateur, B sur mobile, avec le temps en chiffres.
- **2026-12-24** : version 0.6.0 en ligne : partie immersive (#90), fond du message « déjà trouvé » (#91), menus latéraux sur une page assombrie en fondu (#92). Puis un seul cercle autour du bouton des résultats sur mobile (#93). Fusionner plusieurs pull requests d'affilée ne donne qu'une version : semantic-release ne publie rien si `main` a déjà avancé.
  - À relire par Arno : le nom de la flèche « Quitter la partie » et « Pas encore disponible », traduits par l'agent.
- **2026-12-28** : version 0.6.1 en ligne. La ligne translucide sert aussi après la partie et sur la page d'un lieu, et le message « déjà trouvé » s'affiche au-dessus du champ (#94). Sur la page d'un lieu, la molette et un doigt font défiler la page, Ctrl + molette et deux doigts agissent sur la carte (#86). Messages des gestes traduits par l'agent, à relire.
- **2026-12-28** : version 0.8.0 en ligne, tests des gestes de la carte (#97). Cartes des continents cadrées avec Arno (ADR 0008). Trouvé en préparant : dans `world.yaml`, l'Équateur est rangé en Amérique du Nord et la Moldavie en Asie, à corriger avec le socle.
- **2026-12-28** : version 0.8.1 en ligne (continents selon M49, #101). Première carte de continent, l'Europe : pays et capitales selon l'ONU (#79), tracé par `npm run outlines:continents`, page avec l'explication du classement et l'avertissement, aussi dans « En savoir plus ». Textes et noms écrits par l'agent dans les 5 langues, à relire. Pour ajouter un continent : une entrée dans `packages/geo-data/scripts/draw-continents.mjs`, deux cartes, un groupe avec sa `note`, les images et les crédits.
- **2026-12-28** : version 0.9.0 en ligne (Europe, #102). Cartes ONU du monde (#84) : 50 territoires se colorent avec leur pays, 5 restent neutres, avec leurs sources ; note et avertissement sur la page Monde ; les deux parties de Saint-Martin sont cliquables. L'avertissement n'est pas affiché pendant une partie. Note écrite par l'agent dans les 5 langues, à relire.
- **2026-12-28** : version 0.10.0 en ligne (cartes ONU du monde, #103). Nouvelle façon de travailler : lots autonomes avec deux juges, `main` protégée (ADR 0009). Traductions : Arno ne les relit plus, `judge-spec` s'en charge. **Lot 1** : marque des capitales (#85) sur l'Europe, la France et le Japon, puis l'Afrique (#76), puis l'Amérique du Sud (#77). Le monde suivra, avec un tracé refait.
- **2026-12-28** : lot 1. Marque des capitales (#105, version 0.11.0), Afrique (#106) et Amérique du Sud (#77, première moitié), avec deux juges par pull request.
  - Une marque par ville du nom affiché : deux au Bénin, au Burundi ou aux Pays-Bas. Les cartes du monde n'en avaient pas encore : voir le lot 2.
  - Zones disputées : `draw-continents.mjs` suit le serveur de cartes de l'ONU. Ilemi avec le Soudan du Sud, l'Essequibo et le haut Courantyne avec le Guyana, le haut Lawa avec la Guyane, le champ de glace de Patagonie avec l'Argentine ; Abyei, Halaib et Bir Tawil sont neutres.
  - Guinée équatoriale : la capitale est Ciudad de la Paz depuis le décret de janvier 2026, Malabo reste accepté. En portugais, les pays d'Afrique et d'Amérique du Sud s'affichent sous leur nom courant ; les autres restent à revoir avec leur continent.
- **2026-12-28** : lot 1 en ligne (version 0.13.0). Arno garde le point jaune des capitales. **Lot 2** : tracé du monde, puis l'Asie (#78), puis l'Amérique du Nord (#77).
  - Tracé du monde refait depuis Natural Earth par `npm run outlines:continents` (projection de Robinson, coupée au détroit de Béring), à la place de celui de SimpleMaps. Les capitales y sont marquées, chaque archipel a son contour, et les zones disputées suivent l'ONU : Cachemire, Aksai Chin, Arunachal Pradesh et trois îles du sud des Kouriles (Kounachir, Chikotan, Habomai) sont neutres.
  - La Transnistrie était un trou sur la carte d'Europe : elle est dessinée avec la Moldavie.
  - Asie (#78) : 48 pays, dont la Palestine, et leurs capitales. Taïwan, Hong Kong et Macao sont dessinés avec la Chine, comme sur la carte ONU du monde. Noms corrigés dans les 5 langues : Astana a remplacé Nour-Soultan, « Thaïlande » était mal écrit. Les points de Jérusalem (Israël) et de Jérusalem-Est (Palestine) se superposent, car les deux lieux sont à moins d'un kilomètre.
  - Amérique du Nord (#77) : 23 pays et leurs capitales, avec l'Amérique centrale et les Caraïbes. Un encart agrandit les Petites Antilles (`inset` dans `draw-continents.mjs`) : les 8 pays y sont dessinés une seconde fois, dans la même zone, et se colorent aux deux endroits. Porto Rico et les îles Vierges américaines suivent les États-Unis, Hawaï n'est pas dessiné. Il reste l'Océanie (#80).
- **2026-12-28** : lot 2 en ligne (version 0.16.0), approuvé par Arno : monde redessiné, Asie, Amérique du Nord. **Lot 3** : saut de page (#111), noms selon la liste Unicode (#112), comparaison avec l'ONU par script (#113), puis l'Océanie (#80).
  - Au chargement, le menu ne rejoue plus son ouverture, l'en-tête sait dès le départ s'il passe sur la photo (`headerOverPage` dans les routes), et les polices sont demandées dans le dossier de la langue. `e2e/page-load.spec.ts` le vérifie.
  - Les noms des pays sont comparés à la liste Unicode dans les 5 langues (`names.test.ts`). En portugais, une soixantaine de noms officiels ont laissé la place aux noms usuels. La capitale d'Israël s'affiche « Jérusalem (proclamée) ».
  - `npm run outlines:compare -w @wanderways/geo-data` compare les tracés avec la carte de l'ONU : 99,57 à 99,97 % d'accord.
  - Océanie : 14 pays et leurs capitales. La carte est coupée dans l'Atlantique, donc rien n'est séparé au 180e méridien. Chaque archipel a une zone en pointillé et un point par atoll (`gap` et `atolls` dans `continents.mjs`).
- **2026-12-28** : lot 3 en ligne (version 0.19.0). **Lot 4** : bord de la carte du monde (#120), panneau de jeu à 1 024 px (#118), saut de la page des crédits (#119), photo légère sur téléphone (#121), tests des tracés plus rapides (#122), ménage (#123). Restent, pour un lot suivant : lecteur d'écran (#124), contrôle du site publié (#125), cartes ISO (#98).
  - Carte du monde : l'océan est dessiné jusqu'au bord où la carte est coupée (`globe` dans `continents.mjs`). Arno aime aussi une carte qui continue au-delà du bord, en transparence : piste pour la page Monde sur ordinateur.
  - Sur tout le site depuis #137 : `isBelowLargeScreen()` pose la même question que `$below-large-screen` dans les styles. Ne pas comparer `innerWidth` à 1024 : avec le zoom du navigateur, cette largeur est arrondie.
  - Page des crédits : elle s'affiche d'un coup, une fois ses listes chargées. Si une liste manque, le reste s'affiche quand même.
- **2026-12-28** : lot 4 en ligne (version 0.20.1). **Lot 5** : mémoire et mesures de l'agent d'entretien (#132), photo floue en attendant la vraie (#133), affichage pendant le chargement (#134).
  - `npm run measure` attend que le site ait démarré, puis deux secondes de calme : avec un processeur ralenti, il peut rester silencieux avant de démarrer, et une mesure arrêtée trop tôt change d'une fois à l'autre.
  - Photos : une version minuscule, floue par sa taille, s'affiche sous la vraie en attendant. Sur la page Cartes, elle est écrite dans la page (`tiny-photos.ts`) : en fichier, elle arrivait après la vraie sur un réseau lent.
  - Au démarrage du site, la page ne se vide plus (#134) : les fichiers lus au build sont écrits dans la page, et le site part d'eux (`page-data.ts`). Ce n'est pas l'hydratation d'Angular, écartée car la mise en page dépend de la largeur dès le premier affichage. Chaque fichier n'est ensuite chargé qu'une fois par visite.
  - Sur la page d'un lieu, le cadre de la carte est là tout de suite, et « Chargement de la carte… » s'affiche après 200 ms. Choix visuel de l'agent, à regarder par Arno.
  - Nouvelles mesures de référence dans `mesures.json`, faites avec le Chrome d'Arno, installé en Flatpak. `npm run measure` et `npm run e2e` ne le trouvent pas seuls : ils cherchent `/opt/google/chrome/chrome`.
  - **À reprendre** : le choix d'Arno parmi les propositions de `ENTRETIEN.md`.
  - Créés avec Arno, hors du lot : #136 (carte monde et clavier sur téléphone, réflexion peu importante), #137 (seuil de 1 024 px sur tout le site), #138 (correctifs simples de sécurité). Les alertes de sécurité de GitHub et le refus des envois contenant une clé secrète sont actifs.
- **2026-12-28** : **Lot 6**, en ligne (version 0.23.0) : même seuil de 1 024 px partout (#137, version 0.22.1), correctifs de sécurité des outils (#138), lecteur d'écran et clavier (#124), contrôle du site publié et WebKit (#125), photos des tuiles de l'accueil (#147, demandé par Arno).
  - Le menu est fait de vrais liens dans un `<nav>`. Fermé, il n'est plus atteignable au clavier. `e2e/accessibility.spec.ts` passe axe sur 6 pages, sur ordinateur et sur téléphone.
  - Après chaque publication, `check-published.mjs` compare des pages entières et des fichiers avec le site construit. Il retire la mesure d'audience que Cloudflare ajoute entre deux commentaires : si Cloudflare change ces commentaires, il échouera à tort.
  - Tuiles de l'accueil : fond sombre, petite photo floue écrite dans la page (`tiny-tile-photos.ts`, une ligne par carte), reflet qui passe après 0,3 s, puis la vraie photo. L'allure du reflet est un choix de l'agent, à regarder par Arno.
  - **À reprendre** : le choix d'Arno parmi les propositions de `ENTRETIEN.md`, lots 5 et 6.
- **2026-12-28** : **Lot 7**, en ligne (version 0.24.0), propositions de l'agent d'entretien acceptées par Arno : polices de symboles (#154), sélection de la semaine (#151), tuiles lisibles (#152), tiroirs et fin de partie au clavier (#153), Playwright 1.66 (#155).
  - Sélection : la liste des cartes est coupée en quatre, chaque part donne une carte. Le Monde, qui a quatre cartes, revient souvent deux semaines de suite.
  - La CI de `main` tourne aussi chaque lundi à 0 h 05 UTC et republie le site. Premier passage le lundi 4 janvier 2027, à vérifier.
  - Tuiles : `readableLightness()` assombrit la couleur juste assez pour un texte blanc.
  - SonarCloud ne compte que les tests unitaires dans la couverture : un comportement testé seulement dans Chrome le fait échouer.
  - Polices : 30 Ko de moins sur la plupart des pages. L'affichage principal gagne 0,15 s environ sur l'Asie, le monde et les crédits, et presque rien sur l'accueil, où 0,3 s étaient espérées.
- **2026-12-28** : deux demandes d'Arno après le lot 7.
  - Page Cartes sur téléphone (#164, version 0.25.0) : deux colonnes sous le Monde, plus de défilement sur le côté.
  - Bandeau en verre qui scintillait (#162) : le verre vient en fondu, et son calque continue de 60 px sous le bandeau, caché par un masque, sinon le flou saute quand un élément clair arrive au bord. Pas vu dans Safari ni sur un vrai téléphone.
  - Un flou se mesure sur des captures entières : une capture partielle (`clip`) ne montre pas ce qui vient de l'extérieur du bandeau.
- **2026-12-29** : page Changelog (#168, version 0.26.0), demandée par Arno : par numéro de version, avec les changements techniques intéressants, sans pastille dans le menu. Elle remplace le lien « Annonces ». Textes écrits à la main dans les 5 langues ; la CI vérifie le numéro (`adr/0007-versions-automatiques.md`). Arno a accepté d'exclure `changelog.ts` de la recherche de doublons de SonarCloud.
- **2026-12-29** : **Lot 8**, accepté par Arno : Playwright 1.66 (#155), page en pleine largeur sur téléphone avant le démarrage du site (#166, version 0.26.1), sélection de la semaine sur deux colonnes (#170, version 0.27.0).
  - Les pages sont générées pour un grand écran : ce qui doit changer sur téléphone avant le démarrage se règle dans les styles, avec la classe `generated`. Le bouton du menu y est visible mais ne répond qu'une fois le site démarré.
  - Une version à la fois : attendre la release avant de fusionner la suivante, sinon le numéro du changelog est refusé.
  - Propositions de l'agent d'entretien acceptées par Arno : durée maximale des jobs de la CI (#173), nombre de cartes du README, et image du monde de l'accueil (#175, version 0.27.1). Tant que le site n'a pas démarré, la petite image reste sous la vraie : un léger halo le long des côtes, à regarder par Arno.
- **2026-12-29** : meilleur résultat par carte (#28, version 0.28.0), cadré avec Arno : règles dans `REGLES.md`. Trois détails proposés par l'agent et acceptés par Arno : une partie sans territoire trouvé ne compte pas, les temps se comparent en secondes entières, et l'ancien résultat est oublié si le nombre de territoires de la carte change.
  - Écran de fin : dans une petite fenêtre, il défile d'un seul bloc (Arno a vu que le tableau défilait dans un panneau qui défilait aussi). Pas vu sur un vrai téléphone.
  - `npm run measure` enregistre le processeur et ne compare plus les temps de deux ordinateurs (#178).
  - Tests instables : deux échecs dus au hasard sur environ 265 passages de la CI, corrigés (#179, et `loading.spec.ts` dans WebKit). Arno garde l'idée d'un dispositif pour plus tard (`ENTRETIEN.md`).
- **2026-12-29** : fin du **lot 9**.
  - Une carte qui ne se charge pas le dit et propose de réessayer (#182, version 0.29.0).
  - Union européenne et espace Schengen, pays et capitales (#99, version 0.30.0). Noms, adresses, textes, photos et drapeaux approuvés par Arno. Chypre est un territoire du tracé `europe-un`, en gris sur la carte ONU. L'Europe a 6 cartes sur 24 : une chaque semaine dans la sélection.
  - La description de Schengen ne dit pas « sans contrôle aux frontières » : plusieurs pays, dont la France, ont rétabli des contrôles.
  - CI : action SonarQube fixée à un commit, publication avec le Node du projet, traces plus légères (#183).
  - Propositions de l'agent d'entretien acceptées par Arno :
    - Paquets de WebKit gardés en cache dans la CI (#188). Le gain est surtout pour les jours où le serveur d'Ubuntu est lent : trois passages coupés en deux jours.
    - Message et nouvel essai quand les territoires d'une carte ne se chargent pas, sur la page d'un lieu et dans la partie (#189, version 0.31.0).
    - Choix de la carte en deux temps quand un lieu a plusieurs listes : la liste, puis pays ou capitales (#190, version 0.32.0).
  - **Questions ouvertes par Arno, à trancher plus tard** : les cartes des capitales de l'Union européenne et de l'espace Schengen sont-elles utiles ? Le contre-la-montre est-il le bon mode pour apprendre l'espace Schengen ? Piste de l'agent : un mode où l'on dit si un pays en fait partie.
  - **À reprendre** : les petites lignes encore ouvertes de `ENTRETIEN.md`, puis les listes ISO 3166 (#98).
- **2026-12-29** : drapeaux légers (#197, version 0.34.0), demandés par Arno. Chaque drapeau a une version WebP de 72 px de haut, faite par `npm run flags -w @wanderways/web` ; la CI vérifie avec `npm run check:flags` qu'elle suit son SVG. Le SVG ne sert plus que sur la page d'un lieu.
  - Les régions n'ont pas de drapeau : `territoryFlagUrl()` les reconnaît à leur parent, qui est un pays. Un futur pays dont les divisions n'ont pas de région serait pris pour elles, et ses drapeaux ne s'afficheraient pas.
  - Dans la ligne d'un territoire, les drapeaux des départements et des préfectures plus étroits que 5:3 n'ont plus les coins arrondis, à regarder par Arno.
  - Dans WebKit, `document.fonts.ready` attend toute la page : ne pas s'en servir dans un test qui retient des fichiers.
  - Coins arrondis retrouvés (#200, version 0.34.1) : la place réservée a la forme exacte de chaque drapeau, lue dans `unusual-flag-widths.json`, écrit par le même script.
- **2026-12-29** : cartes ISO 3166 de l'Europe, pays et capitales (#98, version 0.35.0) : 51 territoires de la norme, plus le Kosovo.
  - Décidé par Arno : liste ONU en premier et ISO en dernier ; pas de tuile sur l'accueil, photos des cartes ONU (`photosFrom`) ; l'Europe d'abord, les cinq autres continents après son avis.
  - Le Svalbard est dans un encart, à la même échelle (`remote` dans `continents.mjs`). Le même mécanisme peut servir pour les territoires lointains des autres continents.
  - « Svalbard » seul est accepté, et « Spitzbergen » en allemand (accord d'Arno), aussi sur la carte ISO du monde.
- **2026-12-29** : cartes ISO 3166 des cinq autres continents (#98, version 0.36.0), après l'accord d'Arno sur l'Europe. Tracés comparés à la carte de l'ONU : 99,57 % d'accord au moins, sans nouvel écart.
  - L'atoll Johnston était dit « seule île habitée » : il ne l'est plus depuis 2005, et le texte est corrigé.
  - « Bouvet » seul était refusé sur les cartes de capitales, y compris celle du monde : corrigé, et un test couvre toutes les capitales affichées avec une parenthèse. « South Georgia » seul est aussi accepté, comme en français.
  - Réglé depuis par #207 : un nom long tapé d'une traite est validé dès sa forme courte (« Svalbard »), et la suite (« et Jan Mayen ») reste dans le champ.
  - Une autre pull request faisait déjà ces cartes (#196), vue trop tard. Trois points en sont repris avec l'accord d'Arno (version 0.37.0) : liste ONU en premier sur la page Monde, second encart autour de Saint-Martin, « Wake » au lieu de « Atoll Johnston », qui reste accepté. Elle est fermée ; sa branche `feat/iso-continents` est gardée pour ses 12 photos. Regarder les pull requests ouvertes avant de commencer un ticket.
  - Les îles Éparses, à la souveraineté disputée, ne sont pas dessinées : choix de l'agent, à confirmer par Arno.
  - Passage de l'agent `maintenance` fait : rien d'urgent. Tickets créés avec l'accord d'Arno : fin d'un nom long (#207), commandes sans Google Chrome (#208), petits ménages (#209). #75 relu et fermé.
- **2026-12-30** : les trois tickets du dernier passage d'entretien.
  - La fin d'un nom long s'efface une fois tapée (#207, version 0.38.0). Règle dans `REGLES.md`, avec son exception en portugais : « Irão » puis « Mali » sans espace trouve Oman, comme avant.
  - Parties et mesures sans Google Chrome (#208), petits ménages (#209) : rien ne change pour les joueurs.
  - Les temps de `mesures.json` datent encore du lot 9 : à enregistrer sur un ordinateur au repos. Le poids n'a changé que sur la partie du monde (497 à 686 Ko), à cause des drapeaux légers, voulus.
  - **À reprendre** : les petites lignes encore ouvertes de `ENTRETIEN.md`, et les questions laissées à Arno (capitales de l'UE et de Schengen, mode de jeu pour Schengen, îles Éparses).
- **2026-12-30** : régularité, accueil et domaine.
  - L'écran de fin dit combien de fois chaque territoire a été trouvé dans les 10 dernières parties (#216, version 0.39.0), cadré avec Arno : règles dans `REGLES.md`, mots dans `GLOSSARY.md`.
  - L'accueil montre les quatre cartes de la semaine sans défiler sur le côté, à toutes les largeurs (#220, version 0.39.1), demande d'Arno.
  - Arno a acheté `wanderways.fr` chez OVH. Le site y est et l'indexation est ouverte (#26, version 0.40.0). Les résultats gardés dans le navigateur n'ont pas suivi.
  - Quitter une partie par la flèche garde son résultat, l'espagnol et l'allemand tutoient partout, photos nettes sur les petits portables (#223, version 0.40.1).
  - `www.wanderways.fr` et `wanderways.pages.dev` renvoient vers `wanderways.fr`, réglé dans Cloudflare et vérifié ; les aperçus `pr-N` ne sont pas touchés.
  - Sur les grandes cartes, la liste est découpée par continent ou région, pendant la partie et à la fin (#217, version 0.41.0), cadré avec Arno : règles dans `REGLES.md`, section « Secteurs ».
  - En partie, un long secteur ouvert pousse les comptes hors de l'écran : ticket #226, accepté par Arno, pas commencé.
  - Étude d'un back pour les statistiques, puis les comptes et les badges : options et chiffres dans un commentaire de #29. Piste préférée : le Raspberry Pi d'Arno, avec SQLite. **Rien n'est décidé**, Arno reprend le sujet en 2027 ; ne rien coder avant le cadrage.
  - **À reprendre** : #226, le cadrage de #29, et les questions laissées à Arno (capitales de l'UE et de Schengen, mode de jeu pour Schengen, îles Éparses).
