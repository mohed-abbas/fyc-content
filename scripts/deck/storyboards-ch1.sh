#!/bin/sh
# Rebuild Ilia's chapter 1 storyboards: export each deck with PowerPoint (macOS), then build the pages.
# Run build-ch1.sh first. Needs Microsoft PowerPoint, pdftoppm (poppler) and Pillow.
set -e
cd "$(dirname "$0")"
A=$(cd ../../membres/A-ilia && pwd)
PY=${PY:-python3}
# PowerPoint is sandboxed: it exports to a temporary folder it may write to without asking.
T=${T:-$(mktemp -d /private/tmp/fyc-render.XXXXXX)}
mkdir -p "$A/storyboards" "$T"
INS='{"after": 4, "title": "Console du navigateur", "dur": 20, "steps": ["Ouvrir la console (F12) et coller la déclaration de `taches` avec `Object.freeze`.", "`taches.push({ titre: \"Sport\" })` → `TypeError` : le tableau est gelé.", "`taches[0].faite = true` → accepté, sans erreur.", "Afficher `taches` : la tâche est passée à faite. Deux secondes, puis retour aux diapositives."], "note": "À garder seulement si l’équipe choisit l’insert (point 3 de « À décider » dans le brief). Sinon, la diapositive 4 suffit."}'
for f in 1.1-pourquoi-pf 1.2-fonctions-pures 1.3-types-somme; do
  v=$(echo $f | cut -c1-3)
  osascript -e "tell application \"Microsoft PowerPoint\"" \
    -e "open POSIX file \"$A/diapositives/$f.pptx\"" -e "set p to active presentation" \
    -e "save p in POSIX file \"$T/$v.pdf\" as save as PDF" -e "close p saving no" -e "end tell"
  pdftoppm -r 96 -png "$T/$v.pdf" "$T/$v"
  EXTRA=""; [ "$v" = "1.2" ] && EXTRA="--insert"
  $PY storyboard.py "$A/build/$v.json" "$T/$v" "$A/storyboards/$v-storyboard.html" \
    --who "Ilia Choumitzky" --chap "Chapitre 1" --script "membres/A-ilia/scripts/$f.md" --deck "membres/A-ilia/diapositives/$f.pptx" \
    ${EXTRA:+--insert "$INS"}
done
