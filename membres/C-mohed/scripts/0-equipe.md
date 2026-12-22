# Vidéo 0 · L'équipe et le cours

| | |
|---|---|
| **Section** | Présentation |
| **Intervenants** | Ilia Choumitzky, Iles Asma, Mohed Abbas, Wilson San (face caméra) ; montage : Mohed Abbas |
| **Durée visée** | 3:40, dont 3:20 face caméra (environ 100 mots par intervenant, 40 à 50 s chacun) |
| **Type** | Face caméra, ouverture et carton de fin repris de la bande-annonce |
| **Vient après** | Vidéo 0 · Bande-annonce du cours |
| **Annonce** | Chapitre 1 · Les bases fonctionnelles |
| **Remplace** | `présentation.mp4` (1 min 48), activité « Présentation de l'équipe » sur Moodle |
| **Objectif pour l'apprenant** | Savoir qui enseigne quoi, quelle question pose le cours, et comment le suivre. |

## Pourquoi refaire la vidéo

La consigne de la séance 2 demande une vidéo de 3 à 4 minutes où les quatre membres apparaissent à l'écran. La vidéo actuelle ne la remplit pas.

| Vidéo actuelle | Nouvelle vidéo |
|---|---|
| 1 min 48 | 3 min 40 |
| 3 membres sur 4 ; Wilson absent | Les 4, environ 45 s chacun, puis une fin à quatre |
| Voix à des niveaux très différents : Ilia −28 LUFS, Iles −36, Mohed −14 (22 dB d'écart) | Micro proche ; chaque voix ramenée à −16 LUFS au montage |
| Iles : 9 s, nom et poste seulement | 45 s, avec le chapitre 2 (Elm) |
| Discours improvisé, tics (« du coup », « du genre », « etc. ») | Script écrit, relu par chacun |
| Ni titre, ni noms à l'écran, ni fin | Ouverture tirée de la bande-annonce, noms en bas d'écran, carton de fin |

On garde le point fort de la version actuelle : la question posée par Ilia, une application Web devient vite complexe, comment écrire du code plus fiable.

## Déroulé

Les quatre interventions suivent l'ordre du parcours : chapitre 1, Elm, ReScript, TypeScript.

| Temps | Qui | Contenu | À l'écran |
|---|---|---|---|
| 0:00 – 0:12 | — | Le « cas oublié » de la bande-annonce (le badge `undefined`), puis le titre « L'équipe et le cours » | Animation de la bande-annonce, musique |
| 0:12 – 0:57 | Ilia | Présentation, la question du cours, chapitre 1 | Nom + « Chapitre 1 · Les bases fonctionnelles » |
| 0:57 – 1:42 | Iles | Présentation, chapitre 2 (Elm), corrigé 6.1 | Nom + chip Elm |
| 1:42 – 2:27 | Mohed | Présentation, chapitre 3 (ReScript), chapitre 5 (comparaison) | Nom + chip ReScript |
| 2:27 – 3:12 | Wilson | Présentation, chapitre 4 (TypeScript), corrigé 6.2 | Nom + chip TypeScript |
| 3:12 – 3:32 | Les quatre | Une phrase chacun sur le fonctionnement du cours, puis « Bon cours ! » ensemble | Écran partagé en quatre |
| 3:32 – 3:40 | — | Carton de fin : portraits, logo ESGI, « Pour commencer : chapitre 1 » | Fin de la bande-annonce, version équipe |

Entre deux intervenants, le même fondu en vague que dans la bande-annonce. La musique de la bande-annonce reste en fond, très bas sous les voix.

---

## Scripts

Chacun peut reformuler avec ses mots, en restant dans le temps. Les passages entre [crochets] sont à compléter. Une ligne vide marque une pause d'une seconde.

### 1 · Ilia · Chapitre 1 (0:12 – 0:57)

**À l'écran.** Ilia face caméra. En bas : « Ilia Choumitzky » et « Chapitre 1 · Les bases fonctionnelles » (pervenche).

**Voix.**

Bonjour, je suis Ilia Choumitzky, en cinquième année d'ingénierie du Web à l'ESGI, et développeur full stack en alternance chez [entreprise].

Quand une application Web grandit, il faut gérer des données, un état, des interactions avec l'utilisateur… et des bugs. Beaucoup de ces bugs viennent d'un cas que personne n'a prévu.

La question de ce cours est simple : comment la programmation fonctionnelle aide-t-elle à écrire du code plus fiable et plus facile à maintenir ?

Je présente le chapitre 1, les bases : fonctions pures, immuabilité, types somme et pattern matching. Ce sont les outils dont vous aurez besoin dans les trois langages.

Le premier, c'est Elm. Iles ?

### 2 · Iles · Chapitre 2, Elm (0:57 – 1:42)

**À l'écran.** Iles face caméra. En bas : « Iles Asma » et la chip Elm (vert).

**Voix.**

Bonjour, je suis Iles Asma, en deuxième année de master Ingénierie du Web à l'ESGI, et développeur Shopify en alternance chez [entreprise].

Je présente le chapitre 2, consacré à Elm. Elm est un langage purement fonctionnel qui compile vers JavaScript. Toute application y suit la même architecture : un modèle, une fonction de mise à jour, une vue.

Avec Elm, on code la Todo List, le fil rouge du cours. Puis on ajoute un statut, « Archivée », et on l'oublie volontairement à un endroit. Elm refuse de compiler tant que ce cas n'est pas traité.

Je corrige aussi les deux premières parties du cas pratique.

Même Todo List, deuxième langage : ReScript. Mohed ?

### 3 · Mohed · Chapitre 3, ReScript (1:42 – 2:27)

**À l'écran.** Mohed face caméra. En bas : « Mohed Abbas » et la chip ReScript (saumon).

**Voix.**

Bonjour, je suis Mohed Abbas, en cinquième année d'ingénierie du Web à l'ESGI, et développeur full stack chez [LMS Factory] depuis quatre ans.

Je présente le chapitre 3, sur ReScript. ReScript reprend le système de types d'OCaml et produit un JavaScript lisible, qui s'intègre dans un projet React. On y réécrit la même Todo List. Quand le statut « Archivée » est oublié, ReScript ne bloque pas : il vous prévient par un avertissement.

Je présente aussi le chapitre 5 : la comparaison des trois langages sur six critères, du typage à l'interopérabilité avec JavaScript.

Reste le langage que vous connaissez sûrement déjà : TypeScript. Wilson ?

### 4 · Wilson · Chapitre 4, TypeScript (2:27 – 3:12)

**À l'écran.** Wilson face caméra. En bas : « Wilson San » et la chip TypeScript (jaune).

**Voix.**

Bonjour, je suis Wilson San, en cinquième année d'ingénierie du Web à l'ESGI, [et poste ou alternance].

Je présente le chapitre 4 : TypeScript en style fonctionnel. TypeScript n'est pas un langage fonctionnel, mais on peut l'écrire comme tel : unions discriminées, données en lecture seule, vérification que tous les cas sont traités.

Sur la Todo List, tout dépend de la configuration. En mode strict, le cas oublié est signalé à la compilation. Sans mode strict, l'application affiche « undefined » à l'écran.

Je corrige aussi la dernière partie du cas pratique : vous y comparez les trois langages et recommandez l'un d'eux pour un projet.

### 5 · Les quatre · Fin (3:12 – 3:32)

**À l'écran.** Chaque phrase en plein écran, puis les quatre en écran partagé pour « Bon cours ! ».

Chacun enregistre sa phrase à part, avec le même cadrage que sa partie ; on les enchaîne au montage.

- **Ilia :** « Chaque chapitre, c'est une fiche de cours, des vidéos courtes et un quiz. »
- **Iles :** « Le cas pratique reprend la Todo List dans les trois langages. »
- **Mohed :** « Un glossaire explique chaque terme technique, directement dans les pages. »
- **Wilson :** « Et le test final porte sur tout le cours. »
- **Tous :** « Bon cours ! », dit seul après deux secondes de silence, en souriant, le regard dans l'objectif. Les quatre prises sont calées ensemble à l'écran.

### 6 · Carton de fin (3:32 – 3:40)

**À l'écran.** Fin de la bande-annonce, version équipe : portraits, logo ESGI, « Pour commencer : chapitre 1 ».

**Voix.** Aucune.

---

## Consignes de tournage

Le son compte plus que l'image : c'est ce qui a le plus dégradé la version actuelle.

**Image**

- Paysage 16:9, 1920 × 1080, 30 images/s : téléphone tenu à l'horizontale, ou webcam 1080p.
- Caméra à hauteur des yeux, cadrage tête et épaules, regard dans l'objectif.
- Lumière face à vous (fenêtre ou lampe), jamais dans le dos.
- Fond réel et rangé : pas de fond virtuel ni de flou artificiel, qui font baver les contours.
- Même cadrage pour votre partie et pour la phrase de fin.

**Son**

- Micro à moins de 30 cm : écouteurs avec micro, casque, ou téléphone posé devant vous.
- Pièce calme, fenêtre fermée, ventilateur et notifications coupés. Une pièce meublée résonne moins qu'une pièce vide.
- Cinq secondes de silence au début de chaque prise : elles servent à retirer le bruit de fond.
- Inutile de régler le volume : toutes les voix sont égalisées au montage.

**Diction**

- Script affiché sur un écran juste sous la caméra, ou dans une appli de prompteur.
- Ton de conversation, phrases courtes, une seconde de pause entre les paragraphes.
- Sans « du coup », « en fait », « voilà », « du genre ».
- Deux prises complètes au moins. En cas d'erreur, reprendre la phrase entière, sans couper.

**Fichiers**

- Nom : `0-equipe-<prénom>-prise<N>.mp4`, par exemple `0-equipe-iles-prise2.mp4`.
- Envoyer le fichier original à Mohed, sans le faire passer par une messagerie qui le compresse.

## Montage et dépôt sur Moodle

Le montage se fait dans le projet Remotion de la bande-annonce ([`scripts/video`](../../../scripts/video/)), pour garder la même identité visuelle.

1. Composition `FYC-0-equipe` : ouverture reprise de la bande-annonce, puis les quatre prises, la fin à quatre et le carton de fin.
2. Son : sur chaque voix, filtre passe-haut, réduction du bruit, niveau ramené à −16 LUFS. Musique de la bande-annonce environ 20 dB sous les voix.
3. Noms en bas d'écran au style de la bande-annonce, avec la couleur de chaque langage (Elm vert, ReScript saumon, TypeScript jaune, chapitre 1 pervenche).
4. Sous-titres français `.vtt`, générés par transcription puis relus.
5. Rendu `FYC-0-equipe.mp4`, 1920 × 1080.
6. Sur Moodle, section Présentation : une page avec lecteur, comme la bande-annonce, placée juste après elle. Elle remplace l'activité « Présentation de l'équipe », qui est retirée. Le Mode d'emploi pointe vers les deux vidéos.

## Planning et points à valider

| Échéance | Étape | Qui |
|---|---|---|
| 22 décembre | Script relu et ajusté | Chacun |
| 27 décembre | Prises envoyées (partie + phrase de fin) | Chacun |
| 29 décembre | Premier montage partagé à l'équipe | Mohed |
| 31 décembre | Version finale et sous-titres sur Moodle | Mohed |
| 4 janvier | Séance 4 | Tous |

**À valider**

- [ ] Wilson : sa ligne de présentation (formation, poste ou alternance).
- [ ] Ilia et Iles : le nom de leur entreprise, ou la retirer de la présentation.
- [ ] Tous : garder ou non la mention des entreprises, pour que les quatre présentations se ressemblent.
- [ ] Titre de l'activité Moodle, par exemple « Vidéo 0 · L'équipe présente le cours ».
