# Wanderways

Jeu pour apprendre les cartes en retrouvant de mémoire les lieux qui les composent.

## Language

**Territoire** (`territory`):
Un lieu que le joueur doit trouver, comme la Creuse ou le Japon.
_Avoid_: area, data, geo_data, land, zone

**Carte** (`map`):
Un ensemble de territoires à trouver, avec le type de réponse attendu, comme « Départements français » ou « Chefs-lieux des départements ».
_Avoid_: niveau, sous-carte

**Liste** (`list`):
Les territoires d'une carte, partagés avec celle de leurs capitales, comme « Union européenne ». Un groupe qui en a plusieurs fait choisir la liste, puis pays ou capitales.
_Avoid_: ensemble, catégorie

**Groupe de cartes** (`map group`):
Les cartes qui portent sur un même lieu, comme « France ».
_Avoid_: carte (pour parler du lieu entier), page

**Continent** (`continent`):
Une région du monde au sens du classement M49 de l'ONU : Afrique, Amérique du Nord, Amérique du Sud, Asie, Europe ou Océanie. Un pays n'a qu'un continent : la Russie est en Europe, Chypre en Asie.
_Avoid_: région (réservé aux régions d'un pays)

**Secteur** (`sector`):
Un continent ou une région qui découpe les territoires d'une grande carte, comme « Afrique » sur celle du monde ou « Bretagne » sur celle des départements. « Outre-mer » en est un aussi.
_Avoid_: partie (un essai du joueur), zone, groupe (réservé aux groupes de cartes)

**Réponse** (`answer`):
Le nom attendu pour un territoire sur une carte donnée. Pour le territoire Creuse, c'est « Creuse » sur la carte des départements et « Guéret » sur celle des chefs-lieux.
_Avoid_: label, data, territoire (pour parler d'une capitale)

**Contre la montre** (`time trial`):
Mode de jeu où le joueur tape les réponses d'une carte avant la fin du temps.
_Avoid_: against the clock

**Partie** (`game`):
Un essai d'un joueur sur une carte dans un mode de jeu, du départ à la victoire, au temps écoulé ou à l'abandon.
_Avoid_: session

**Partie comptée** (`counted game`):
Une partie qui renseigne sur ce que le joueur connaît : gagnée, finie au temps écoulé, ou abandonnée avec au moins un quart des territoires trouvés.
_Avoid_: partie valide, partie sérieuse

**Territoire manqué** (`missed territory`):
Un territoire que le joueur n'a pas trouvé quand la partie se termine.
_Avoid_: erreur, échec

**Abandon** (`give-up`):
Fin de partie choisie par le joueur avant la fin du temps. C'est une défaite.
_Avoid_: pause, quitter

**Meilleur résultat** (`best result`):
Le plus de territoires trouvés sur une carte, puis le temps le plus court. Gardé dans le navigateur du joueur.
_Avoid_: score, high score

**Régularité** (`consistency`):
Le nombre de fois où le joueur a trouvé un territoire, sur ses dix dernières parties comptées où il était demandé. Le nom et la capitale ont chacun la leur. Gardée dans le navigateur du joueur.
_Avoid_: taux de connaissance (qui porte sur tous les joueurs), maîtrise, statistiques

**Taux de connaissance** (`average awareness`):
Part des parties d'une carte où un territoire donné a été trouvé.
_Avoid_: popularité, score
