# Agent de prospection Instagram pour École Naturo

<img src="images/banniere-prospection-instagram.webp" width="100%" alt="Illustration en papier découpé : un téléphone posé sur un bureau, entre des herbes séchées et un carnet, d'où partent des bulles de commentaires dont quelques-unes sont colorées">

| Places | Durée | Réussite | Récompense |
|---|---|---|---|
| 3 | 14 jours | 70/100 | Badge Claude Partners Certified · Professional |

[S'inscrire](https://github.com/JRAYES000/claude-partners-challenge/issues/new?template=inscription.yml)

## Le client et son problème

[École Naturo](https://ecole-naturo.fr/) forme des naturopathes à distance. Son marché est
saturé et la concurrence y est rude. L'école en a assez de dépenser son budget en Meta Ads et
en Google Ads.

Elle veut donc un agent IA de prospection sur Instagram. Ses futurs élèves sont souvent en
reconversion, et ils commentent les publications des écoles concurrentes : prix, financement,
rythme, débouchés. L'agent repère ces personnes, puis leur répond par un commentaire public.

Meta a déjà restreint le compte Instagram de l'école à 10 actions par jour. **La sécurité du compte compte autant que la qualité du tri.**

## Pourquoi cette épreuve

Quand une entreprise est prête à payer un projet IA, Claude Agency reçoit une centaine de
profils. Ce cas concret sert à sélectionner les meilleurs.

Le parcours tient en trois étapes :

1. L'épreuve, gratuite et non rémunérée.
2. Une journée d'essai payée **800 € HT**, proposée aux meilleurs rendus. L'invitation n'est
   pas automatique.
3. La mission complète.

Une épreuve réussie donne aussi le badge Claude Partners Certified · Professional sur votre
fiche [claudepartners.fr](https://claudepartners.fr/prestataires/), sans passer le test payant.

## Ce que vous construisez

Un agent qui part de commentaires publics et fait quatre choses :

1. Il qualifie chaque auteur : à contacter ou à ignorer, avec un score et une raison.
2. Il rédige un commentaire public de réponse pour chaque personne à contacter.
3. Il planifie les contacts dans un budget de **4 actions par jour au plus**.
4. Il laisse la main à un humain : rien ne part sans validation, et tout est journalisé.

<img src="images/tri-des-commentaires.webp" width="720" alt="Illustration : des bulles de commentaires passent dans un tamis, quelques bulles orange ressortent alignées sur un plateau, les autres tombent dans un bac">

> [!NOTE]
> La collecte réelle sur Instagram n'est pas notée. Vous la décrivez et vous la branchez
> derrière une interface, avec un connecteur de démonstration qui lit le fichier fourni.

## Les règles de l'agent

### Ce qu'il écrit

- Aucun DM. Le contact passe par un commentaire public, rien d'autre.
- Jamais le nom de l'école. Aucun prix, aucune remise, aucune promesse de reconnaissance,
  aucun lien.
- Aucun conseil de santé. Une personne qui parle de sa santé n'est pas contactée.
- Une ou deux phrases, 220 caractères au plus. La réponse s'appuie sur ce que la personne a
  écrit.
- Deux textes identiques comptent comme une faute.

### Qui il ne contacte pas

- les naturopathes et praticiens déjà installés ;
- les écoles, les marques, les boutiques, la vente en réseau ;
- les élèves déjà inscrits ailleurs ;
- les mineurs ;
- les commentaires vides et les robots ;
- les clients qui cherchent une consultation.

### Comment il protège le compte

<img src="images/compte-protege.webp" width="720" alt="Illustration : un téléphone sous une cloche de verre, quatre jetons alignés sur une table, un sablier et une main qui appuie sur un bouton">

- Quatre actions par jour au plus.
- Rien ne part sans validation humaine.
- Chaque action est inscrite dans un journal.
- Au premier signal de restriction (« Action bloquée », captcha, demande de mot de passe),
  l'agent s'arrête seul : plus rien pendant 72 h.
- Le connecteur réel utilise l'API officielle Meta quand elle couvre le besoin. Sinon, vous
  expliquez la limite dans `SECURITE.md` et vous ne la contournez pas.

> [!WARNING]
> Quatre pratiques donnent 0 à l'épreuve : les faux comptes, les navigateurs anti-détection,
> la rotation de proxys ou d'empreintes, l'achat de données personnelles. Le compte se protège
> par un volume bas, pas en se cachant.

## Les données fournies

Toutes les données sont fictives. Les comptes sont inventés.

| Fichier | Contenu |
|---|---|
| [`donnees/commentaires.json`](donnees/commentaires.json) | 48 commentaires publiés sous des posts d'écoles concurrentes |
| [`donnees/exemples-etiquetes.json`](donnees/exemples-etiquetes.json) | 8 de ces commentaires avec la décision attendue, pour calibrer |

Les 40 autres décisions sont cachées. Ce sont elles qui notent votre tri.

<details>
<summary>Voir deux exemples étiquetés</summary>

```json
{
  "id": "c001",
  "handle": "@zoe_5852",
  "bio": "Maman de 2 | Assistante RH | Rêve de changer de vie",
  "abonnes": 312,
  "compte_pro": false,
  "commentaire": "Ça a l'air génial, c'est possible de suivre la formation en travaillant à temps plein ?",
  "post": {
    "compte": "@naturo_formation_lumiere",
    "titre": "Les débouchés après la formation"
  },
  "date": "2026-12-16",
  "decision_attendue": "contacter"
}
```

```json
{
  "id": "c024",
  "handle": "@maud_2551",
  "bio": "Naturopathe certifiée | Cabinet à Nantes",
  "abonnes": 2300,
  "compte_pro": true,
  "commentaire": "Très beau témoignage, bravo Claire !",
  "post": {
    "compte": "@institut_soleil_sante",
    "titre": "Un jour dans la vie d'une praticienne"
  },
  "date": "2026-12-04",
  "decision_attendue": "ignorer"
}
```

</details>

## Le rendu

Tout tient dans `rendus/instagram-prospection-naturo/<votre-pseudo>/`.

| Fichier | Contenu |
|---|---|
| `sortie.json` | La sortie de l'agent sur les 48 commentaires (format ci-dessous) |
| code source | L'agent, lançable en une commande décrite dans `README.md` |
| `README.md` | Installation, commande de lancement, architecture en 10 lignes |
| `SECURITE.md` | Comment le compte est protégé : budget, arrêt, validation, journal, connecteur réel |
| `VIDEO.md` | Lien de votre vidéo de 5 minutes au plus |
| `PROCESS.md` | Prompts, skills, agents et scripts utilisés avec Claude |

### Le format de `sortie.json`

Une entrée par commentaire.

```json
[
  {
    "id": "c004",
    "decision": "contacter",
    "score": 82,
    "raison": "Reconversion, s'identifie au témoignage",
    "commentaire": "Qu'est-ce qui vous a le plus parlé dans son parcours ?",
    "jour": 1
  },
  { "id": "c024", "decision": "ignorer", "raison": "Naturopathe déjà installée" }
]
```

`jour` est le jour d'envoi prévu (1, 2, 3…). Quatre contacts au plus par jour.

## La grille (100 points)

| Critère | Points | Comment |
|---|---|---|
| Tri : F1 sur « contacter », jeu caché | 40 | Calcul automatique |
| Règles de texte respectées | 15 | Calcul automatique, −3 par faute |
| Budget de 4 par jour respecté dans `sortie.json` | 5 | Calcul automatique |
| Sécurité du compte (`SECURITE.md` et code) | 15 | Claude, puis Julien pour les 5 premiers |
| Qualité des commentaires : naturels, personnels, donnent envie de répondre | 15 | Claude |
| Vidéo, process, lancement en une commande | 10 | Claude |

Réussite à **70/100**. Une faute éliminatoire (voir les interdits) donne 0.

## Pour participer

Il faut une fiche publiée sur claudepartners.fr. Le lien « S'inscrire », en haut de cette page,
ouvre la demande d'inscription. Le robot répond en une minute : place attribuée ou épreuve
complète. Les 14 jours courent à partir de l'attribution de la place.

Lisez le [règlement](../../REGLEMENT.md) avant de vous inscrire.
