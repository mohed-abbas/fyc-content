// Shared slide helpers for the FYC decks (same look as 5.1-diapositives.pptx).
// Coordinates are pixels of a 1280 × 720 frame (96 px = 1 in). Shapes revealed on click are named
// k<click>s<step>_<n>; animate.py turns them into PowerPoint fade-in animations.
const pptxgen = require("pptxgenjs");
const path = require("path");

const C = {
  charbon: "292521", creme: "F5EDE1", perv: "809AEF", pervM: "BCCBF3", pervL: "DCE3FB", pervXL: "EEF1FD",
  esgi: "017AA4", gris: "6B645B", blanc: "FFFFFF", trait: "E3D9CA", texte: "3B3530",
  elm: "A9DCC4", res: "F6B8A6", ts: "F3D27E",
  ck: "A9BBF5", cc: "A39A8E", green: "2F7A5B", red: "B4492F", redL: "F6D9CF", greenL: "DDEFE4", warnL: "FBEFCB",
};
const SANS = "Roboto", MONO = "Roboto Mono";
const LOGO = path.join(__dirname, "esgi-logo.png");
const BG_TITLE = path.join(__dirname, "titre-fond.png");
const px = v => v / 96;
const pt = v => v * 0.75;
const LANG = { elm: ["Elm", C.elm], res: ["ReScript", C.res], ts: ["TypeScript", C.ts], js: ["JavaScript", C.trait] };
const CHIPW = { elm: 62, res: 112, ts: 130, js: 130 };

// ---- syntax colouring: returns lines of [text, colour] runs ----
const KW = {
  js: /^(const|let|function|return|switch|case|default|if|else|await|async|new|typeof|import|export|from)$/,
  ts: /^(const|let|function|return|switch|case|default|type|if|else|readonly|export|as|import|from|typeof)$/,
  elm: /^(type|alias|case|of|let|in|if|then|else|module|exposing|import|port)$/,
  res: /^(let|type|switch|external|module|open|if|else)$/,
};
function hl(lang, src) {
  const kw = KW[lang] || KW.js;
  const cm = lang === "elm" ? "--" : "//";
  return src.split("\n").map(line => {
    const runs = [];
    let rest = line;
    const ci = rest.indexOf(cm);
    let comment = "";
    if (ci >= 0 && (rest.slice(0, ci).match(/"/g) || []).length % 2 === 0) { comment = rest.slice(ci); rest = rest.slice(0, ci); }
    const re = /("[^"]*")|(\b\d+\b)|([A-Za-z_][A-Za-z0-9_]*)|([^"A-Za-z0-9_]+)/g;
    let m;
    while ((m = re.exec(rest))) {
      if (m[1]) runs.push([m[1], C.ts]);
      else if (m[2]) runs.push([m[2], C.ts]);
      else if (m[3]) {
        const w = m[3];
        if (kw.test(w)) runs.push([w, C.ck]);
        else if (/^[A-Z]/.test(w)) runs.push([w, C.elm]);
        else runs.push([w]);
      } else runs.push([m[4]]);
    }
    if (comment) runs.push([comment, C.cc]);
    // merge neighbouring runs of the same colour
    return runs.reduce((a, r) => { const l = a[a.length - 1]; if (l && l[1] === r[1]) l[0] += r[0]; else a.push([...r]); return a; }, []);
  });
}

class Deck {
  constructor({ title, author, footer, data }) {
    this.pres = new pptxgen();
    this.pres.layout = "LAYOUT_WIDE";
    this.pres.theme = { headFontFace: SANS, bodyFontFace: SANS };
    this.pres.title = title; this.pres.author = author; this.pres.company = "ESGI Paris · FYC 5IW2";
    this.footer = footer; this.data = data;
    this.S = null; this.click = 0; this.step = 1; this.n = 0;
  }
  name() { return this.click ? `k${this.click}s${this.step}_${++this.n}` : `o_${++this.n}`; }
  at(k, s = 1) { this.click = k; this.step = s; }
  slide(o = {}) {
    this.S = this.pres.addSlide();
    this.S.background = { color: o.bg || C.creme };
    if (o.hidden) this.S.hidden = true;
    this.click = 0; this.step = 1; this.n = 0;
    return this.S;
  }
  text(runs, o) {
    if (typeof runs === "string" && o.nbsp !== false) runs = runs.replace(/ ([?!:;»])/g, "\u00A0$1").replace(/« /g, "«\u00A0");
    this.S.addText(runs, { isTextBox: true, margin: 0, fontFace: SANS, color: C.charbon, valign: "top",
      ...o, x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), fontSize: pt(o.size || 20), objectName: this.name(), size: undefined, nbsp: undefined });
  }
  rect(o) {
    const shape = o.r ? this.pres.shapes.ROUNDED_RECTANGLE : this.pres.shapes.RECTANGLE;
    const opts = { x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), objectName: this.name(),
      fill: o.fill ? { color: o.fill, transparency: o.alpha || 0 } : { type: "none" },
      line: o.line ? { color: o.line, width: o.lw || 1, dashType: o.dash || "solid" } : { type: "none" } };
    if (o.r) opts.rectRadius = Math.min(0.5, o.r / Math.min(o.w, o.h));
    this.S.addShape(shape, opts);
  }
  oval(o) {
    this.S.addShape(this.pres.shapes.OVAL, { x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), objectName: this.name(),
      fill: o.fill ? { color: o.fill } : { type: "none" },
      line: o.line ? { color: o.line, width: o.lw || 1 } : { type: "none" } });
  }
  line(x1, y1, x2, y2, o = {}) {
    this.S.addShape(this.pres.shapes.LINE, { x: px(Math.min(x1, x2)), y: px(Math.min(y1, y2)), w: px(Math.abs(x2 - x1) || 0.01), h: px(Math.abs(y2 - y1) || 0.01),
      flipH: x2 < x1, flipV: y2 < y1, objectName: this.name(),
      line: { color: o.color || C.charbon, width: o.lw || 2, endArrowType: o.arrow ? "triangle" : undefined, dashType: o.dash || "solid" } });
  }
  // round number badge
  num(k, x, y, d = 44, fill = C.perv) {
    this.oval({ x, y, w: d, h: d, fill });
    this.text(String(k), { x, y, w: d, h: d, size: d * 0.45, bold: true, align: "center", valign: "middle" });
  }
  chip(lang, x, y, o = {}) {
    const [label, fill] = LANG[lang];
    const w = o.w || CHIPW[lang];
    this.S.addText([{ text: o.label || label, options: { bold: true, fontSize: pt(o.size || 19) } }], {
      isTextBox: true, shape: this.pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.22,
      x: px(x), y: px(y), w: px(w), h: px(o.h || 40), margin: 0, align: "center", valign: "middle", fontFace: SANS,
      color: C.charbon, fill: { color: o.fill || fill }, line: o.noLine ? { type: "none" } : { color: C.charbon, width: 1.1 },
      objectName: this.name() });
    return w;
  }
  pill(label, x, y, w, o = {}) {
    this.text(label, { x, y, w, h: o.h || 36, size: o.size || 17, bold: o.bold !== false, align: "center", valign: "middle",
      color: o.color || C.charbon, shape: this.pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, fill: { color: o.fill || C.pervL } });
  }
  // code panel. src: string (coloured with hl) or lines of runs. Size shrinks to fit the width when needed.
  code(src, o) {
    let lines = typeof src === "string" ? hl(o.lang || "js", src) : src;
    if (o.cc) lines = lines.map(l => l.map(([t, c]) => [t, c === C.cc ? o.cc : c]));
    const padT = o.padT ?? (o.tag ? 38 : 24), padL = o.padL ?? 26, lh = o.lh || 1.3;
    const longest = Math.max(...lines.map(l => l.reduce((n, r) => n + [...r[0]].length, 0)));
    const size = Math.min(o.size || 21, (o.w - 2 * padL) / (longest * 0.6 + 0.5));
    const LH = 1.2;    // measured line pitch of Roboto Mono in PowerPoint, in em (before lineSpacingMultiple)
    const h = o.h || Math.ceil(padT + lines.length * size * LH * lh + 22);
    this.rect({ x: o.x, y: o.y, w: o.w, h, r: o.r || 16, fill: C.charbon });
    if (o.hiLine != null) this.rect({ x: o.x + 8, y: o.y + padT + o.hiLine * size * LH * lh - 2, w: o.w - 16, h: size * LH * lh + 2, r: 6, fill: o.hiColor || "3E6B52" });
    const runs = [];
    lines.forEach((ln, i) => {
      const last = i === lines.length - 1;
      if (!ln.length) runs.push({ text: " ", options: { breakLine: !last } });
      ln.forEach(([t, col], j) => runs.push({ text: t, options: { color: col || C.creme, breakLine: j === ln.length - 1 && !last } }));
    });
    this.text(runs, { x: o.x + padL, y: o.y + padT, w: o.w - 2 * padL, h: h - padT - 10, size, fontFace: MONO, lineSpacingMultiple: lh, nbsp: false });
    if (o.tag) this.chip(o.tag, o.x + 20, o.y - 20, { label: o.tagLabel, w: o.tagW, noLine: true, fill: o.tagFill, size: o.tagSize });
    return h;
  }
  // inline code run for prose
  ic(s, size = 21) { return { text: s, options: { fontFace: MONO, fontSize: pt(size) } }; }
  head(kicker, title, prog) {
    this.at(0);
    this.text(kicker.toUpperCase(), { x: 72, y: 50, w: 900, h: 24, size: 17, bold: true, color: C.gris, charSpacing: 1.5 });
    this.text(title, { x: 72, y: 82, w: 1000, h: 64, size: 46, bold: true, color: C.esgi });
    if (prog) {
      const [cur, tot] = prog;
      for (let i = 1; i <= tot; i++) {
        const x = 1280 - 72 - (tot * 16 + (tot - 1) * 8) + (i - 1) * 24;
        this.oval(i < cur ? { x, y: 52, w: 16, h: 16, fill: C.pervM } : i === cur ? { x, y: 52, w: 16, h: 16, fill: C.perv } : { x: x + 1, y: 53, w: 14, h: 14, line: C.perv, lw: 1.5 });
      }
    }
  }
  foot() {
    const c = this.click, s = this.step; this.at(0);
    this.S.addImage({ path: LOGO, x: px(72), y: px(660), w: px(30 * 382 / 288), h: px(30), altText: "Logo ESGI", objectName: this.name() });
    this.text(this.footer, { x: 126, y: 666, w: 800, h: 22, size: 15, color: C.gris });
    this.at(c, s);
  }
  titleSlide({ chap, no, title, who, titleSize = 58 }) {
    this.slide({ bg: C.perv });
    this.S.addImage({ path: BG_TITLE, x: 0, y: 0, w: px(1280), h: px(720), altText: "", objectName: this.name() });
    this.rect({ x: 1077, y: 56, w: 133, h: 102, r: 16, fill: C.blanc });
    this.S.addImage({ path: LOGO, x: px(1097), y: px(72), w: px(70 * 382 / 288), h: px(70), altText: "Logo ESGI", objectName: this.name() });
    this.text(chap, { x: 80, y: 150, w: chap.length * 10.4 + 36, h: 40, size: 18, bold: true, align: "center", valign: "middle",
      shape: this.pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, fill: { color: C.creme } });
    this.text(no, { x: 80, y: 214, w: 400, h: 104, size: 96, bold: true });
    this.text(title, { x: 80, y: 326, w: 820, h: 200, size: titleSize, bold: true, lineSpacingMultiple: 1.0 });
    this.text(who, { x: 80, y: 540, w: 600, h: 32, size: 24 });
    this.chip("elm", 80, 610); this.chip("res", 80 + 62 + 12, 610); this.chip("ts", 80 + 62 + 12 + 112 + 12, 610);
  }
  takeaways(kicker, title, items, nextLabel, nextTitle) {
    this.slide(); this.head(kicker, title);
    items.forEach((t, i) => {
      const y = 176 + i * (104 + 14);
      this.rect({ x: 72, y, w: 1136, h: 104, r: 16, fill: C.blanc });
      this.num(i + 1, 102, y + 30, 44);
      this.text(t, { x: 170, y, w: 1010, h: 104, size: 27, valign: "middle", lineSpacingMultiple: 1.1 });
    });
    this.at(1);
    this.rect({ x: 72, y: 548, w: 1136, h: 76, r: 16, fill: C.charbon });
    this.text(nextLabel, { x: 98, y: 548, w: 300, h: 76, size: 22, color: C.creme, valign: "middle" });
    this.text(nextTitle, { x: 400, y: 548, w: 782, h: 76, size: 25, bold: true, color: C.creme, align: "right", valign: "middle" });
    this.foot();
  }
  insert(title, dur, steps, note) {
    this.slide({ bg: C.charbon, hidden: true });
    this.oval({ x: 72, y: 70, w: 22, h: 22, fill: "E5533D" });
    this.text(`INSERT FACULTATIF · ÉCRAN RÉEL · ${dur}`, { x: 106, y: 66, w: 900, h: 30, size: 20, bold: true, color: C.creme, charSpacing: 1.5 });
    this.text(title, { x: 72, y: 118, w: 1136, h: 70, size: 46, bold: true, color: C.creme });
    steps.forEach((s, i) => {
      const y = 224 + i * 80;
      this.num(i + 1, 72, y, 44);
      this.text(s, { x: 136, y: y + 6, w: 1070, h: 70, size: 22, color: C.creme, lineSpacingMultiple: 1.15, nbsp: false });
    });
    this.text(note, { x: 72, y: 630, w: 1136, h: 50, size: 17, color: "BDB1A0", lineSpacingMultiple: 1.15 });
  }
  // hidden marker for a live-coding screen recorded apart (videos 2.2, 6.1 …): skipped by the slide show
  ecran(id, title, file, gestes) {
    this.slide({ bg: C.charbon, hidden: true });
    this.oval({ x: 72, y: 62, w: 22, h: 22, fill: "E5533D" });
    this.text(`ÉCRAN DE CODE ${id} · ENREGISTRÉ À PART`, { x: 106, y: 58, w: 900, h: 30, size: 20, bold: true, color: C.creme, charSpacing: 1.5 });
    this.text(title, { x: 72, y: 104, w: 1136, h: 64, size: 42, bold: true, color: C.creme });
    if (file) this.text(file, { x: 72, y: 172, w: 1136, h: 30, size: 19, color: "BDB1A0", nbsp: false });
    const n = Math.min(gestes.length, 8), step = Math.min(60, 420 / Math.max(n, 1));
    gestes.slice(0, 8).forEach((g, i) => {
      const y = 222 + i * step;
      this.num(i + 1, 72, y, 38);
      this.text(g.charAt(0).toUpperCase() + g.slice(1), { x: 128, y: y + 4, w: 1080, h: step - 6, size: 20, color: C.creme, lineSpacingMultiple: 1.1, nbsp: false });
    });
    this.text("Diapositive masquée, sautée pendant le diaporama : repère de montage. Le texte à dire est dans les notes et dans le storyboard.", { x: 72, y: 652, w: 1136, h: 40, size: 16, color: "BDB1A0" });
  }
  // speaker notes: timing header + the voice of slide `id` from the parsed script
  notes(id, how) {
    const s = this.data.slides.find(x => x.id === id);
    const mm = t => `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    const unit = s && s.kind === "ecran" ? `Écran ${id}` : `Diapositive ${id}`;
    const headLine = s ? `${id ? unit : "Carton de titre"} · ${mm(s.start)} – ${mm(s.start + s.d)}${how ? ` · ${how}` : ""}` : how;
    const voice = s && s.voice.length ? s.voice.join("\n\n") : "(pas de voix)";
    this.S.addNotes(`${headLine}\n\n${voice}`);
  }
  write(out) { return this.pres.writeFile({ fileName: out }); }
}

module.exports = { Deck, C, SANS, MONO, hl, CHIPW, px, pt };
