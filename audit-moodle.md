# Audit du cours Moodle FYC (16 décembre 2026)

Cours : *Programmation fonctionnelle appliquée au Web avec Elm, ReScript et TypeScript* (https://fyc.esgi.fr/course/view.php?id=1075). Il est actuellement caché pour les étudiants.
Équipe (d'après la fiche scientifique) : Ilia Choumitzky, Wilson San, Mohed Abbas, Iles Asma. Mentor : Amin Nairi.

## État des livrables

| Livrable (consigne) | Échéance | Sur Moodle | État |
|---|---|---|---|
| Portfolio : bibliographie / webographie | Séance 1 | 3 pages | ⚠️ Faible (voir plus bas) |
| Plan du cours | Séance 1 | Page « Présentation du projet » | ⚠️ Champ « Étudiants » vide |
| Vidéo de présentation de l'équipe (3–4 min, membres à l'écran) | Séance 2 | `présentation.mp4`, 1 min 48 | ❌ Trop courte, 2 membres sur 4 à l'écran |
| Glossaire / lexique | Séance 2 | — | ❌ Absent |
| Fiche scientifique | Séance 3 | PDF | ✅ Bonne qualité |
| Vidéos de cours (1 h 30 au total au 4 janvier) | Séances 2 à 4 | 1 lien YouTube | ❌ Lien externe interdit ; comparaison et démo Elm non déposées |
| Cas pratique en 3 parties + vidéo de corrigé | Séances 1 à 4 | PDF « TP noté » | ⚠️ Un examen de 3 h en un bloc, pas 3 parties progressives ; pas de corrigé |
| Poster scientifique | Séance 4 | — | ❌ Brouillon local, non déposé |
| Résumé personnel de 5 pages | Séance 4 | — | ❌ Absent |
| Examen final (environ 40 QCM) | 15 janvier | « Petit quiz » : 1 question | ❌ Quasiment vide |

## Structure du cours

| Section | Contenu | Remarque |
|---|---|---|
| Généralités | Forum Annonces (vide), Présentation du projet, Fiche scientifique, Présentation vidéo | Forum inutilisé |
| Introduction à la programmation fonctionnelle | Page de cours (environ 5 700 caractères) + « Cours 1 – vidéo » (YouTube) | Page de bonne qualité ; vidéo externe interdite |
| **Elm, ReScript et TypeScript** | **Vide** | C'est le cœur du cours |
| Comparaison et démonstration | 2 pages + quiz d'une question | Le tableau comparatif est en double avec le livre |
| **Conclusion** | **Vide** | |
| Portfolio | Bibliographie, Webographie, Outils utilisés | |
| Présentation du plan | Livre « Comparaison de Elm, ReScript et TypeScript » (6 chapitres) | Mal rangé : c'est du contenu de cours, pas le plan |
| TP noté | PDF | |

## Qualité du contenu

**Point fort.** La page *Introduction à la programmation fonctionnelle* est solide : fonctions pures avec contre-exemple, immuabilité, effets de bord, ordre supérieur, composition, intérêt pour le Web, synthèse finale. C'est le niveau à viser partout.

**Livre de comparaison.**
- Volume très court (environ 5 200 caractères pour 6 chapitres), sans code ni illustration.
- Six critères annoncés, trois traités (même défaut que la vidéo).
- **Erreur de fond (chapitre 3).** « Grâce à son architecture et à son absence d'effets de bord, les performances sont excellentes. » C'est précisément l'idée reçue que la présentation PowerPoint corrige : la pureté apporte la fiabilité, pas la vitesse.
- **Chapitre 5 (Todo List).** Il ne contient que des « observations attendues », au futur. Il n'y a ni code, ni mesures, ni résultats.

**Incohérences entre supports.**
- Elm et React : « Non » sur la page *Tableau comparatif*, ★★ dans le livre et dans le PowerPoint.
- Vitesse de compilation : TypeScript est noté « Rapide » dans le livre, « Très rapide depuis la 7.0 » dans le PowerPoint ; Elm « Très rapide » dans le livre, « Rapide » dans le PowerPoint.

**Portfolio.**
- *Functional Programming in Scala* est hors sujet pour un cours front-end.
- Aucune source sur ReScript.
- Références sans année ni éditeur : la consigne exige une syntaxe irréprochable.
- La webographie cite « Martin Fowler » et « InfoQ » sans article précis.

**Quiz.** Une seule question aléatoire, « Quel langage est entièrement fonctionnel ? », qui est ambiguë.

**TP noté.**
- Bien construit : contexte, barème sur 20, livrables, rappel d'intégrité.
- Mais l'en-tête est générique (« Université », « UE ») et le format ne correspond pas au cas pratique en trois parties avec corrigé vidéo demandé par la consigne.

**Mise en forme.** Pages en texte brut, sans visuel, avec des étoiles en emoji. Aucune charte commune avec les vidéos ni avec le poster.

## Priorités avant le 4 janvier

1. Remplir la section *Elm, ReScript et TypeScript* (un sous-chapitre et une vidéo par langage).
2. Déposer les vidéos directement sur Moodle (fichiers ou H5P), jamais de lien YouTube.
3. Créer le glossaire (activité Glossaire de Moodle).
4. Découper le TP en cas pratique en 3 parties (Elm, ReScript, TypeScript sur la Todo List) avec une vidéo de corrigé.
5. Corriger le chapitre 3 du livre et harmoniser les notes entre la page, le livre, la présentation et le poster.
6. Réécrire la bibliographie au format APA.
7. Renommer et réordonner les sections (voir la proposition de structure).
8. Préparer l'examen final de 40 questions dans la banque de questions.
