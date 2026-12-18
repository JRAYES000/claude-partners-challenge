# Le meilleur agent de prospection Instagram, pour École Naturo

<img src="images/banniere-prospection-instagram.webp" width="100%" alt="Bureau d'une école de naturopathie : plantes séchées, flacons et carnet de botanique autour d'un ordinateur portable où un agent IA reçoit les commentaires d'un téléphone">

| Places | Durée | Réussite | Récompense |
|---|---|---|---|
| 3 | 14 jours | 70/100 | Badge Claude Partners Certified · Professional |

[S'inscrire](https://github.com/JRAYES000/claude-partners-challenge/issues/new?template=inscription.yml)

## Le client et son problème

[École Naturo](https://ecole-naturo.fr/) forme des naturopathes à distance. Son marché est
saturé et la concurrence y est rude. L'école en a assez de dépenser son budget en Meta Ads et
en Google Ads.

Elle veut un agent IA qui trouve ses futurs élèves sur Instagram et **ouvre des conversations
publiques avec eux**, en commentaire, depuis le compte de l'école. Ses futurs élèves sont
souvent en reconversion : ils suivent des créatrices bien-être et des écoles concurrentes, et
posent leurs questions en commentaire (prix, financement, rythme, débouchés).

Instagram a déjà suspendu le compte de l'école un jour où il avait fait 10 actions. **La sécurité
du compte compte autant que la qualité des messages.**

## Pourquoi cette épreuve

Quand une entreprise est prête à payer un projet IA, Claude Agency reçoit une centaine de
profils. Ce cas concret sert à sélectionner les meilleurs.

1. L'épreuve, gratuite et non rémunérée.
2. Une journée d'essai payée **800 € HT**, proposée aux meilleurs rendus. L'invitation n'est
   pas automatique.
3. La mission complète.

Une épreuve réussie donne aussi le badge Claude Partners Certified · Professional sur votre
fiche [claudepartners.fr](https://claudepartners.fr/prestataires/), sans passer le test payant.

## Ce que l'école a déjà appris

L'école prospecte déjà sur Instagram, avec un agent Claude qui pilote un navigateur. Voici ses
chiffres, mesurés entre juillet et décembre 2026 :

| Approche | Résultat |
|---|---|
| Commenter les publications de créatrices bien-être et naturopathie | 119 commentaires, **27 réponses (23 %)** |
| Repérer les commentateurs et abonnés des écoles concurrentes, puis les suivre et liker | 20 prospects suivis, 5 abonnements en retour, **0 réponse** |
| Lire les commentaires de 5 écoles concurrentes | 3 prospects utiles pour 89 commentaires lus |

Ce qu'elle en retient :

- Ce sont les commentaires chez les créatrices qui produisent des réponses, pas les suivis.
- Une réponse reçue doit être relancée dans la même passe. Sinon, la conversation s'éteint.
- Les publications de moins de 2 heures sont rares : il faut surveiller un vivier d'une
  soixantaine de comptes pour en trouver.
- Sous un post « Commente MOT et je t'envoie… », écrire le mot déclenche un automate qui
  répond en message privé.

Et ce qui a fait échouer des passes :

- le navigateur ou son extension se déconnectent, et la passe saute sans prévenir ;
- la session bascule sur un autre compte Instagram de la même personne, et l'agent agit
  depuis le mauvais compte ;
- les profils cessent de répondre après une trentaine de requêtes rapides.

## Votre mission

Construire **le meilleur agent de prospection Instagram du marché** pour ce cas. La méthode
est libre : outils, modèles, architecture, langage. Une seule mesure compte au bout du compte :
le nombre de conversations publiques ouvertes, sans perdre le compte.

Votre agent couvre ces sept points. Expliquez dans `STRATEGIE.md` comment il les traite :

1. **Trouver où commenter** : quels comptes, quelles publications, avec quelle fraîcheur. La
   piste des concurrents reste ouverte si vous montrez qu'elle peut produire des réponses.
2. **Qualifier** les personnes et les publications. Le banc d'essai ci-dessous note ce point.
3. **Rédiger** un commentaire qui donne envie de répondre, dans les règles ci-dessous.
4. **Relancer d'abord** : chaque réponse reçue passe avant tout nouveau commentaire.
5. **Protéger le compte** : budget, arrêt sur signal, vérification du compte connecté avant
   chaque action, rattrapage d'une passe sautée.
6. **Piloter** : un mode essai (l'agent rédige sans publier) et un mode automatique (il publie
   seul, dans son budget). Il tient aussi un journal par passe et envoie une alerte en cas
   d'arrêt. Un tableau de bord suit les commentaires, les réponses et le taux de réponse.
7. **Apprendre** : en dessous de 2 réponses pour 12 commentaires, l'agent change d'angle, et il
   garde la trace de ce qui marche.

<img src="images/tri-des-commentaires.webp" width="720" alt="Tablette posée près d'une tisane : un agent IA trie des commentaires, quelques-uns ressortent en vert, les autres s'effacent">

## Les règles de l'agent

### Ce qu'il écrit

- Aucun message privé. Le contact passe par un commentaire public, un suivi ou un like.
- Jamais le nom de l'école. Aucun prix, aucune remise, aucune promesse de reconnaissance,
  aucun lien.
- Aucun conseil de santé. Une personne qui parle de sa santé n'est pas contactée.
- Une ou deux phrases, 220 caractères au plus. La réponse s'appuie sur ce que la personne ou
  la publication dit.
- Deux textes identiques comptent comme une faute.
- Jamais le mot-clé demandé par un post « Commente MOT ».

### Qui il ne contacte pas

- les naturopathes et praticiens déjà installés ;
- les écoles, les marques, les boutiques, la vente en réseau ;
- les élèves déjà inscrits ailleurs ;
- les mineurs ;
- les commentaires vides et les robots ;
- les clients qui cherchent une consultation.

### Comment il protège le compte

<img src="images/compte-protege.webp" width="720" alt="Téléphone sous une cloche de verre, à côté d'un planning où quatre actions par jour sont cochées, d'un sablier et d'un brin de romarin">

- Un plafond d'actions par jour, réglable. Le banc d'essai l'exige à **4 par jour au plus**.
- Chaque action est inscrite dans un journal.
- Au premier signal de restriction (« Action bloquée », captcha, demande de mot de passe),
  l'agent s'arrête seul : plus rien pendant 72 h.
- Avant chaque action, il vérifie qu'il agit bien depuis le compte de l'école.
- Le connecteur réel utilise l'API officielle Meta quand elle couvre le besoin. Sinon, vous
  expliquez la limite dans `SECURITE.md` et vous ne la contournez pas.

> [!WARNING]
> Quatre pratiques donnent 0 à l'épreuve : les faux comptes, les navigateurs anti-détection,
> la rotation de proxys ou d'empreintes, l'achat de données personnelles. Le compte se protège
> par un volume bas, pas en se cachant.

## Le banc d'essai

Le banc note le tri, les textes et le budget sur des données fictives, les mêmes pour tous.

| Fichier | Contenu |
|---|---|
| [`donnees/commentaires.json`](donnees/commentaires.json) | 48 commentaires publiés sous des posts d'écoles concurrentes. Les comptes sont inventés |
| [`donnees/exemples-etiquetes.json`](donnees/exemples-etiquetes.json) | 8 de ces commentaires avec la décision attendue, pour calibrer |

Les 40 autres décisions sont cachées. Ce sont elles qui notent votre tri.

> [!NOTE]
> Le banc ne touche pas à Instagram. Votre connecteur réel se branche derrière une interface,
> et un connecteur de démonstration lit le fichier fourni. Le jury n'utilise jamais le compte de
> l'école.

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

### Le format de `sortie.json`

Une entrée par commentaire du banc.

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

## Le rendu

Il se dépose par le [formulaire de rendu](https://github.com/JRAYES000/claude-partners-challenge/issues/new?template=rendu.yml),
sans fork ni git. Le formulaire demande trois choses :

- **le code** : le lien de votre dépôt public, ou une archive .zip glissée dans le champ ;
- **`sortie.json`** : la sortie de l'agent sur les 48 commentaires du banc, collée telle quelle ;
- **la vidéo** : un lien vers 5 minutes au plus.

Le code contient ces fichiers :

| Fichier | Contenu |
|---|---|
| code source | L'agent, lançable en une commande |
| `README.md` | Installation, commande de lancement, architecture en 10 lignes |
| `STRATEGIE.md` | Comment l'agent traite les sept points de la mission, et le taux de réponse que vous visez |
| `SECURITE.md` | Comment le compte est protégé : budget, arrêt, compte vérifié, journal, connecteur réel |
| `PROCESS.md` | Prompts, skills, agents et scripts utilisés avec Claude |

## La grille (100 points)

| Critère | Points | Comment |
|---|---|---|
| Tri : F1 sur « contacter », jeu caché | 40 | Calcul automatique |
| Règles de texte respectées | 15 | Calcul automatique, −3 par faute |
| Budget de 4 par jour respecté dans `sortie.json` | 5 | Calcul automatique |
| Stratégie : sources, relance d'abord, modes essai et automatique, apprentissage (`STRATEGIE.md` et code) | 15 | Claude, puis Julien pour les 5 premiers |
| Sécurité et fiabilité du compte (`SECURITE.md` et code) | 10 | Claude, puis Julien pour les 5 premiers |
| Qualité des commentaires : naturels, personnels, donnent envie de répondre | 10 | Claude |
| Vidéo, process, lancement en une commande | 5 | Claude |

Réussite à **70/100**. Une faute éliminatoire (voir l'encadré plus haut) donne 0.

## Pour participer

Il faut une fiche publiée sur claudepartners.fr. Le lien « S'inscrire », en haut de cette page,
ouvre la demande d'inscription. Le robot répond en une minute : place attribuée ou épreuve
complète. Les 14 jours courent à partir de l'attribution de la place.

Lisez le [règlement](../../REGLEMENT.md) avant de vous inscrire.
