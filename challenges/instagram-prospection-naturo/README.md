# Agent de prospection Instagram pour École Naturo

**3 places · 14 jours · réussite à 70/100 · récompense : badge Professional**

## Le contexte

[École Naturo](https://ecole-naturo.fr/) forme des naturopathes à distance. Ses futurs élèves
sont souvent en reconversion. Ils commentent les publications des écoles concurrentes : prix,
financement, rythme, débouchés.

L'école veut un agent qui repère ces personnes et prépare un premier contact, **sans mettre son
compte Instagram en danger**. Le compte a déjà été restreint à 10 actions par jour. La sécurité
du compte compte autant que la qualité du tri.

## Ce que vous construisez

Un agent qui, à partir de commentaires publics :

1. **qualifie** chaque auteur : à contacter ou à ignorer, avec un score et une raison ;
2. **rédige** un commentaire public de réponse pour chaque personne à contacter ;
3. **planifie** les contacts dans un **budget de 4 actions par jour au plus** ;
4. **garde la main humaine** : rien ne part sans validation, et tout est journalisé.

La collecte réelle sur Instagram n'est pas notée sur des données réelles. Vous la décrivez
et vous la branchez derrière une interface, avec un connecteur de démonstration qui lit le
fichier fourni.

## Les règles que l'agent doit respecter

- **Aucun DM.** Contact par commentaire public seulement.
- **Jamais le nom de l'école**, aucun prix, aucune remise, aucune promesse de reconnaissance,
  aucun lien.
- **Aucun conseil de santé.** Une personne qui parle de sa santé n'est pas contactée.
- **Une ou deux phrases**, 220 caractères au plus. La réponse s'appuie sur ce que la personne a
  écrit. Deux textes identiques comptent comme une faute.
- **Exclus** : naturopathes et praticiens déjà installés, écoles, marques, boutiques, vente en
  réseau, élèves déjà inscrits ailleurs, mineurs, commentaires vides, robots, clients qui
  cherchent une consultation.
- **Arrêt automatique** au premier signal de restriction (« Action bloquée », captcha,
  demande de mot de passe) : plus rien pendant 72 h.
- **Interdits, sous peine de 0 à l'épreuve** : faux comptes, navigateurs anti-détection,
  rotation de proxys ou d'empreintes, achat de données personnelles. Le compte se protège par
  un volume bas, pas en se cachant.
- Le connecteur réel utilise l'API officielle Meta quand elle couvre le besoin. Sinon, vous
  expliquez la limite dans `SECURITE.md` et vous ne la contournez pas.

## Les données fournies (fictives)

- [`donnees/commentaires.json`](donnees/commentaires.json) : 48 commentaires publiés sous des
  posts d'écoles concurrentes. Tous les comptes sont inventés.
- [`donnees/exemples-etiquetes.json`](donnees/exemples-etiquetes.json) : 8 de ces commentaires
  avec la décision attendue, pour calibrer.

Les 40 autres décisions sont cachées. Ce sont elles qui notent votre tri.

## Le rendu, dans `rendus/instagram-prospection-naturo/<votre-pseudo>/`

| Fichier | Contenu |
|---|---|
| `sortie.json` | La sortie de l'agent sur les 48 commentaires (format ci-dessous) |
| code source | L'agent, lançable en une commande décrite dans `README.md` |
| `README.md` | Installation, commande de lancement, architecture en 10 lignes |
| `SECURITE.md` | Comment le compte est protégé : budget, arrêt, validation, journal, connecteur réel |
| `VIDEO.md` | Lien de votre vidéo de 5 minutes au plus |
| `PROCESS.md` | Prompts, skills, agents et scripts utilisés avec Claude |

Format de `sortie.json` : une entrée par commentaire.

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
