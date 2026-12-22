# État du projet

> À mettre à jour à chaque fin de session.

## En bref (22 décembre 2026)

Le projet s'est arrêté **au milieu de la migration du front vers l'API**. Le front compile, mais on ne peut plus jouer. L'API n'a jamais eu de quoi suivre une partie jusqu'au bout.

## Ce qui marche

- `npm ci` et le build des 5 langues, avec Node 18.
- L'affichage de la carte et du minuteur, si on ouvre directement `/fr-FR/game/time-trial?mapId=france-departments`.
- Le schéma SQL et les données : 12 cartes chargées sans erreur dans PostgreSQL 16, à part deux avertissements attendus (base et utilisateur déjà créés).

## Ce qui est cassé

### Front

| # | Problème | Origine |
|---|---|---|
| F1 | **Le jeu plante à la première lettre tapée.** Le code lit `label`, les JSON contiennent `name` par langue. | `0ef1fbc` (3 juin 2023) |
| F2 | Des `[object Object]` à la place des titres. Même cause que F1. | `0ef1fbc` |
| F3 | Aucun chemin vers le jeu : le bouton « Jouer » des tuiles n'a pas de lien. | `27fcb4a` (21 juin 2023) |
| F4 | Accueil et page Cartes vides quand l'API ne répond pas. | Dépendance à `/map/list` |
| F5 | Drapeaux introuvables : dossiers renommés, `flag_url` pas mis à jour dans les JSON. | `0852f7b` (18 juin 2023) |
| F6 | Boutons « Test 1 » et « Test 10 » visibles en jeu ; un clic sur le minuteur retire 60 s. | Outils de test oubliés |
| F7 | Build de 474 Mo : 95 Mo par langue, dont 59 Mo de photos sources (`assets/thumbnails/source`). | Assets copiés 5 fois |
| F8 | Tests unitaires : 54 réussis, 15 en échec sur 69 (au moins une partie faute de `HttpClient` fourni aux tests). La CI ne les lance pas. |

### API

| # | Problème |
|---|---|
| A1 | **L'API ne compile plus.** `Cargo.lock` est ignoré par git, donc les versions de 2023 sont perdues. Avec Rust 1.68 (Dockerfile), les dépendances récentes sont refusées ; avec un Rust récent, `rocket_session` 0.3 est incompatible avec le Rocket actuel. |
| A2 | `/map/list` avec `order_by` et `limit` donne une erreur SQL : `ORDER BY` est placé après `LIMIT`. |
| A3 | Toute erreur SQL devient une erreur 500 (`unwrap`). |

### En ligne

- `learn-your-maps.web.app` répond (v0.2.4), sans aucune carte.
- L'API Cloud Run existe encore mais répond 500 ou 503. Aucune facture en 3 ans, et pas de facturation active sur le compte : le service ne peut pas être supprimé seul depuis la console (vu par Arno le 2026-12-22).
- `wanderways.io` : domaine abandonné volontairement par Arno, par économie. Il reste cité dans le code (CORS de l'API) et la doc.

## Ce qui n'a jamais été fait (périmètre V1)

- Fin de partie : le minuteur s'arrête sans rien déclencher, l'écran de fin est vide, pas de bouton d'abandon.
- API de partie : seul `/gamemod/start` existe. Manquent `save-entry`, `give-up`, `timeout` et l'enregistrement des statistiques.
- Affichage de l'average awareness (la lecture existe côté API, rien ne l'alimente).
- Tracés : 3 cartes sur 12 ont un SVG à leur nom (départements, préfectures du Japon, pays ISO).
- Quizz, recherche de carte, vraie sélection de la semaine, FAQ, panneau d'administration.

## Branches

Aucun travail important hors de `main`. Restent `origin/WAN-45` (3 commits de style, dont les équivalents sont dans `main`) et `origin/headerRefa` (1 commit sur l'en-tête, février 2023).

## Étapes proposées

1. **Rejouer** : F1 à F6, avec des données statiques et un seul système d'identifiants.
2. **Finir une partie** : temps écoulé, abandon, écrans de fin. Maquettes prêtes, voir `DESIGN.md`.
3. **Mettre en ligne** : hébergement statique, après avoir réglé F7.
4. **Statistiques partagées** : seulement ensuite, avec le plus petit service possible.
5. Plus de cartes, puis le quizz.

## Questions ouvertes

- **Q1. Hébergement** : recommandation, tout en statique sur Cloudflare. Un Raspberry Pi n'est pas nécessaire au départ, GitHub Actions peut construire et déployer.
- **Q2. API Rust et PostgreSQL** : les garder, ou générer des JSON depuis les YAML de `wanderways-api` ?
- **Q3. Dépôts** : garder les trois, ou les fusionner ?
- **Q4. Front** : monter Angular de version, ou réécrire ?
- **Q5. Design** : le cadre Figma `nouveau` est-il bien la référence ? Que faire des pages Cartes et consultation, sans maquette récente ?
- **Q6. Adresse du site** : sous-domaine gratuit de l'hébergeur, ou nouveau domaine ?
- **Q7. Nettoyage Google Cloud** : fermer le projet entier. Vérifier avant s'il contient aussi le site Firebase `learn-your-maps`, qui serait supprimé avec.

## Journal

- **2026-12-22** : reprise. État des lieux des trois dépôts, création de ce contexte. Maquettes Figma inventoriées dans `DESIGN.md`. Aucun code modifié.
