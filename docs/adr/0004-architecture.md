# Architecture : règles du jeu et données séparées d'Angular

Le monorepo contient trois briques, reliées par les workspaces npm :

- `apps/web` : l'application Angular (écrans, composants, navigation) ;
- `packages/game-core` : les règles du jeu, en TypeScript pur, sans Angular, navigateur ni fichiers ;
- `packages/geo-data` : les cartes et territoires en YAML, leur validation et leur conversion en JSON.

Les dépendances vont dans un seul sens : `apps/web` utilise les paquets, jamais l'inverse. En 2023, les règles étaient mêlées à l'écran `time-trial` et un changement du format des données a cassé le jeu sans qu'aucun test ne le voie. Avec cette séparation, les règles se testent sans navigateur et des données fausses bloquent la construction.

## Conséquences

- Pas d'outil de monorepo, de store global ni de couche ajoutée d'avance : chaque pattern répond à un problème présent, expliqué dans une ADR.
- `geo-data` peut utiliser `game-core`, qui n'utilise rien.
- La CI vérifie ces règles avec dependency-cruiser (`.dependency-cruiser.cjs`). Elle refuse aussi les cycles, une page qui dépend d'une autre, et du code partagé qui dépend d'une page.
