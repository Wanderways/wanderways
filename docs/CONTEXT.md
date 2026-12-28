# Contexte

## Pourquoi

En 2020, Arno a appris les pays du monde sur un petit site, disparu depuis : une carte, un champ de saisie, environ 16 minutes, et à la fin les pays manqués en rouge avec leur taux de connaissance moyen. Wanderways veut refaire et étendre cette expérience.

Principes : gratuit, open source, transparent sur les données collectées.

## Objectif de la reprise (décembre 2026)

Remettre le jeu en ligne **au moindre coût**. Deux pistes données par Arno :

1. un cloud (AWS, GCP ou Azure) ;
2. un site statique sur Cloudflare, avec un Raspberry Pi qui sert à fabriquer et déployer, pas à répondre à des requêtes d'API.

## Le jeu

**Contre la montre** est le jeu principal. Dans le code, il s'appelle `time-trial` côté front et `AGAINST_CLOCK` côté API.

- Durée : 6 secondes par territoire (101 départements = 10 min 6), voir `REGLES.md`. C'était 10 secondes en 2023.
- La réponse est validée à chaque frappe, sans touche Entrée. Accents et ponctuation sont normalisés.
- Cas « Loire / Loiret » : si un nom déjà trouvé est le début d'un autre pas encore trouvé, pas d'erreur.
- Fin de partie : tout trouvé, temps écoulé ou abandon.
- **Average awareness** : part des joueurs qui trouvent chaque territoire, affichée en fin de partie. C'est la seule fonction de la V1 qui demande une écriture partagée entre joueurs.

Règles complètes de 2023 : `archive/games-2023.md`. Périmètre V1 de 2023 : `archive/roadmap-2023.md`.

## Architecture de 2023

```
Front Angular (Firebase Hosting) --> API Rust Rocket (Cloud Run) --> PostgreSQL
```

- **Migration inachevée** : la liste des cartes vient de l'API, mais les données de jeu et les tracés viennent encore de JSON dans `apps/web/src/assets/maps/`.
- **Deux systèmes d'identifiants** : `FRANCE_DEPARTMENTS` dans l'API, les vignettes et les drapeaux ; `france-departments` dans les JSON du front.
- **Langues** : fr, en, es, de, pt. Un build par langue, et des noms traduits dans les données.
- La lecture seule (cartes, noms, tags) n'a pas besoin de serveur : les données changent très rarement et peuvent être générées en JSON.

## Histoire

| Période | Étape |
|---|---|
| Oct. 2021 | Création sous le nom « Learn your maps », en Angular |
| 2022 | Jeu contre la montre : carte, zoom, minuteur, traductions |
| Fév. 2023 | Angular 14 puis 15, composant de fin de partie (vide) |
| Mars à mai 2023 | Doc MkDocs, API Rust, schéma SQL, données en YAML, essai de Cloud Run |
| Juin 2023 | CI/CD, versions automatiques, branchement du front sur l'API, nouvelles tuiles |
| 23 juil. 2023 | Derniers commits : filtres de `/map/list`, v0.2.5 |

Équipe en 2023 : Arno Bidet et Arthur Manneville (développement), Chloé Bidet (design), Corentin Gouil (conseil technique).

## Design

- Écrans Figma, état dans le code et décisions de design : [`DESIGN.md`](DESIGN.md).
- Ne pas suivre `against-clock-latest-mockup.png` dans `wanderways-doc` : c'est une version antérieure.
- Le suivi se faisait sur Jira (tickets `WAN-xx` dans les commits et les branches).
