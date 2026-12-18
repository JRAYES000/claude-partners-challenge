# Règlement

## Inscription

- Ouverte à tout consultant qui a une fiche publiée sur claudepartners.fr.
- Une fiche et un compte GitHub = une place par épreuve.
- 3 places par épreuve. Les places sont attribuées dans l'ordre d'arrivée des demandes.
- Le délai court à partir de l'attribution de la place. Sans rendu valide à la date
  limite, la place est retirée et rendue disponible.
- `/abandon` en commentaire de la demande libère la place. Une nouvelle inscription reste
  possible s'il reste des places.

## Rendu

- Le rendu est un **agent IA en ligne** : une application web accessible sans connexion, sur
  des données fictives, jusqu'à la publication des notes.
- Il se dépose par le [formulaire de rendu](../../issues/new?template=rendu.yml), avant la
  date limite, avec :
  - l'adresse https de l'application ;
  - le code : lien d'un dépôt public, ou archive .zip glissée dans le champ ;
  - le lien d'une vidéo de 5 minutes au plus (Loom, YouTube non répertoriée) où vous montrez
    l'agent et expliquez vos choix.
- L'application expose le point d'entrée que décrit l'épreuve. Le robot l'appelle au dépôt ;
  le jury l'appelle ensuite avec un lot caché. Une application hors ligne au moment de la
  note reçoit 0 sur la partie automatique.
- Pendant l'épreuve, l'agent n'agit sur aucun compte réel d'École Naturo. Le branchement sur
  le vrai compte se fait pendant la journée d'essai payée.
- Le code contient les fichiers que l'épreuve demande, dont `PROCESS.md` : les prompts,
  skills, agents et scripts utilisés avec Claude.
- Aucun identifiant, mot de passe, clé d'API ni jeton dans le code ou le formulaire. Un rendu
  qui en contient est refusé.
- Les rendus sont publics : n'y mettez rien de confidentiel.

## Notation

- Chaque épreuve publie sa grille. La part calculée sur le jeu de test caché y est indiquée.
- Claude note chaque rendu. Julien Rayes valide la note des cinq premiers de chaque épreuve.
- Note minimale pour réussir : indiquée dans chaque épreuve.
- Un rendu copié sur un autre rendu, ou que son auteur ne sait pas expliquer dans la vidéo,
  reçoit 0.

## Récompenses

- Épreuve réussie : badge **Claude Partners Certified · Professional** sur la fiche, comme
  après le test Professional.
- Les meilleurs rendus peuvent être invités à une journée d'essai payée **800 € HT** sur une
  mission réelle. Cette invitation n'est pas automatique.
- La participation à l'épreuve n'est pas rémunérée.

## Droits sur les rendus

En déposant un rendu, vous cédez à titre gratuit à Claude Partners, Claude Agency et
École Naturo le droit d'utiliser, de modifier et de publier tout ou partie du rendu (code,
textes, prompts, documents), pour tout usage et sans limite de durée. Vous restez libre de
réutiliser votre propre travail.

## Données

- Les épreuves fournissent des données fictives ou publiques. N'ajoutez aucune donnée
  personnelle réelle à votre rendu.
- Toute intégration avec une plateforme (Meta, Google…) passe par ses API officielles et
  respecte ses conditions d'utilisation.
