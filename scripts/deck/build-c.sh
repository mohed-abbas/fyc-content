#!/bin/sh
# Rebuild Mohed's decks 3.1 and 3.2 (and the slide data the storyboards use) from the scripts.
# Needs pptxgenjs: NODE_PATH=<folder containing node_modules/pptxgenjs> sh build-c.sh
set -e
cd "$(dirname "$0")"
B=../../membres/C-mohed
mkdir -p $B/build $B/diapositives
for f in 3.1-rescript 3.2-todo-rescript; do
  v=$(echo $f | cut -c1-3)
  python3 parse_script.py $B/scripts/$f.md > $B/build/$v.json
  node chapitre3.js $v $B/build/$v.json $B/diapositives/$f.pptx
  python3 animate.py $B/diapositives/$f.pptx
done
