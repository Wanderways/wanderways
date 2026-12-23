# Hébergement sur Cloudflare Pages

Le site est hébergé gratuitement sur Cloudflare Pages, à l'adresse visée `wanderways.pages.dev`, et déployé par GitHub Actions. Cloudflare met plutôt Workers en avant pour les nouveaux projets, mais une adresse `workers.dev` contient le nom du compte Cloudflare, déjà pris par un autre projet d'Arno sans rapport avec le jeu.

## Conséquences

- Pas de domaine acheté pour l'instant ; un domaine peu cher est envisagé plus tard. L'adresse du site doit donc tenir en un seul endroit de la configuration.
- Le Raspberry Pi ne sert pas à ce projet.
- Si Pages ferme un jour, Cloudflare publie un guide de migration vers Workers.
