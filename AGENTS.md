# AGENTS.md : consignes pour les agents

Porte d'entrée du projet. **Tout le contexte utile vit dans ce dépôt**, jamais seulement dans une conversation ou une mémoire locale.

## Le projet

Wanderways est un jeu web gratuit et open source pour apprendre les cartes : on tape de mémoire les noms des pays ou départements, et ils se colorent sur la carte. Projet perso d'Arno, arrêté en juillet 2023, repris en décembre 2026.

## Démarrage de session

1. Lis `docs/STATUS.md` : ce qui marche, ce qui est cassé, ce qui reste à faire, les questions ouvertes.
2. Lis `docs/CONTEXT.md` pour le produit, l'architecture et l'histoire.
3. Pour le jeu, lis `docs/REGLES.md`.
4. Pour toute interface, lis `docs/DESIGN.md` (maquettes Figma).
5. Ne repose pas une question tranchée dans `docs/adr/`.

## Organisation

| Dossier | Contenu |
|---|---|
| `apps/web` | Site Angular 22 |
| `packages/game-core` | Règles du jeu en TypeScript pur (`docs/adr/0006-regles-en-fonctions-pures.md`) |
| `packages/geo-data` | Cartes et territoires : YAML, validation, export JSON, tracés. Lire son `README.md` |
| `docs/archive` | Règles, feuille de route et statistiques de 2023, copiées de `wanderways-doc` |

Le site dépend des paquets, jamais l'inverse (`docs/adr/0004-architecture.md`). Les dépôts `wanderways-api` et `wanderways-doc` sont archivés : ils ne servent plus que d'historique.

## Commandes

Node 24 (`.nvmrc`), depuis la racine.

```sh
npm ci
npm start           # site en français, port 4201
npm test            # tous les paquets ; ceux du site tournent dans le Chrome de `CHROME_BIN`, sinon dans le Chromium de Playwright
npm run lint        # code (ESLint) et sens des dépendances (dependency-cruiser)
npm run validate    # contrôle des données géographiques
npm run check:changelog # numéro de version écrit dans la page Changelog, à lancer après le commit
npm run check:flags # version légère de chaque drapeau, à refaire par `npm run flags -w @wanderways/web` quand un drapeau change
npm run build       # données, puis les 5 langues dans apps/web/dist/wanderways
npm run e2e         # parties complètes dans Chrome (sinon dans le Chromium de Playwright, sauf dans la CI), sur le site construit
npm run e2e:webkit  # quelques-unes de ces parties dans le moteur de Safari ; tourne surtout dans la CI
npm run measure     # poids et vitesse du site construit sur un téléphone lent simulé, comparés au dernier lot ; même navigateur que `npm run e2e`
```

## Pièges

- Le site lit l'export de `geo-data` : relance `npm run build:data` après avoir modifié un YAML (`npm start` et `npm run build` le font).
- Rien ne va directement sur `main` : une branche et une pull request par changement. GitHub refuse une fusion si un contrôle est rouge.
- Commits au format conventionnel (`git-conventional-commits.yaml`).
- Un changement qu'un joueur remarque, ou intéressant techniquement, a sa ligne dans la page Changelog, dans la même pull request : `apps/web/src/app/core/changelog/changelog.ts` et les 5 fichiers de `src/locale`. Si le contrôle du numéro échoue parce qu'une autre version est sortie entre-temps, corrige le numéro.
- Chaque fusion sur `main` publie le site et, s'il y a un `feat`, un `fix` ou un `perf`, crée une version, son tag et sa release GitHub (`docs/adr/0007-versions-automatiques.md`). Pas de `!` ni de `BREAKING CHANGE` avant la 1.0.0.

## Méthode

- Code, commits, pull requests et README en anglais ; glossaire, ADR et docs de travail en français. Utilise les termes de `GLOSSARY.md`. Le site vouvoie en français et en portugais, et tutoie en espagnol et en allemand.
- Une feature se cadre avant de se coder, avec `/grill-with-docs` : c'est `/grill-me`, plus l'écriture du glossaire (`GLOSSARY.md`) et des décisions (`docs/adr/`). Seul Arno peut lancer ces deux commandes.
- Le travail se fait par lots autonomes (`docs/adr/0009-lots-autonomes.md`) : l'agent fusionne lui-même un ticket cadré avec Arno, une fois les contrôles verts et les juges `judge-spec` et `judge-code` (`.claude/agents/`) d'accord. Il revient vers Arno à la fin du lot, après le passage de l'agent `maintenance` (carnet : `docs/ENTRETIEN.md`), ou pour une vraie question.
- Le travail restant est dans les issues GitHub, rangées par milestone. Une pull request ferme son issue avec `Closes #n`.
- En fin de session, mets à jour `docs/STATUS.md`.
