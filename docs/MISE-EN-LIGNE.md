# Mise en ligne

La CI publie le site sur Cloudflare Pages (`adr/0002-cloudflare-pages.md`) une fois les tests passés : `main` sur `wanderways.fr`, chaque pull request sur `pr-<numéro>.wanderways.pages.dev`. Sans la variable `CLOUDFLARE_ACCOUNT_ID`, cette étape est sautée.

Juste après, `apps/web/scripts/check-published.mjs` demande quelques pages et fichiers à l'adresse publiée, et les compare au site construit. Il réessaie pendant une minute environ, un peu plus si le site ne répond pas, le temps que Cloudflare les donne partout. S'il échoue sur `main`, la CI est rouge et la version n'est pas créée, mais le site est déjà en ligne : revenir au déploiement d'avant dans Cloudflare, *Workers & Pages > wanderways > Deployments > Rollback*.

Chaque lundi, peu après minuit UTC, la CI de `main` tourne d'elle-même et republie le site : l'accueil est écrit avec les cartes de la semaine. GitHub suspend ces passages après 60 jours sans activité dans le dépôt, et prévient par e-mail ; ils se réactivent dans l'onglet *Actions*. Sans eux, l'accueil montre les cartes de la dernière publication, puis celles de la semaine quand le site démarre.

## À faire une seule fois

1. Se connecter à Cloudflare : `npx wrangler@4 login` (Node 22 ou plus).
2. Créer le projet : `npx wrangler@4 pages project create wanderways --production-branch=main`. L'adresse obtenue s'affiche ; si ce n'est pas `wanderways.pages.dev`, la corriger dans `.github/workflows/ci.yml`.
3. Créer un jeton dans Cloudflare, *My Profile > API Tokens > Create Token > Custom token*, avec la seule permission **Account, Cloudflare Pages, Edit**, limitée à ce compte. [Ce lien préremplit le formulaire](https://dash.cloudflare.com/profile/api-tokens?permissionGroupKeys=%5B%7B%22key%22%3A%22page%22%2C%22type%22%3A%22edit%22%7D%5D&accountId=%2A&zoneId=all&name=wanderways-github).
4. Donner les deux valeurs à GitHub, depuis le dépôt :
   - `gh secret set CLOUDFLARE_API_TOKEN` (la commande demande le jeton, qui ne s'affiche pas)
   - `gh variable set CLOUDFLARE_ACCOUNT_ID` (l'identifiant s'affiche avec `npx wrangler@4 whoami`)

## Le domaine

`wanderways.fr` est acheté chez OVH et géré par Cloudflare (offre gratuite), réglé à la main :

1. Cloudflare, *Add a domain* : `wanderways.fr`, puis les deux serveurs de noms donnés sont mis chez OVH à la place des siens. DNSSEC reste désactivé chez OVH pendant ce changement.
2. *Workers & Pages > wanderways > Custom domains* : `wanderways.fr` seulement.
3. *Bulk Redirects* : `www.wanderways.fr` et `wanderways.pages.dev` vers `https://wanderways.fr`, en 301, avec *Preserve query string*, *Subpath matching* et *Preserve path suffix*. Pas *Include subdomains* pour `pages.dev` : les aperçus des pull requests seraient redirigés aussi. `www` a besoin d'un enregistrement DNS `A` vers `192.0.2.1`, *Proxied*.

Les résultats gardés dans le navigateur sont liés à l'adresse : en changer les fait perdre aux joueurs.

## Comment le site répond

`apps/web/scripts/prepare-hosting.mjs` complète le site construit : les images et les données sont publiées une seule fois pour toutes les langues, la racine envoie vers la langue du navigateur, chaque adresse a sa page, et les moteurs de recherche sont tenus à l'écart des adresses en `pages.dev`. Les adresses viennent de deux endroits, à ne plus changer une fois publiés : `apps/web/src/app/shared/addresses/addresses.json` pour les rubriques, et le `slug` de chaque carte dans `packages/geo-data/data/maps`.

L'adresse du site lui-même est écrite dans `apps/web/src/app/shared/addresses/site.json`, `.github/workflows/ci.yml` et le README.
