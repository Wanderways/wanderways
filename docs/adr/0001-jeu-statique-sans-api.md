# Jeu statique, sans API ni base de données

Le jeu est servi sous forme de fichiers statiques. L'API Rust (`wanderways-api`) et PostgreSQL sortent de l'architecture : les données changent très rarement, l'API ne compile plus, et le projet s'était arrêté en 2023 au milieu de ce branchement, avant que le jeu soit terminé. Les YAML de `wanderways-api` deviennent la source unique des données, convertis en JSON à la construction du site ; ils sont plus à jour que les JSON du front.

## Conséquences

- Le taux de connaissance, seule fonction qui demande une écriture partagée, attend une deuxième version et un petit service à choisir à ce moment-là.
- Décision d'Arno « pour le moment » (2026-12-23) : le code Rust reste consultable.
