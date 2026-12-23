# Règles du jeu en fonctions pures, sans horloge

Une partie est une valeur qui ne change jamais. Chaque action (`enterText`, `tick`, `giveUp`) reçoit la partie et l'heure, et renvoie la partie suivante. `game-core` ne lit donc ni l'horloge ni le clavier. Dans le site, `TimeTrialService` garde la partie en cours et fournit l'heure ; l'écran ne fait qu'afficher et transmettre la saisie.

Autre choix possible : un objet « partie » avec son propre minuteur, comme en 2023. Écarté, car il faut alors attendre ou simuler le temps pour tester « une réponse à la dernière seconde », et le minuteur se décale quand le navigateur ralentit un onglet caché. Ici, le temps restant se calcule toujours depuis l'heure de départ.

## Conséquences

- `geo-data` utilise la même lecture des réponses que le jeu pour refuser deux territoires qu'une même réponse désignerait par erreur.
- Le site compile avec les types du JSON exporté (`geo-data/src/contract.ts`) : un changement de format casse la construction, pas le jeu.
