# AGENTS.md : consignes pour les agents

Porte d'entrée du projet. **Tout le contexte utile vit dans ce dépôt**, jamais seulement dans une conversation ou une mémoire locale.

## Le projet

Wanderways est un jeu web gratuit et open source pour apprendre les cartes : on tape de mémoire les noms des pays ou départements, et ils se colorent sur la carte. Projet perso d'Arno, arrêté en juillet 2023, repris en décembre 2026.

## Démarrage de session

1. Lis `docs/STATUS.md` : ce qui marche, ce qui est cassé, ce qui reste à faire, les questions ouvertes.
2. Lis `docs/CONTEXT.md` pour le produit, l'architecture et l'histoire.
3. Pour toute interface, lis `docs/DESIGN.md` (maquettes Figma, quota limité).
4. Ne repose pas une question tranchée dans `docs/adr/`.

## Les trois dépôts

Clonés côte à côte dans un même dossier parent, qui n'est pas un dépôt git.

| Dépôt | Contenu |
|---|---|
| `wanderways` (ici) | Front Angular 15, cartes SVG, drapeaux, et le contexte du projet |
| `wanderways-api` | API Rust (Rocket), schéma PostgreSQL, données géographiques en YAML (`initializer/assets/`) |
| `wanderways-doc` | Doc MkDocs : règles du jeu, feuille de route V1, contrat d'API |

## Commandes

Angular 15 est prévu pour Node 18 (version de la CI).

```sh
npm ci
npm run fr      # dev en français, port 4201
npm run build   # build des 5 langues dans dist/wanderways
```

## Pièges

- Rien ne va directement sur `main` : une branche et une pull request par changement, fusionnée par Arno.
- Commits au format conventionnel (`git-conventional-commits.yaml`).
- En dev, `src/environments/environment.ts` pointe sur une IP locale de 2023.

## Méthode

- Code, commits, pull requests et README en anglais ; glossaire, ADR et docs de travail en français. Utilise les termes de `GLOSSARY.md`.
- Une feature se cadre avant de se coder, avec `/grill-with-docs` : c'est `/grill-me`, plus l'écriture du glossaire (`GLOSSARY.md`) et des décisions (`docs/adr/`). Seul Arno peut lancer ces deux commandes.
- En fin de session, mets à jour `docs/STATUS.md`.
