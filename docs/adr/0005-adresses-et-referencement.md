# Adresses stables d'abord, prérendu ensuite

Le site a une page par carte et par langue, comme `/fr/cartes/departements-francais`. Ces adresses sont fixées dès la première version, car les changer ensuite fait perdre du référencement. Les pages sont générées en HTML à la construction (prérendu) seulement après la mise à jour d'Angular, dont les versions récentes l'intègrent ; le site reste statique.

## Conséquences

- Jusqu'à l'achat d'un domaine, prévu juste avant le travail de référencement, le site demande aux moteurs de ne pas l'indexer. Sans domaine à ce moment-là, l'indexation est ouverte sur `pages.dev`.
