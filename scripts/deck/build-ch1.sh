#!/bin/sh
# Rebuild Ilia's chapter 1 decks (and the slide data the storyboards use) from the scripts.
# Needs pptxgenjs: NODE_PATH=<folder containing node_modules/pptxgenjs> sh build-ch1.sh
set -e
cd "$(dirname "$0")"
A=../../membres/A-ilia
mkdir -p $A/build $A/diapositives
for f in 1.1-pourquoi-pf 1.2-fonctions-pures 1.3-types-somme; do
  v=$(echo $f | cut -c1-3)
  python3 parse_script.py $A/scripts/$f.md > $A/build/$v.json
  node chapitre1.js $v $A/build/$v.json $A/diapositives/$f.pptx
  python3 animate.py $A/diapositives/$f.pptx
done
