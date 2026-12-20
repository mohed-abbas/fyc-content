#!/bin/sh
# Rebuild Mohed's storyboards (3.1, 3.2): export each deck with PowerPoint (macOS), then build the pages.
# Run build-c.sh first. Needs Microsoft PowerPoint, pdftoppm (poppler) and Pillow.
# Live-coding screens are hidden slides: the storyboard shows the browser screenshots from img/ch3 instead.
set -e
cd "$(dirname "$0")"
B=$(cd ../../membres/C-mohed && pwd)
I=$(pwd)/img/ch3
PY=${PY:-python3}
# PowerPoint is sandboxed: it exports to a temporary folder it may write to without asking.
T=${T:-$(mktemp -d /private/tmp/fyc-render.XXXXXX)}
mkdir -p "$B/storyboards" "$T"
for f in 3.1-rescript 3.2-todo-rescript; do
  v=$(echo $f | cut -c1-3)
  osascript -e "tell application \"Microsoft PowerPoint\"" \
    -e "open POSIX file \"$B/diapositives/$f.pptx\"" -e "set p to active presentation" \
    -e "save p in POSIX file \"$T/$v.pdf\" as save as PDF" -e "close p saving no" -e "end tell"
  pdftoppm -r 96 -png "$T/$v.pdf" "$T/$v"
  case $v in
    3.2) SH="{\"2\": \"$I/3.2-ecran2.png\", \"3\": \"$I/3.2-ecran3.png\", \"4\": \"$I/3.2-ecran4.png\", \"5\": \"$I/3.2-ecran5.png\"}" ;;
    *) SH="{}" ;;
  esac
  $PY storyboard.py "$B/build/$v.json" "$T/$v" "$B/storyboards/$v-storyboard.html" \
    --who "Mohed Abbas" --chap "Chapitre 3" --script "membres/C-mohed/scripts/$f.md" --deck "membres/C-mohed/diapositives/$f.pptx" --shots "$SH"
done
