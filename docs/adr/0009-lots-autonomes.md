# Des lots autonomes, avec des juges

L'agent avance seul sur les tickets écrits avec Arno, fusionne lui-même, et revient vers lui avec un lot de fonctionnalités à regarder. Décidé par Arno le 2026-12-28 : il répondait « oui » à presque toutes les demandes de fusion, et ses vraies corrections portaient sur le goût et sur le sens. Les erreurs de l'agent, elles, venaient de contrôles sautés, d'où des juges et une barrière sur GitHub. L'autre choix, qu'Arno valide chaque pull request, lui demandait du temps sans arrêter ces erreurs.

## Les rôles

- **Arno** écrit les tickets avec l'agent, tranche les vraies questions et regarde les lots.
- **L'exécutant**, la session principale, code, teste et ouvre une pull request par changement.
- **Les juges** relisent sans avoir vu le travail se faire, et ne modifient rien : `judge-spec` compare au ticket et aux décisions, et relit les textes des 5 langues ; `judge-code` cherche les bugs. Si l'affichage change, `judge-spec` reçoit aussi des captures sur ordinateur et téléphone. Pas de juge pour une pull request qui ne touche que la documentation.
- **GitHub** refuse toute fusion sur `main` si un contrôle est rouge, SonarQube Cloud compris, administrateurs inclus.

## Un lot

- Trois à cinq tickets d'un même thème, ou moins si un nouveau choix visuel doit être vu avant d'être répété.
- L'agent fusionne une pull request quand les contrôles sont verts et que les deux juges l'approuvent. Elle est aussitôt en ligne. Si une publication casse le site, il revient à la version d'avant.
- Une vraie question met le ticket de côté : elle est notée dans le ticket, et l'agent passe au suivant. Il s'arrête si tout le lot est bloqué, ou si les juges refusent deux fois la même pull request.
- Avant de rendre le lot, un agent d'entretien relit le projet sans rien modifier : dette technique, lenteurs, contrôles qui manquent. Ses propositions vont dans le message de fin ; Arno choisit celles qui deviennent des tickets. Décidé par Arno le 2026-12-28, après un essai. Pour ne pas tout revérifier à chaque fois, l'agent `maintenance` part de son carnet (`docs/ENTRETIEN.md`) et de `npm run measure` ; la session principale met à jour le carnet et les chiffres (`docs/mesures.json`) à la fin du lot.
- À la fin, un seul message : les liens à ouvrir, ce qu'il faut regarder, les choix faits à la place d'Arno, les questions en attente. Puis l'agent attend son retour.

## Ce qui remonte à Arno

- Un choix visuel nouveau : l'agent en propose un, le met dans le lot et le signale.
- Une question politique ou un statut de territoire que l'ADR 0008 ne couvre pas.
- Une adresse publiée sans modèle existant.
- Tout ce qui touche aux données des joueurs ou à l'argent.
- Un désaccord avec les juges.
- Un nouveau ticket : l'agent peut le proposer, pas le mettre seul dans un lot.
