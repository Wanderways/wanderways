# Règles du contre la montre

Règles validées par Arno. Elles remplacent `archive/games-2023.md`. Vocabulaire : `../GLOSSARY.md`.

## Temps

- Le minuteur affiche la durée complète et part à la première lettre tapée.
- Durée : exactement 6 s par territoire, sans arrondi (départements : 10 min 06 s). Une carte pourra avoir sa propre durée si les essais le justifient.
- Pas de pause. Le temps continue quand on change d'onglet.
- Quitter ou recharger la page en cours de partie : une confirmation est demandée, puis la partie est finie et ne reprend pas. Quitter pour une autre page du site vaut un abandon : le résultat est gardé, sans écran de fin (Arno, 2026-12-30). Fermer ou recharger l'onglet perd tout.

## Réponses

- Une réponse est acceptée dès sa dernière lettre, sans Entrée. Une saisie fausse n'est ni signalée ni pénalisée.
- Majuscules et accents sont ignorés, et « St » vaut « Saint ». Espaces, tirets et apostrophes peuvent manquer (« cotedor »), mais pas être ajoutés : sans cela, « Loir et Cher » validerait « Loiret » en chemin. Les fautes d'orthographe ne passent pas.
- Une nouvelle réponse vide toujours le champ : après « Loire », il faut retaper « Loiret » en entier. Garder le texte serait un indice.
- Fin d'un nom long : après « Washington », la suite « D.C. » reste dans le champ le temps d'être tapée, puis s'efface sans message. Si elle commence comme une autre réponse de la carte, trouvée ou non (« Teerã », puis « o », comme « Oslo »), elle reste dans le champ, et le nom suivant est accepté quand même. Rare exception, en portugais et sans espace entre les deux noms : si cette fin et le début du nom suivant forment une autre réponse (« Irão » puis « Mali » : « Omã »), c'est elle qui est prise. Cela ne vaut que pour le territoire tout juste trouvé : après « Loire », « t » reste, car « Loiret » est un autre territoire.
- Une réponse commune à plusieurs territoires (Kingston) les trouve tous d'un coup.
- Si un territoire a plusieurs capitales, une seule suffit ; toutes s'affichent ensuite avec leur rôle.
- Réponse déjà trouvée : si un nom plus long qui commence pareil reste à trouver (« Loire », puis « Loiret »), le jeu ne réagit pas et laisse taper. Sinon, le champ se vide et le territoire clignote, avec un message discret et neutre.

## Aide

- Un seul indice, volontaire : la liste des résultats montre une ligne « -- » par territoire manquant, à sa place dans l'ordre de la carte.
- Cliquer sur un territoire pas encore trouvé ne fait rien.
- Un territoire trouvé affiche son nom, son drapeau et sa capitale ou son chef-lieu.

## Fin de partie

- **Victoire** : tout est trouvé. **Défaite** : temps écoulé ou abandon, même écran avec une phrase différente. Une réponse complète avant 0:00 compte, pas une réponse en cours de frappe.
- Abandonner demande confirmation, et le temps continue pendant la question. Si le temps s'écoule alors, la partie se termine normalement. Le bouton est inactif avant la première lettre.
- L'écran de fin montre le nombre trouvé sur le total, le temps utilisé, et un tableau : nom, trouvé ou non, régularité, les manqués en premier.
- Trois boutons : « Recommencer », « Retour aux cartes », « Voir la carte ».
- « Voir la carte » ferme l'écran : les territoires manqués ont leur propre couleur, et cliquer dessus affiche leurs informations. On peut recommencer depuis cette vue.
- Recommencer relance tout de suite : carte vide, minuteur plein, champ prêt.

## Meilleur résultat

- Le jeu garde le meilleur résultat de chaque carte : le plus de territoires trouvés, puis le temps le plus court, en secondes entières. Une partie perdue ou abandonnée compte ; une partie sans aucun territoire trouvé, non.
- Il est gardé dans le navigateur du joueur, sans être envoyé, et vaut pour les 5 langues. La page « En savoir plus » le dit et permet de tout effacer.
- L'écran de fin annonce un nouveau record, ou rappelle le résultat à battre. La page du lieu montre celui de la carte choisie.
- Si le nombre de territoires d'une carte change, son ancien résultat est oublié : il ne se compare plus.

## Régularité

- Le jeu retient, pour chaque territoire, s'il a été trouvé dans les dix dernières parties comptées où il était demandé. C'est partagé entre toutes les cartes : le Kenya trouvé sur la carte d'Afrique compte aussi sur celle du monde. Le nom et la capitale sont suivis à part.
- Une partie est comptée si elle est gagnée, si le temps est écoulé avec au moins un territoire trouvé, ou si elle est abandonnée avec au moins un quart des territoires trouvés, arrondi au-dessus (49 sur 195). Quitter pour une autre page du site vaut un abandon ; une partie dont l'onglet est fermé ou rechargé n'est pas comptée.
- Un repère sur la barre de progression montre ce quart et s'allume quand il est atteint. Avant lui, la fenêtre d'abandon dit combien de territoires il manque. L'écran de fin dit pourquoi une partie n'a pas compté.
- Le tableau de l'écran de fin a une colonne « Vos 10 dernières parties » : « 7 / 10 », partie qui vient de finir comprise si elle compte. Avant deux parties, un tiret ; s'il n'y a que des tirets, pas de colonne.
- Ordre du tableau : les manqués d'abord ; dans chaque groupe, les moins souvent trouvés en premier, les tirets à la fin.
- La régularité reste dans le navigateur, comme le meilleur résultat, et le même bouton efface les deux.
