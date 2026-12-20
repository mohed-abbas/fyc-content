#!/bin/sh
# Rebuild Wilson's decks 4.1, 4.2, 6.2 (and the slide data the storyboards use) from the scripts.
# Needs pptxgenjs: NODE_PATH=<folder containing node_modules/pptxgenjs> sh build-d.sh
set -e
cd "$(dirname "$0")"
B=../../membres/D-wilson
mkdir -p $B/build $B/diapositives
for f in 4.1-typescript-fonctionnel 4.2-todo-typescript 6.2-corrige-partie-3; do
  v=$(echo $f | cut -c1-3)
  python3 parse_script.py $B/scripts/$f.md > $B/build/$v.json
  node chapitre4.js $v $B/build/$v.json $B/diapositives/$f.pptx
  python3 animate.py $B/diapositives/$f.pptx
done
