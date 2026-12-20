// Export the slides of a deck (scripts/deck/chapitreN.js) as scene data for Remotion.
//
// The chapter script runs unchanged, but `pptxgenjs` is replaced by a recorder: every text, shape
// and image it would put in the .pptx is written to JSON instead, in 1280 × 720 pixels, with the
// click it appears on (shape names k<click>s<step>_<n>, the same ones animate.py reads).
// Images are copied to public/ so Remotion can load them.
//
// Usage: node export-scenes.js <chapitreN.js> <video, e.g. 3.1> <script.json from parse_script.py> <out.json> [-- <deck args>]
// A deck with its own arguments (video 5.1: build-deck.js <storyboard.html> <out>) gets them after "--";
// its <out> must then be the same out.json.
const fs = require("fs");
const path = require("path");
const Module = require("module");

const SEP = process.argv.indexOf("--");
const [CHAPTER, VIDEO, SCRIPT_JSON, OUT] = process.argv.slice(2, SEP < 0 ? undefined : SEP);
const DECK_ARGS = SEP < 0 ? null : process.argv.slice(SEP + 1).map(a => path.resolve(a));
const PUBLIC = path.join(__dirname, "public");
fs.mkdirSync(PUBLIC, { recursive: true });

const IN = 96; // pptxgenjs works in inches; the decks in 1280 × 720 px (96 px = 1 in)
const toPx = v => (v == null ? v : Math.round(v * IN * 100) / 100);
const box = o => ({ x: toPx(o.x), y: toPx(o.y), w: toPx(o.w), h: toPx(o.h) });

function click(name) {
  const m = /^k(\d+)s(\d+)_/.exec(name || "");
  return m ? { click: +m[1], step: +m[2] } : { click: 0, step: 1 };
}
function image(p) {
  const base = path.basename(p);
  fs.copyFileSync(p, path.join(PUBLIC, base));
  return base;
}
// text runs → [{text, bold, color, font, size(pt), breakLine}]
function runs(t, o) {
  const list = typeof t === "string" ? [{ text: t, options: {} }] : t;
  return list.map(({ text, options: o = {} }) => ({ text, bold: o.bold, color: o.color, font: o.fontFace,
    size: o.fontSize, breakLine: o.breakLine }));
}

class FakePres {
  constructor() {
    this.slides = [];
    this.shapes = { RECTANGLE: "rect", ROUNDED_RECTANGLE: "roundRect", OVAL: "ellipse", LINE: "line" };
  }
  addSlide() {
    const s = { background: null, hidden: false, notes: "", items: [] };
    const api = {
      set background(b) { s.background = b.color; },
      set hidden(h) { s.hidden = h; },
      addText: (t, o) => s.items.push({ type: "text", ...box(o), ...click(o.objectName),
        runs: runs(t, o), size: o.fontSize, bold: o.bold, color: o.color, font: o.fontFace, align: o.align || "left",
        valign: o.valign || "top", lineSpacing: o.lineSpacingMultiple || 1, charSpacing: o.charSpacing,
        shape: o.shape, radius: o.rectRadius, fill: o.fill && o.fill.color, line: o.line && o.line.color, lineWidth: o.line && o.line.width }),
      addShape: (shape, o) => s.items.push({ type: shape, ...box(o), ...click(o.objectName), radius: o.rectRadius,
        fill: o.fill && o.fill.type !== "none" ? o.fill.color : null, alpha: o.fill && o.fill.transparency,
        line: o.line && o.line.type !== "none" ? o.line.color : null, lineWidth: o.line && o.line.width,
        dash: o.line && o.line.dashType, arrow: o.line && o.line.endArrowType, flipH: o.flipH, flipV: o.flipV }),
      addImage: o => s.items.push({ type: "image", ...box(o), ...click(o.objectName), src: image(o.path), alt: o.altText }),
      addNotes: n => { s.notes = n; },
    };
    this.slides.push(s);
    return api;
  }
  writeFile({ fileName }) {
    const script = JSON.parse(fs.readFileSync(SCRIPT_JSON, "utf8"));
    const out = { video: VIDEO, title: script.title, width: 1280, height: 720, slides: this.slides, script };
    fs.writeFileSync(fileName, JSON.stringify(out, null, 1));
    return Promise.resolve(fileName);
  }
}

// every require("pptxgenjs") gets the recorder
const resolve = Module._resolveFilename;
Module._resolveFilename = function (req, ...rest) {
  return req === "pptxgenjs" ? "pptxgenjs-recorder" : resolve.call(this, req, ...rest);
};
require.cache["pptxgenjs-recorder"] = { id: "pptxgenjs-recorder", filename: "pptxgenjs-recorder", loaded: true, exports: FakePres };

process.argv = [process.argv[0], path.resolve(CHAPTER), ...(DECK_ARGS || [VIDEO, path.resolve(SCRIPT_JSON), path.resolve(OUT)])];
require(path.resolve(CHAPTER));
