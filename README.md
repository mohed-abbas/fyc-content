# Programmation fonctionnelle appliquée au Web avec Elm, ReScript et TypeScript

![Bandeau du cours](charte/image-cours/bandeau-cours-fyc.png)

Le contenu complet d'un cours en ligne réalisé dans le cadre du projet **FYC (Find Your Course)** de l'ESGI Paris, année 2026-2027, classe 5IW2.

Le cours s'adresse aux développeurs Web qui connaissent JavaScript. Il présente les principes de la programmation fonctionnelle (fonctions pures, immuabilité, effets de bord, types somme, pattern matching), puis les applique dans trois langages qui compilent vers le navigateur : **Elm**, **ReScript** et **TypeScript**. Le fil rouge est une même Todo List, écrite dans les trois langages, avec un statut « Archivée » volontairement oublié pour comparer la réaction de chaque compilateur.

> **Problématique.** Comment les principes de la programmation fonctionnelle rendent-ils les applications Web plus fiables et plus faciles à maintenir, et comment choisir entre Elm, ReScript et TypeScript selon le contexte ?

Le cours lui-même est diffusé sur la plateforme FYC-Moodle de l'ESGI. Ce dépôt contient les sources : scripts des vidéos, diapositives, pages Moodle, quiz, code, poster, fiche scientifique et outils de génération.

## L'équipe

| Membre | Bloc | Responsabilités |
|---|---|---|
| Ilia Choumitzky | A | Chapitre 1 · Les bases fonctionnelles (vidéos 1.1 à 1.3) |
| Iles Asma | B | Chapitre 2 · Elm (vidéos 2.1, 2.2) et corrigé du cas pratique, parties 1 et 2 (vidéo 6.1) |
| Mohed Abbas | C | Chapitre 3 · ReScript (vidéos 3.1, 3.2), comparaison (vidéo 5.1), montage, sous-titres et intégration Moodle |
| Wilson San | D | Chapitre 4 · TypeScript (vidéos 4.1, 4.2) et corrigé du cas pratique, partie 3 (vidéo 6.2) |

Mentor : Amin Nairi.

## Le cours

| Section Moodle | Contenu |
|---|---|
| Présentation | Annonces, présentation du projet, fiche scientifique, vidéo de l'équipe, glossaire |
| Chapitre 1 · Les bases fonctionnelles | Vidéos 1.1 à 1.3, fiche de cours, quiz |
| Chapitre 2 · Elm | Vidéos 2.1 et 2.2, fiche de cours, code de la Todo List, quiz |
| Chapitre 3 · ReScript | Vidéos 3.1 et 3.2, fiche de cours, code de la Todo List, quiz |
| Chapitre 4 · TypeScript | Vidéos 4.1 et 4.2, fiche de cours, code de la Todo List, quiz |
| Chapitre 5 · Comparaison | Vidéos 5.1 et 5.2, fiche de cours, quiz |
| Cas pratique | Énoncé en trois parties, code de départ, corrigés et vidéos 6.1, 6.2 |
| Conclusion, Ressources | Synthèse, bibliographie, webographie, outils |

Chaque chapitre suit le même parcours : les vidéos, puis la fiche de cours qui les reprend avec le code à copier, le code source à télécharger, et un quiz de 10 questions (tentatives illimitées). La comparaison s'appuie sur six critères, partout les mêmes : typage, immuabilité, gestion des erreurs, apprentissage, écosystème, interopérabilité JavaScript et React.

Le détail du plan, des vidéos et du planning est dans [`structure/structure-cours-et-videos.md`](structure/structure-cours-et-videos.md).

## Le dépôt

| Dossier | Contenu |
|---|---|
| [`structure/`](structure/) | Plan du cours, liste des vidéos, planning (Markdown, HTML, PDF) |
| [`fiche/`](fiche/) | Fiche scientifique du projet (HTML source et PDF) |
| [`poster/`](poster/) | Poster A1 : version finale en HTML et PDF, pistes de conception |
| [`charte/`](charte/) | Charte graphique, logo, image et bandeau du cours sur Moodle (`image-cours/`) |
| [`membres/`](membres/) | Un dossier par membre : scripts des vidéos, storyboards, diapositives, pages Moodle, quiz (GIFT), glossaire (XML), code, vidéos |
| [`livraisons/`](livraisons/) | Les paquets zip envoyés aux membres A, B et D |
| [`cas-pratique/`](cas-pratique/) | Énoncé, projets de départ et corrigés des trois parties (Elm, ReScript, TypeScript) |
| [`scripts/deck/`](scripts/deck/) | Génération des diapositives PowerPoint à partir des scripts |
| [`scripts/video/`](scripts/video/) | Montage des vidéos avec Remotion, synchronisation des voix, sous-titres ([mode d'emploi](scripts/video/README.md)) |
| [`scripts/moodle/`](scripts/moodle/) | Génération des fiches de cours, des pages vidéo et des quiz pour Moodle |
| [`scripts/5.1-demos/`](scripts/5.1-demos/) | Les démonstrations de la vidéo 5.1 (le cas « Archivée » dans les trois langages) |
| [`sujet-programation-fonctionelle/`](sujet-programation-fonctionelle/) | Les vidéos et diapositives d'origine du sujet |
| [`revue-videos/`](revue-videos/) | Revue et transcriptions des vidéos d'origine |
| [`audit-moodle.md`](audit-moodle.md) | État des lieux du cours Moodle avant la refonte |

## Récupérer le dépôt

Les vidéos et les enregistrements audio (`.mp4`, `.wav`, `.aifc`, `.m4a`) sont stockés avec [Git LFS](https://git-lfs.com/), environ 1,1 Go au total. Installer Git LFS avant de cloner :

```bash
git lfs install
git clone https://github.com/mohed-abbas/fyc-content.git
```

Pour cloner sans télécharger les médias :

```bash
GIT_LFS_SKIP_SMUDGE=1 git clone https://github.com/mohed-abbas/fyc-content.git
```

Les dépendances (`node_modules`, `.venv`) et les sorties de compilation ne sont pas suivies : `npm install` les reconstruit dans chaque projet.

## Utilisation

**Les projets de code** (Todo List et cas pratique) se lancent depuis leur dossier, avec Node.js 20.19 ou plus récent :

```bash
cd membres/D-wilson/code/4.2-todo-ts
npm install
npm run dev
```

Pour Elm : `npm install`, puis `npx elm make src/Main.elm --output=elm.js` et ouvrir `index.html`. Pour ReScript : `npm install`, puis `npx rescript` et `npm run dev`.

**Les pages Moodle** sont générées par les scripts Python de `scripts/moodle/` (Python 3, sans dépendance) :

```bash
python3 scripts/moodle/chapitre3.py membres/C-mohed/moodle    # fiche de cours, quiz, glossaire, page de relecture
python3 scripts/moodle/parcours.py 3 membres/C-mohed/moodle/parcours-chapitre3    # section et pages vidéo
```

**Les vidéos** sont montées avec Remotion à partir des mêmes diapositives que les fichiers PowerPoint : voir [`scripts/video/README.md`](scripts/video/README.md).

**Les PDF** (fiche scientifique, poster, structure) sont imprimés depuis leur source HTML avec Chrome :

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --no-pdf-header-footer \
  --print-to-pdf=fiche/fiche-scientifique-fyc.pdf "file://$PWD/fiche/fiche-scientifique-fyc.html"
```

## Charte graphique

Police Roboto (titres), Roboto Serif (texte) et Roboto Mono (code). Couleurs : charbon `#292521`, crème `#F5EDE1`, pervenche `#809AEF`, bleu ESGI `#017AA4`. Chaque langage a sa couleur, toujours accompagnée de son nom : Elm `#A9DCC4`, ReScript `#F6B8A6`, TypeScript `#F3D27E`. Voir [`charte/charte-graphique-fyc.pdf`](charte/charte-graphique-fyc.pdf).

## Droits

Le contenu du cours appartient à ses quatre auteurs. Le logo et le nom de l'ESGI appartiennent à l'ESGI. Elm, ReScript et TypeScript sont des marques de leurs détenteurs respectifs.
