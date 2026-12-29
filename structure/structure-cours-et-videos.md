# Structure du cours et des vidéos (proposition du 16 décembre 2026)

Cours FYC : *Programmation fonctionnelle appliquée au Web avec Elm, ReScript et TypeScript*. Groupe 5IW2 : Ilia Choumitzky, Wilson San, Mohed Abbas, Iles Asma. Mentor : Amin Nairi.

Ce document fixe l'ordre du cours, la liste des vidéos, le cas pratique, l'évaluation et le planning jusqu'au rendu final. Les scripts des vidéos viendront ensuite, un par vidéo, à partir de cette liste.

## 1. Ce que la consigne impose

| Exigence | Source | Échéance |
|---|---|---|
| Vidéos de cours de 5 à 10 minutes chacune | Séances 2, 3 et 4 | — |
| 1 h 30 de vidéo au total | Séance 4 | **4 janvier 2027** |
| 1 h 30 à 2 h maximum au total, en vidéos courtes | Rendu final | **15 janvier 2027, 18 h** |
| Vidéo de présentation de l'équipe (3 à 4 min, les 4 membres à l'écran) | Séance 2 | Déjà en retard |
| Cas pratique en 3 parties + corrigé en vidéo | Séances 1 à 4 | Corrigé au 4 janvier |
| Glossaire / lexique | Séance 2 | Déjà en retard |
| Poster et résumé de 30 000 signes (environ 5 pages) | Séance 4 | 4 janvier (résumé sur Compilatio avant le 15 janvier) |
| Examen final (environ 40 QCM) | Rendu final | 15 janvier |
| Tout sur Moodle : aucun lien YouTube, drive ou GitHub | Contraintes | Toujours |
| Roboto + couleurs ESGI, supports variés, sous-titres conseillés | Contraintes | Toujours |

## 2. Principes retenus

1. **Un fil rouge unique : la Todo List.** Chaque chapitre de langage code la même Todo List, avec le statut « Archivée » oublié volontairement pour montrer la réaction du compilateur. Le cas pratique, le poster et la comparaison s'appuient sur le même exemple. Noms communs à toutes les vidéos et au code : `Tache` (`id`, `titre`, `statut`) et `Statut = Active | Faite | Archivee` ; en TypeScript, `"active" | "faite" | "archivee"` (décidé le 18 décembre).
2. **Les six critères partout.** Typage, Immuabilité, Gestion des erreurs, Apprentissage, Écosystème, Interopérabilité JS / React. Mêmes notes dans le cours, la vidéo de comparaison, le livre et le poster.
3. **Un chapitre = une page de cours + 2 ou 3 vidéos + un quiz de 5 questions.** Les quiz de chapitre puisent dans la même banque que l'examen final.
4. **Niveau Bac+3.** On ne réexplique pas ce qu'est une fonction ; on part de JavaScript que l'apprenant connaît déjà.
5. **Un seul gabarit visuel** pour toutes les vidéos, celui du poster (voir section 6).

## 3. Arborescence Moodle cible

| # | Section | Contenu |
|---|---|---|
| 0 | **Présentation** | Annonces · Mode d'emploi du cours (public, prérequis, durée, parcours) · Vidéo 0 : l'équipe et le thème · Fiche scientifique · **Glossaire** (activité Glossaire) |
| 1 | **Chapitre 1 · Les bases fonctionnelles** | Page de cours (celle qui existe, à compléter) · Vidéos 1.1, 1.2, 1.3 · Quiz du chapitre |
| 2 | **Chapitre 2 · Elm** | Page de cours · Vidéos 2.1, 2.2 · Code source de la Todo List (zip) · Quiz |
| 3 | **Chapitre 3 · ReScript** | Page de cours · Vidéos 3.1, 3.2 · Code source · Quiz |
| 4 | **Chapitre 4 · TypeScript fonctionnel** | Page de cours · Vidéos 4.1, 4.2 · Code source · Quiz |
| 5 | **Chapitre 5 · Comparaison** | Page de cours (reprend le livre, corrigé) · Vidéos 5.1, 5.2 · Quiz |
| 6 | **Cas pratique · La Todo List en trois parties** | Énoncé PDF · Dépôt (activité Devoir) · Vidéos de corrigé 6.1, 6.2 · Code corrigé |
| 7 | **Conclusion** | Page « À retenir » · Vidéo 7 · Pour aller plus loin |
| 8 | **Évaluation finale** | Test de 40 questions |
| 9 | **Ressources** | Bibliographie (APA) · Webographie · Outils utilisés · Poster (PDF) · Résumé du cours (PDF) |

**À retirer :** le lien YouTube « Cours 1 – vidéo », le « Petit quiz » d'une question, la section « Présentation du plan » (le livre part dans le chapitre 5), la section « TP noté » (fusionnée dans le cas pratique).

## 4. Liste des vidéos

Durée cible du cours : **1 h 48** (14 vidéos), plus la vidéo de présentation de l'équipe. Marge de 12 minutes sous le plafond de 2 h.

| N° | Titre | Type | Durée | Base existante | Pour le |
|---|---|---|---|---|---|
| 0 | L'équipe et le thème | Face caméra, les 4 membres | 4 min | `présentation.mp4` (1 min 48, 2 membres) à refaire | 4 jan. |
| 1.1 | Pourquoi la programmation fonctionnelle sur le Web | Diapositives | 6 min | `ELM/1.mp4` à refaire (trop débutant) | 4 jan. |
| 1.2 | Fonctions pures, immuabilité, effets de bord | Diapositives + code | 8 min | Page Moodle d'introduction | 4 jan. |
| 1.3 | Types somme et pattern matching | Diapositives + code | 8 min | Nouveau | 4 jan. |
| 2.1 | L'architecture Elm : Model, Update, View | Diapositives + code | 8 min | Passage `Msg` de `ELM/3.mp4` | 4 jan. |
| 2.2 | La Todo List en Elm | Live coding | 9 min | Remplace `ELM/3.mp4` (compteur) | 4 jan. |
| 3.1 | ReScript : le typage d'OCaml pour le Web | Diapositives + code | 7 min | Nouveau | 4 jan. |
| 3.2 | La Todo List en ReScript et React | Live coding | 9 min | Nouveau | 4 jan. |
| 4.1 | TypeScript en style fonctionnel | Diapositives + code | 7 min | Nouveau | 4 jan. |
| 4.2 | La Todo List en TypeScript | Live coding | 9 min | Nouveau | 4 jan. |
| 5.1 | Comparaison sur six critères | Diapositives | 10 min | `comparaison.mp4` + PowerPoint, à réenregistrer | 4 jan. |
| 6.1 | Corrigé du cas pratique : parties 1 et 2 | Live coding | 9 min | Nouveau | 4 jan. |
| 6.2 | Corrigé du cas pratique : partie 3 | Live coding + grille | 7 min | Nouveau | 4 jan. |
| 5.2 | Quel langage pour quel projet ? | Diapositives | 6 min | Fin de `comparaison.mp4`, TypeScript 7 | 15 jan. |
| 7 | Conclusion et pour aller plus loin | Diapositives | 5 min | Nouveau | 15 jan. |

**Au 4 janvier :** vidéos 0 à 6.2 sans 5.2 ni 7, soit **1 h 37** de cours (exigence : 1 h 30) et le corrigé.
**Au 15 janvier :** ajout de 5.2 et 7, soit **1 h 48**.

**À supprimer :** `fyc.mp4` (montage de 15 min 30), `ELM/2.mp4` (doublon), `0909.mp4` (prise ratée).

### Contenu prévu par vidéo

- **1.1** Les bugs que JavaScript laisse passer (null, mutation, cas oublié), ce que la programmation fonctionnelle typée change, le spectre Elm / ReScript / TypeScript, le plan du cours.
- **1.2** Fonction pure et transparence référentielle, contre-exemple impur, immuabilité (copie au lieu de mutation), isoler les effets de bord, ordre supérieur et composition. Exemples en JavaScript.
- **1.3** Type somme et type produit, `Maybe` / `option` à la place de `null`, pattern matching, exhaustivité. Introduit le statut « Archivée » de la Todo List.
- **2.1** The Elm Architecture, le type `Msg`, `update` qui doit traiter chaque message, `Html msg`, absence d'exceptions à l'exécution (formulation exacte : « pratiquement aucune », pas « jamais »). Lien avec Redux.
- **2.2** Todo List complète : ajouter, supprimer, basculer, filtrer ; ajout de `Archivee` et erreur « Missing possibilities ». Code en 20 pt, plein écran, résultat dans le navigateur.
- **3.1** Origine (BuckleScript, ReasonML, OCaml), variants, `option`, pipe `->`, inférence, JavaScript généré lisible, appel d'une fonction JavaScript existante (bindings).
- **3.2** Même Todo List en composant React, avertissement 8 sur le cas oublié, interopérabilité avec un composant JavaScript existant.
- **4.1** Mode strict, unions discriminées, `readonly` et `as const`, exhaustivité avec `never`, limites : immuabilité par discipline, `any`.
- **4.2** Même Todo List en TypeScript + React, TS2366 en mode strict, comportement sans mode strict (« undefined » affiché).
- **5.1** Les six critères un par un, avec une diapositive et une note par critère. On lit l'encadré « la pureté apporte la fiabilité, pas la vitesse ». Plus de note de performance.
- **5.2** Trois profils de projet, le choix argumenté, TypeScript 7 (source à citer), le risque Elm (gouvernance).
- **6.1 / 6.2** Correction pas à pas de l'énoncé, erreurs fréquentes, grille de comparaison remplie.
- **7** Les trois idées à retenir, ce qu'on n'a pas traité (Gleam, PureScript, Effect, pattern matching TC39), sources pour continuer.

## 5. Cas pratique en trois parties

Le « TP noté » actuel (un bloc de 3 h, sur 20) devient le cas pratique demandé : trois parties progressives sur la Todo List, une par langage, puis un corrigé vidéo. Le barème sur 20 est conservé.

| Partie | Langage | Ce que l'apprenant fait | Points |
|---|---|---|---|
| 1 · Modéliser | Elm | Types `Tache` et `Statut` (Active, Faite, Archivée) ; fonctions pures ajouter / supprimer / basculer ; affichage ; lire et corriger l'erreur du compilateur sur le cas oublié | 7 |
| 2 · Porter | ReScript + React | Même modèle en ReScript ; composant React ; traiter l'avertissement 8 ; appeler une fonction JavaScript existante | 6 |
| 3 · Comparer | TypeScript | Version en mode strict ; exhaustivité avec `never` ; données `readonly` ; remplir la grille des six critères ; recommander un langage pour un scénario imposé (10 lignes) | 7 |

Livrables : une archive par partie déposée dans l'activité Devoir. Pas de date limite : le code corrigé et les vidéos 6.1 et 6.2 s'ouvrent dès que l'apprenant a envoyé son devoir (restriction d'accès Moodle).

## 6. Gabarit des vidéos

- **Format :** 1920 × 1080, 30 images/s, MP4 H.264, son mono 48 kHz. Fichier nommé `FYC-2.2-todo-elm.mp4`.
- **Carton de titre (5 s) :** fond pervenche avec vagues et étoiles comme le poster, chip du langage, numéro et titre, nom de l'intervenant, logo ESGI.
- **Diapositives :** fond crème, cartes blanches, titres en bleu ESGI (Roboto), texte en charbon, code dans un panneau charbon (Roboto Mono). Les éléments apparaissent au fil du discours, jamais plus de 40 s sans changement.
- **Structure fixe :** objectif de la vidéo en une phrase → 3 ou 4 parties → diapositive « À retenir » (3 points) → annonce de la vidéo suivante.
- **Live coding :** éditeur en plein écran, police à 20 pt minimum, notifications coupées, bureau masqué, résultat montré dans le navigateur.
- **Voix :** script lu, sans « du coup », « ben », « voilà ». Ton neutre, phrases courtes.
- **Sous-titres :** fichier `.vtt` en français pour chaque vidéo (générés par transcription automatique, puis relus).
- **Dépôt :** fichier vidéo déposé dans Moodle (ressource Fichier ou page avec lecteur), jamais de lien externe. Compression autour de 3 Mbit/s pour rester sous la limite de dépôt.

## 7. Évaluation

- **Quiz de chapitre :** 5 questions tirées au hasard, tentatives illimitées, sans note.
- **Banque de questions :** 10 questions par chapitre 1 à 5, soit 50 questions.
- **Examen final :** 40 questions (8 par chapitre), 45 minutes, 1 tentative, correction affichée après la fermeture.
- **Glossaire :** environ 25 termes, liés automatiquement dans les pages (filtre d'auto-liaison). Exemples : fonction pure, effet de bord, immuabilité, transparence référentielle, fonction d'ordre supérieur, composition, type somme, pattern matching, exhaustivité, `Maybe` / `option`, `Result`, inférence de types, The Elm Architecture, message (`Msg`), port, variant, pipe, bindings, mode strict, union discriminée, `readonly`, `never`.

## 8. Résumé de 30 000 signes

Plan proposé, aligné sur les chapitres : introduction (3 000 signes), bases fonctionnelles (6 000), Elm (5 000), ReScript (5 000), TypeScript (5 000), comparaison et cas pratique (4 500), conclusion (1 500). Le texte est déposé sur Compilatio au format PDF avant le 15 janvier à 18 h.

## 9. Planning

| Période | Travail |
|---|---|
| 16 – 21 déc. | Scripts de toutes les vidéos · gabarit PowerPoint des vidéos · code de la Todo List dans les trois langages · énoncé du cas pratique · réenregistrement de la vidéo 0 |
| 22 – 28 déc. | Enregistrement des chapitres 1 à 4 · pages de cours 2, 3 et 4 · glossaire |
| 29 déc. – 3 jan. | Vidéos 5.1, 6.1, 6.2 · montage et sous-titres · dépôt sur Moodle · nouvelle arborescence · poster déposé · résumé |
| **4 janvier** | **Séance 4** : 1 h 37 de vidéo, corrigé, poster, résumé, activité avec le mentor |
| 5 – 14 jan. | Vidéos 5.2 et 7 · banque de 50 questions et examen final · relecture complète · résumé sur Compilatio |
| **15 janvier, 18 h** | **Rendu final** |
| **3 février** | **Soutenance** devant le poster |

### Répartition

| Membre | Vidéos | Durée |
|---|---|---|
| A · Ilia Choumitzky | 1.1, 1.2, 1.3 | 22 min |
| B · Iles Asma | 2.1, 2.2, 6.1 | 26 min |
| C · Mohed Abbas | 3.1, 3.2, 5.1 | 26 min |
| D · Wilson San | 4.1, 4.2, 6.2 | 23 min |
| Tous | 0, 5.2, 7 | 15 min |

## 10. Points à trancher

1. Résumé : un texte pour le groupe ou un par étudiant ? La consigne parle d'un « texte personnel » ; à confirmer avec Amin Nairi.
2. Le « TP noté » devient-il le cas pratique en trois parties (recommandé), ou reste-t-il un examen à part ?
3. Validation par l'équipe des notes Immuabilité (5 / 4 / 2) et Gestion des erreurs (5 / 4 / 3), utilisées dans le poster.
