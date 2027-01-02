# Vidéos FYC avec Remotion

Les vidéos sont rendues à partir des **mêmes diapositives** que les decks PowerPoint (`scripts/deck/chapitreN.js`) : aucune mise en page n'est refaite à la main. Une correction dans un deck s'applique donc aussi à la vidéo.

## Comment ça marche

```
script .md ──parse_script.py──► 3.1.json ──┬── chapitre3.js ──► .pptx (deck, comme avant)
                                           └── export-scenes.js ──► src/data/3.1.json (scènes)
                                           timeline.py ──► src/data/3.1-timeline.json (durées, clics)
src/ (Remotion) : scènes + timeline (+ voix) ──► .mp4
```

- `export-scenes.js` exécute le script du chapitre sans le modifier, en remplaçant `pptxgenjs` par un enregistreur : chaque texte, forme et image est écrit en JSON (cadre 1280 × 720) avec le clic où il apparaît.
- `timeline.py` fixe la durée de chaque diapositive et l'instant de chaque clic.
  - `estimate` : à partir du script seul (130 mots par minute environ). Sert à l'aperçu sans voix.
  - avec la voix : `sync.py` (voir plus bas) écrit le même fichier à partir des enregistrements.
- `src/Slide.jsx` dessine une diapositive ; `src/Video.jsx` les enchaîne (fondu de 8 images entre deux diapositives, apparition de chaque élément en fondu, comme les animations du deck).

## Sur un autre ordinateur

Il faut git, Git LFS (les vidéos et les voix y sont stockées), Node 24, ffmpeg, Google Chrome et Python 3.13.

```bash
git lfs install
git clone https://github.com/mohed-abbas/fyc-content.git
cd fyc-content/scripts/video
npm install
python3.13 -m venv .venv
.venv/bin/pip install faster-whisper numpy
```

Le chemin de Chrome dépend du système : `--browser-executable=/usr/bin/google-chrome` sous Linux, `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` sur Mac. Le modèle de faster-whisper se télécharge au premier lancement de `sync.py`. Un seul fichier n'est pas dans le dépôt : la musique de la bande-annonce (voir plus bas), utile seulement pour refaire la bande-annonce.

## Commandes

Node 24 (`~/.nvm/versions/node/v24.15.0/bin`), depuis ce dossier :

```bash
python3 ../deck/parse_script.py ../../membres/C-mohed/scripts/3.1-rescript.md > ../../membres/C-mohed/build/3.1.json
node export-scenes.js ../deck/chapitre3.js 3.1 ../../membres/C-mohed/build/3.1.json src/data/3.1.json
python3 timeline.py estimate ../../membres/C-mohed/build/3.1.json src/data/3.1-timeline.json
npx remotion studio --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
npx remotion render FYC-3-1-rescript ../../membres/C-mohed/videos/3.1.mp4 --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

`remotion studio` ouvre un aperçu interactif dans le navigateur (lecture, image par image). Le Chrome du Mac sert au rendu : rien d'autre à télécharger.

### Vidéo 5.1

Ses diapositives viennent de `../deck/build-deck.js`, qui lit le storyboard : ses deux arguments passent après `--`, et sa sortie est le JSON des scènes.

```bash
python3 ../deck/parse_script.py ../5.1-comparaison-six-criteres.md > ../../membres/C-mohed/build/5.1.json
node export-scenes.js ../deck/build-deck.js 5.1 ../../membres/C-mohed/build/5.1.json src/data/5.1.json -- ../5.1-storyboard.html src/data/5.1.json
python3 timeline.py estimate ../../membres/C-mohed/build/5.1.json src/data/5.1-timeline.json
npx remotion render FYC-5-1-comparaison ../../membres/C-mohed/videos/5.1-apercu-sans-voix.mp4 --browser-executable="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
```

Les deux écrans réels du script (`[écran A]`, le Playground TypeScript ; `[écran B]`, les trois compilateurs) sont dessinés par `src/Insert.jsx` à partir de `src/ecrans/5.1.mjs`, comme les écrans de la 3.2 : rien à filmer. Les fichiers sont ceux de `../5.1-demos`, et les messages des compilateurs ont été relevés tels quels (Elm 0.19.3, ReScript 12.3.1, TypeScript 7.1.2). Chaque action entre crochets de la voix (`[Run]`, `[elm make]`, `[npx tsc]`…) déclenche l'étape suivante de l'écran.

Une voix par passage, dans `public/audio/5.1/` : `5.1-01` … `5.1-12` pour les diapositives, `5.1-A` et `5.1-B` pour les deux écrans, `5.1-03bis` et `5.1-07bis` pour la fin des diapositives 3 et 7, après l'écran (à partir de `[retour diapositive N]`). Soit 16 fichiers.

### Vidéos 2.1, 2.2 et 6.1 (Iles)

Même chaîne, avec `../deck/chapitre2.js` et `../../membres/B-iles/build/<v>.json`. La 2.1 n'a que des diapositives. Les écrans de la 2.2 (2 à 5) et de la 6.1 (2, 3, 5 et 6) sont décrits dans `src/ecrans/2.2.mjs` et `src/ecrans/6.1.mjs` : une étape par `[geste]` du script.

`sorties.mjs` relit ces écrans, écrit chaque version du code dans une copie des projets, lance les vrais compilateurs et relève leurs messages (`src/data/<v>-fichiers.json` et `<v>-sorties.json`). Il vérifie aussi que chaque écran se termine sur le fichier attendu et que chaque geste tient dans le temps disponible. À relancer après toute modification du code ou de la durée (donc après `sync.py`) :

```bash
node sorties.mjs 2.2 /tmp/ecrans-iles
node sorties.mjs 6.1 /tmp/ecrans-iles
npx remotion render FYC-2-1-architecture-elm ../../membres/B-iles/videos/2.1-apercu-sans-voix.mp4
```

Voix : une par diapositive ou écran, dans `public/audio/<v>/` : `2.1-01` … `2.1-09`, `2.2-01` … `2.2-06`, `6.1-01` … `6.1-08`, soit 23 fichiers.

Iles a enregistré 21 fichiers (`../../membres/B-iles/voices/audio-iles-asma/`), certains pour deux diapositives. `decoupe_iles.py` les découpe et écrit `../../membres/B-iles/build/<v>-dit.json` : le script avec les mots réellement prononcés, à donner à `sync.py` et `subtitles.py` à la place de `<v>.json`.

```bash
.venv/bin/python decoupe_iles.py
.venv/bin/python sync.py 2.2 ../../membres/B-iles/build/2.2-dit.json
node sorties.mjs 2.2 /tmp/ecrans-iles
npx remotion render FYC-2-2-todo-elm ../../membres/B-iles/videos/FYC-2.2-todo-elm.mp4
.venv/bin/python subtitles.py 2.2 ../../membres/B-iles/build/2.2-dit.json ../../membres/B-iles/videos/FYC-2.2-todo-elm
```

Sur Moodle, ces vidéos sont réencodées sous 10 Mo (limite de dépôt) ; les fichiers versionnés sont les originaux.

## Les voix

Un fichier par diapositive dans `public/audio/3.1/` : `3.1-01.m4a` … `3.1-08.m4a` (le carton de titre n'a pas de voix). Enregistrement avec Dictaphone (Mémos vocaux), qualité « Sans perte ». Lire le texte du script tel quel, sans pause particulière aux `[clic]`.

Puis, depuis ce dossier :

```bash
.venv/bin/python sync.py 3.1 ../../membres/C-mohed/build/3.1.json
```

`sync.py` nettoie chaque enregistrement (`public/audio/3.1/prep/`, −16 LUFS, silences rognés), retrouve les mots avec faster-whisper (modèle « small », en local), place chaque clic sur les premiers mots qui suivent son `[clic]`, et écrit un rapport (`build/3.1-rapport-voix.md`) avec les hésitations à réécouter. Les diapositives sans enregistrement gardent leur durée estimée. `.venv` est un Python 3.13 (faster-whisper ne s'installe pas encore sous 3.15).

### Bande-annonce (vidéo 0)

Composition `FYC-0-bande-annonce` (70,2 s, musique et effets sonores, tout le texte à l'écran), dans `src/trailer/` : `motif.jsx` (rubans, étoiles), `scenes.jsx` (les sept scènes et, en bas, leurs effets sonores `SFX`, calés sur les mêmes constantes de temps que les animations), `Trailer.jsx` (enchaînement : transition à bord courbe sur chaque coupe, effets, musique en fond).

- Musique (non versionnée : la licence Pixabay interdit de redistribuer le morceau seul ; le télécharger depuis le lien sous le nom `public/audio/trailer/hitslab-soft-ambient-background-music-454933.mp3`, puis lancer `trailer_music.py`) : « Soft Ambient Background Music », HitsLab ([Pixabay](https://pixabay.com/music/ambient-soft-ambient-background-music-454933/), licence Pixabay, sans mention obligatoire), en une seule prise. `trailer_music.py` la cale sur sa grille de mesures (108 BPM) : chaque scène dure un nombre entier de mesures, chaque coupe tombe sur un temps fort. Elle passe en fond (−4,5 dB) et baisse, sans s'arrêter, sur « undefined ».
- Deux versions : `FYC-0-bande-annonce` (les noms de l'équipe en texte) et `FYC-0-bande-annonce-equipe` (un portrait rond par membre dans la scène finale, en duotone gris et pervenche pour que les quatre photos forment un ensemble). Les photos vont dans `public/equipe/` et se déclarent dans `TRAILER_EQUIPE` (`src/Root.jsx`) ; sans photo, les initiales s'affichent.
- Effets sonores : synthétisés par `trailer_sfx.py` (clics de clavier, ticks, pops, souffles, un coup sourd, des carillons en ré majeur, la tonalité de la musique).

```bash
.venv/bin/python trailer_music.py
.venv/bin/python trailer_sfx.py
npx remotion render FYC-0-bande-annonce /tmp/bande-annonce-brute.mp4
# mastering : −16 LUFS comme les voix du cours, crête sous −1 dBFS
ffmpeg -i /tmp/bande-annonce-brute.mp4 -c:v copy -af "volume=3.6dB,alimiter=limit=0.84:attack=3:release=60:level=false" -c:a aac -b:a 192k -movflags +faststart ../../membres/C-mohed/videos/0-bande-annonce.mp4
# version avec les photos : même chose avec FYC-0-bande-annonce-equipe → 0-bande-annonce-equipe.mp4
```
