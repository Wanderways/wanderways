# Versions automatiques avec semantic-release

À chaque fusion sur `main`, la CI calcule la version suivante d'après les commits conventionnels, publie le site sous ce numéro, puis crée le tag et la release GitHub avec ses notes. `fix` et `perf` montent le dernier chiffre, `feat` celui du milieu, un changement incompatible le premier. Les autres types ne créent pas de version.

Autre choix possible : release-please, qui garde ouverte une pull request de version à fusionner à la main. Écarté, car chaque fusion publie déjà le site : le numéro doit suivre sans une seconde action.

## Conséquences

- La version vit dans les tags git. Aucun commit de version ni de changelog sur `main`, et les `package.json` restent à `0.0.0`.
- La page « Changelog » du site (#168) est écrite à la main dans les 5 langues, dans la pull request du changement : elle raconte ce qu'un joueur remarque et ce qui est intéressant techniquement, sans les petites versions. Les notes complètes restent sur GitHub. Écarté : générer la page depuis les commits, en anglais et trop détaillés. Le numéro y est écrit avant d'être calculé : `npm run check:changelog`, lancé par la CI, vérifie que c'est bien le prochain. Si une autre pull request est fusionnée avant, mettre la branche à jour avec `main` : relancer la CI ne suffit pas, et sinon le contrôle n'échoue que sur `main`, et bloque la publication.
- Une seule version, celle du site. `game-core` et `geo-data` ne sont pas publiés séparément.
- La version 1.0.0 attend l'ouverture aux moteurs de recherche (#26). D'ici là, ne pas écrire `!` ni `BREAKING CHANGE` dans un commit : semantic-release passerait aussitôt à 1.0.0.
- Le site construit sur une machine ou pour une pull request affiche `dev`.
