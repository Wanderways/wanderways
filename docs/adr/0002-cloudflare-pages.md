# Hébergement sur Cloudflare Pages

Le site est hébergé gratuitement sur Cloudflare Pages, à l'adresse visée `wanderways.pages.dev`, et déployé par GitHub Actions. Cloudflare met plutôt Workers en avant pour les nouveaux projets, mais une adresse `workers.dev` contient le nom du compte Cloudflare, déjà pris par un autre projet d'Arno sans rapport avec le jeu.

## Conséquences

- Le domaine `wanderways.fr`, acheté par Arno chez OVH le 2026-12-30, est géré par Cloudflare : Pages le demande pour un domaine sans `www`. `wanderways.pages.dev` reste l'adresse de l'hébergeur, et `pr-<numéro>.wanderways.pages.dev` celle des aperçus.
- Le Raspberry Pi ne sert pas à ce projet.
- Si Pages ferme un jour, Cloudflare publie un guide de migration vers Workers.
