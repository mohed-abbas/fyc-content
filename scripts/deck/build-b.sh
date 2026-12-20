#!/bin/sh
# Rebuild Iles's decks 2.1, 2.2, 6.1 (and the slide data the storyboards use) from the scripts.
# Needs pptxgenjs: NODE_PATH=<folder containing node_modules/pptxgenjs> sh build-b.sh
set -e
cd "$(dirname "$0")"
B=../../membres/B-iles
mkdir -p $B/build $B/diapositives
for f in 2.1-architecture-elm 2.2-todo-elm 6.1-corrige-parties-1-2; do
  v=$(echo $f | cut -c1-3)
  python3 parse_script.py $B/scripts/$f.md > $B/build/$v.json
  node chapitre2.js $v $B/build/$v.json $B/diapositives/$f.pptx
  python3 animate.py $B/diapositives/$f.pptx
done
