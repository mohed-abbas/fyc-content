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

## Les voix

Un fichier par diapositive dans `public/audio/3.1/` : `3.1-01.m4a` … `3.1-08.m4a` (le carton de titre n'a pas de voix). Enregistrement avec Dictaphone (Mémos vocaux), qualité « Sans perte ». Lire le texte du script tel quel, sans pause particulière aux `[clic]`.

Puis, depuis ce dossier :

```bash
.venv/bin/python sync.py 3.1 ../../membres/C-mohed/build/3.1.json
```

`sync.py` nettoie chaque enregistrement (`public/audio/3.1/prep/`, −16 LUFS, silences rognés), retrouve les mots avec faster-whisper (modèle « small », en local), place chaque clic sur les premiers mots qui suivent son `[clic]`, et écrit un rapport (`build/3.1-rapport-voix.md`) avec les hésitations à réécouter. Les diapositives sans enregistrement gardent leur durée estimée. `.venv` est un Python 3.13 (faster-whisper ne s'installe pas encore sous 3.15).
