#!/bin/sh
# Rebuild Wilson's storyboards (4.1, 4.2, 6.2): export each deck with PowerPoint (macOS), then build the pages.
# Run build-d.sh first. Needs Microsoft PowerPoint, pdftoppm (poppler) and Pillow.
# Live-coding screens are hidden slides: the storyboard shows the browser screenshots from img/ch4 instead.
set -e
cd "$(dirname "$0")"
B=$(cd ../../membres/D-wilson && pwd)
I=$(pwd)/img/ch4
PY=${PY:-python3}
# PowerPoint is sandboxed: it exports to a temporary folder it may write to without asking.
T=${T:-$(mktemp -d /private/tmp/fyc-render.XXXXXX)}
mkdir -p "$B/storyboards" "$T"
for f in 4.1-typescript-fonctionnel 4.2-todo-typescript 6.2-corrige-partie-3; do
  v=$(echo $f | cut -c1-3)
  osascript -e "tell application \"Microsoft PowerPoint\"" \
    -e "open POSIX file \"$B/diapositives/$f.pptx\"" -e "set p to active presentation" \
    -e "save p in POSIX file \"$T/$v.pdf\" as save as PDF" -e "close p saving no" -e "end tell"
  pdftoppm -r 96 -png "$T/$v.pdf" "$T/$v"
  case $v in
    4.2) SH="{\"2\": \"$I/4.2-ecran2.png\", \"3\": \"$I/4.2-ecran3.png\", \"4\": \"$I/4.2-ecran4.png\", \"5\": \"$I/4.2-ecran5.png\"}" ;;
    6.2) SH="{\"4\": \"$I/6.2-ecran4.png\"}" ;;
    *) SH="{}" ;;
  esac
  $PY storyboard.py "$B/build/$v.json" "$T/$v" "$B/storyboards/$v-storyboard.html" \
    --who "Wilson San" --chap "$([ $v = 6.2 ] && echo "Cas pratique" || echo "Chapitre 4")" --script "membres/D-wilson/scripts/$f.md" --deck "membres/D-wilson/diapositives/$f.pptx" --shots "$SH"
done
