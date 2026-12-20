#!/bin/sh
# Rebuild Iles's storyboards (2.1, 2.2, 6.1): export each deck with PowerPoint (macOS), then build the pages.
# Run build-b.sh first. Needs Microsoft PowerPoint, pdftoppm (poppler) and Pillow.
# Live-coding screens are hidden slides: the storyboard shows the browser screenshots from img/ch2 instead.
set -e
cd "$(dirname "$0")"
B=$(cd ../../membres/B-iles && pwd)
I=$(pwd)/img/ch2
PY=${PY:-python3}
# PowerPoint is sandboxed: it exports to a temporary folder it may write to without asking.
T=${T:-$(mktemp -d /private/tmp/fyc-render.XXXXXX)}
mkdir -p "$B/storyboards" "$T"
for f in 2.1-architecture-elm 2.2-todo-elm 6.1-corrige-parties-1-2; do
  v=$(echo $f | cut -c1-3)
  osascript -e "tell application \"Microsoft PowerPoint\"" \
    -e "open POSIX file \"$B/diapositives/$f.pptx\"" -e "set p to active presentation" \
    -e "save p in POSIX file \"$T/$v.pdf\" as save as PDF" -e "close p saving no" -e "end tell"
  pdftoppm -r 96 -png "$T/$v.pdf" "$T/$v"
  case $v in
    2.2) SH="{\"2\": \"$I/2.2-ecran2.png\", \"3\": \"$I/2.2-ecran3.png\", \"4\": \"$I/2.2-ecran4.png\", \"5\": \"$I/2.2-ecran5.png\"}" ;;
    6.1) SH="{\"3\": \"$I/6.1-ecran3.png\", \"6\": \"$I/6.1-ecran6.png\"}" ;;
    *) SH="{}" ;;
  esac
  $PY storyboard.py "$B/build/$v.json" "$T/$v" "$B/storyboards/$v-storyboard.html" \
    --who "Iles Asma" --chap "$([ $v = 6.1 ] && echo "Cas pratique" || echo "Chapitre 2")" --script "membres/B-iles/scripts/$f.md" --deck "membres/B-iles/diapositives/$f.pptx" --shots "$SH"
done
