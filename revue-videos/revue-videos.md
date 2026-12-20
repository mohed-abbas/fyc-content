# Revue des vidéos FYC (16 décembre 2026)

Revue faite à partir d'images extraites toutes les 8 à 30 secondes et d'une transcription automatique (Whisper). La transcription déforme les noms propres (« RESTRIP », « TAPSI », « Roscript ») : ces déformations ne sont pas reprochées aux intervenants. Les transcriptions sont dans `transcriptions/`.

## Inventaire

| Fichier | Durée | Contenu |
|---|---|---|
| `ELM/1.mp4` | 3 min | Introduction à la programmation fonctionnelle (thème clair) |
| `comparaison.mp4` | 8 min 56 | Comparaison Elm · ReScript · TypeScript (thème sombre) |
| `ELM/3.mp4` | 3 min 37 | Démo Elm en live coding (compteur « J'aime ») |
| `ELM/2.mp4` | 8 min 56 | Doublon de `comparaison.mp4` |
| `0909.mp4` | 1 min 36 | Prise ratée : début de la comparaison, coupé |
| `fyc.mp4` | 15 min 30 | Montage : intro + comparaison + démo Elm |

Contenu distinct : environ 15 min 30. Attendu à la séance 4 (4 janvier) : 1 h 30 au total. Il manque donc environ 75 minutes.

## Problèmes communs à toutes les vidéos

1. **Deux identités visuelles.** L'intro est claire (bleu marine, violet, vert), la comparaison est noire avec des accents ambre. La consigne impose Roboto et les couleurs ESGI ; aucune des deux ne les respecte. Il faut un seul gabarit pour toutes les vidéos (proposition : celui du poster, bleu marine + cyan, Roboto).
2. **Longueurs hors consigne.** Les vidéos doivent faire 5 à 10 minutes. L'intro (3 min) et la démo Elm (3 min 37) sont trop courtes, `fyc.mp4` (15 min 30) trop longue.
3. **Diapositives statiques.** Certaines restent 1 min 30 à 2 min à l'écran sans changement (« Trois technologies pour le Web », « Trois approches du typage »). Il faut faire apparaître les éléments au fil du discours.
4. **Narration improvisée.** Hésitations et registre familier (« Ben », « Voilà », « du coup », « c'est trop bien fait »). Il faut lire un script.
5. **Vidéo de présentation de l'équipe.** La séance 2 exigeait une vidéo de 3 à 4 minutes où les membres apparaissent à l'écran. Aucune des vidéos présentes ne la contient, et la comparaison ne crédite qu'un seul membre.

## Vidéo 1 : Introduction (`ELM/1.mp4`)

- **Niveau trop débutant.** « Une fonction reçoit des données, fait un traitement et retourne un résultat » : la consigne demande un niveau Mastère (bagage Bac+3 supposé).
- **Concept mal nommé.** L'immutabilité, affichée à l'écran, est présentée oralement comme « garder le code simple et bien organisé » (0:49).
- **Phrase incorrecte.** « ReScript est aussi un langage d'un système type » (1:47).
- **Positif.** Plan annoncé, conclusion « à retenir », durée maîtrisée.

## Vidéo 2 : Comparaison (`comparaison.mp4`)

- **Plan non tenu.** Six critères sont annoncés (0:32). Seuls trois sont traités : typage, performances, écosystème. La facilité d'apprentissage, l'expérience de développement et les cas d'utilisation n'ont pas de section.
- **Numérotation incohérente.** L'écosystème est présenté comme le « troisième critère » (4:20), alors que la diapositive « Méthode » place la facilité d'apprentissage en troisième position.
- **Contradiction sur les performances.** La narration conclut que les performances « dépendent de votre code, pas du langage » (4:12), mais le tableau final donne 5/5 à Elm et à ReScript et 4/5 à TypeScript.
- **Encadré non commenté.** L'encadré ambre « Attention à une confusion fréquente » (la pureté ne rend pas Elm rapide) est à l'écran mais jamais lu.
- **Résumé de l'écosystème improvisé (6:17–7:05).** On y entend « On n'a pas de compilateur depuis 6 ans », ce qui contredit les 7 ans et la version 0.19.2 annoncés une minute plus tôt.
- **Temps verbal.** La version 0.19.2 d'Elm « sortira le 6 juillet 2026 » (5:16), alors que l'enregistrement date de septembre. La date et le numéro de version sont à vérifier et à sourcer.
- **Manques par rapport au support.** Le cas pratique Todo List et la diapositive TypeScript 7 sont dans le PowerPoint mais pas dans la vidéo.
- **Fin.** Silence en fin de fichier, à couper.
- **Positif.** Angle « quel langage pour quel projet » clair, honnêteté sur le risque Elm (une seule personne pilote la feuille de route), conclusion solide.

## Vidéo 3 : Démo Elm (`ELM/3.mp4`)

- **Promesse non tenue.** « Dans cette démo, on compare trois langages pour gérer le même composant » (0:21), puis seul Elm est montré.
- **Affirmations fausses ou excessives.** Un jury les relèvera :
  - « Si votre code compile en Elm, votre application ne crashera jamais en production » (3:26). Faux dans l'absolu : débordement de pile, `Debug.todo`, erreurs côté JavaScript via les ports. Formulation juste : « pratiquement aucune exception à l'exécution ».
  - « Il est mathématiquement impossible de déclencher une action non prévue » (2:31). Formulation juste : « le compilateur oblige `update` à traiter chaque message déclaré ».
  - « Les états mutables et les erreurs null/undefined sont la première cause de bugs » (0:06). Non sourcé.
- **Exemple décalé.** Le compteur « J'aime » ne correspond pas au cas pratique du cours (Todo List).
- **Lisibilité de l'écran.**
  - Le code fait environ 13 px dans une fenêtre non maximisée.
  - Le bureau, la barre de menus, l'horloge et « Connected to Discord » sont visibles.
  - Dans les images extraites, l'application ne s'affiche jamais dans le navigateur.
  - Pour les prochaines prises : police de l'éditeur à 20 pt minimum, plein écran, mode Zen, bureau masqué, et montrer le résultat dans le navigateur.
- **Détail.** `elm make` crée un fichier `index.html`, pas un « dossier » (1:14).
- **Positif.** L'explication du type `Msg` et de l'exhaustivité du `case` est le meilleur passage pédagogique des trois vidéos.

## Priorités

1. Choisir le gabarit commun et le décliner sur toutes les vidéos.
2. Réenregistrer la démo Elm sur la Todo List, avec les mêmes étapes en ReScript et en TypeScript (une vidéo par langage, 6 à 8 minutes chacune).
3. Compléter la comparaison avec les trois critères manquants et le cas pratique, ou la scinder en deux vidéos de 7 à 8 minutes.
4. Écrire un script pour chaque vidéo restante afin d'atteindre 1 h 30.
5. Vérifier la vidéo de présentation de l'équipe (membres à l'écran).
