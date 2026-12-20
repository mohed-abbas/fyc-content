#!/bin/sh
# Rebuild scripts/5.1-diapositives.pptx from the storyboard (narration) and build-deck.js.
# Needs pptxgenjs: NODE_PATH=<folder containing node_modules/pptxgenjs> sh build.sh
set -e
cd "$(dirname "$0")"
node build-deck.js ../5.1-storyboard.html ../5.1-diapositives.pptx
python3 animate.py ../5.1-diapositives.pptx
