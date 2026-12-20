// Vidéo 5.1 · Comparaison sur six critères : diapositives PowerPoint (16:9)
// node build-deck.js <storyboard.html> <out.pptx>
// Coordinates are written in pixels of a 1280 × 720 frame (as in the storyboard), 96 px = 1 in.
// Shapes revealed on click are named k<click>s<step>_<n>; animate.py turns them into PowerPoint animations.
const pptxgen = require("pptxgenjs");
const fs = require("fs");
const path = require("path");
const [SB, OUT] = process.argv.slice(2);

const C = {
  charbon: "292521", creme: "F5EDE1", perv: "809AEF", pervM: "BCCBF3", pervL: "DCE3FB",
  esgi: "017AA4", gris: "6B645B", blanc: "FFFFFF", trait: "E3D9CA",
  elm: "A9DCC4", res: "F6B8A6", ts: "F3D27E",
  ck: "A9BBF5", cc: "A39A8E", green: "2F7A5B", red: "B4492F",
};
const SANS = "Roboto", MONO = "Roboto Mono";
const LOGO = path.join(__dirname, "esgi-logo.png");
const BG_TITLE = path.join(__dirname, "titre-fond.png");
const px = v => v / 96;          // pixels → inches
const pt = v => v * 0.75;        // pixels → points

// ---- narration from the storyboard (speaker notes) ----
const sbHtml = fs.readFileSync(SB, "utf8");
const VOICE = JSON.parse(sbHtml.match(/const VOICE = (\{.*?\});\n/s)[1]);
const unesc = t => t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.theme = { headFontFace: SANS, bodyFontFace: SANS };
pres.title = "5.1 · Comparaison sur six critères";
pres.author = "Mohed Abbas";
pres.company = "ESGI Paris · FYC 5IW2";

// ---------- build helpers ----------
let S, click = 0, step = 1, n = 0;
const name = () => (click ? `k${click}s${step}_${++n}` : `o_${++n}`);
const at = (k, s = 1) => { click = k; step = s; };

function text(runs, o) {
  S.addText(runs, { isTextBox: true, margin: 0, fontFace: SANS, color: C.charbon, valign: "top",
    ...o, x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), fontSize: pt(o.size || 20), objectName: name(), size: undefined });
}
function rect(o) {
  const shape = o.r ? pres.shapes.ROUNDED_RECTANGLE : pres.shapes.RECTANGLE;
  const opts = { x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), objectName: name(),
    fill: o.fill ? { color: o.fill } : { type: "none" },
    line: o.line ? { color: o.line, width: o.lw || 1 } : { type: "none" } };
  if (o.r) opts.rectRadius = Math.min(0.5, o.r / Math.min(o.w, o.h));
  S.addShape(shape, opts);
}
function oval(o) {
  S.addShape(pres.shapes.OVAL, { x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), objectName: name(),
    fill: o.fill ? { color: o.fill } : { type: "none" },
    line: o.line ? { color: o.line, width: o.lw || 1 } : { type: "none" } });
}
// language chip: rounded pastel box with charcoal text (and optional score)
const LANG = { elm: ["Elm", C.elm], res: ["ReScript", C.res], ts: ["TypeScript", C.ts] };
const CHIPW = { elm: 62, res: 112, ts: 130 };
const CHIPW_SCORE = { elm: 90, res: 140, ts: 158 };
function chip(lang, x, y, o = {}) {
  const [label, fill] = LANG[lang];
  const w = o.w || (o.score != null ? CHIPW_SCORE[lang] : CHIPW[lang]);
  const runs = [{ text: o.label || label, options: { bold: true, fontSize: pt(19) } }];
  if (o.score != null) runs.push({ text: `  ${o.score}`, options: { bold: true, fontSize: pt(22) } });
  S.addText(runs, { isTextBox: true, shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.22,
    x: px(x), y: px(y), w: px(w), h: px(40), margin: 0, align: "center", valign: "middle", fontFace: SANS,
    color: C.charbon, fill: { color: fill }, line: o.noLine ? { type: "none" } : { color: C.charbon, width: 1.1 },
    objectName: name() });
  return w;
}
// code panel: charcoal box + monospace text; lines = arrays of [text, colour] pairs
function code(lines, o) {
  rect({ x: o.x, y: o.y, w: o.w, h: o.h, r: o.r || 16, fill: C.charbon });
  const runs = [];
  lines.forEach((ln, i) => {
    ln.forEach(([t, col], j) => runs.push({ text: t, options: { color: col || C.creme, breakLine: j === ln.length - 1 && i < lines.length - 1 } }));
    if (!ln.length) runs.push({ text: " ", options: { breakLine: i < lines.length - 1 } });
  });
  const padT = o.padT ?? 36, padL = o.padL ?? 28;
  text(runs, { x: o.x + padL, y: o.y + padT, w: o.w - 2 * padL, h: o.h - padT - 14, size: o.size || 21,
    fontFace: MONO, lineSpacingMultiple: o.lh || 1.3, valign: "top" });
  if (o.tag) chip(o.tag, o.x + 20, o.y - 20, { label: o.tagLabel, w: o.tagW, noLine: true });
}
const K = C.ck, T = C.elm, Sx = C.ts, CM = C.cc, X = C.res;   // code colours: keyword, type, string, comment, alert
const CRIT = ["Typage", "Immuabilité", "Gestion des erreurs", "Apprentissage", "Écosystème", "Interopérabilité JS / React"];

function slide(opts = {}) {
  S = pres.addSlide();
  S.background = { color: opts.bg || C.creme };
  if (opts.hidden) S.hidden = true;
  click = 0; step = 1; n = 0;
  return S;
}
function head(kicker, title, prog) {
  at(0);
  text(kicker.toUpperCase(), { x: 72, y: 50, w: 900, h: 24, size: 17, bold: true, color: C.gris, charSpacing: 1.5 });
  text(title, { x: 72, y: 82, w: 960, h: 64, size: 48, bold: true, color: C.esgi });
  if (prog) for (let i = 1; i <= 6; i++) {
    const x = 1280 - 72 - (6 * 16 + 5 * 8) + (i - 1) * 24;
    oval(i < prog ? { x, y: 52, w: 16, h: 16, fill: C.pervM } : i === prog ? { x, y: 52, w: 16, h: 16, fill: C.perv } : { x: x + 1, y: 53, w: 14, h: 14, line: C.perv, lw: 1.5 });
  }
}
function foot() {
  const c = click; at(0);
  S.addImage({ path: LOGO, x: px(72), y: px(660), w: px(30 * 382 / 288), h: px(30), altText: "Logo ESGI", objectName: name() });
  text("5.1 · Comparaison sur six critères", { x: 126, y: 666, w: 500, h: 22, size: 15, color: C.gris });
  click = c;
}
function scores(e, r, t) {
  const y = 654; let x = 1280 - 72;
  x -= CHIPW_SCORE.ts; chip("ts", x, y, { score: t });
  x -= 10 + CHIPW_SCORE.res; chip("res", x, y, { score: r });
  x -= 10 + CHIPW_SCORE.elm; chip("elm", x, y, { score: e });
  text("NOTES", { x: x - 84, y: y + 10, w: 74, h: 22, size: 15, bold: true, color: C.gris, align: "right", charSpacing: 1.2 });
}
function notes(id, extra) {
  const v = (VOICE[id] || []).map(unesc).join("\n\n");
  S.addNotes([extra, v || "(pas de voix)"].filter(Boolean).join("\n\n"));
}
const ic = s => ({ text: s, options: { fontFace: MONO, fontSize: pt(21) } });   // inline code in prose

// =============== 0 · title ===============
slide({ bg: C.perv });
S.addImage({ path: BG_TITLE, x: 0, y: 0, w: px(1280), h: px(720), altText: "", objectName: name() });
rect({ x: 1077, y: 56, w: 133, h: 102, r: 16, fill: C.blanc });
S.addImage({ path: LOGO, x: px(1097), y: px(72), w: px(70 * 382 / 288), h: px(70), altText: "Logo ESGI", objectName: name() });
text("Chapitre 5 · Comparaison", { x: 80, y: 150, w: 262, h: 40, size: 18, bold: true, align: "center", valign: "middle",
  shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, fill: { color: C.creme } });
text("5.1", { x: 80, y: 214, w: 400, h: 104, size: 96, bold: true });
text("Comparaison sur six critères", { x: 80, y: 322, w: 780, h: 150, size: 62, bold: true, lineSpacingMultiple: 1.0 });
text("Mohed Abbas · ESGI Paris", { x: 80, y: 486, w: 600, h: 32, size: 24 });
chip("elm", 80, 610); chip("res", 80 + 62 + 12, 610); chip("ts", 80 + 62 + 12 + 112 + 12, 610);
notes(0, "Carton de titre · 5 s · sans voix");

// =============== 1 · six criteria ===============
slide(); head("5.1 · Méthode", "Six critères, une note sur 5");
[["Typage", "Que détecte le compilateur ?"], ["Immuabilité", "Peut-on modifier une donnée ?"], ["Gestion des erreurs", "Comment un échec est-il représenté ?"],
 ["Apprentissage", "Quel coût d'entrée ?"], ["Écosystème", "Bibliothèques, outils, recrutement"], ["Interopérabilité", "S'intégrer à JavaScript et React"]]
  .forEach(([t, sub], i) => {
    at(1, i + 1);
    const x = 72 + (i % 3) * (365 + 20), y = 178 + Math.floor(i / 3) * (152 + 20);
    rect({ x, y, w: 365, h: 152, r: 18, fill: C.blanc });
    oval({ x: x + 26, y: y + 50, w: 52, h: 52, fill: C.perv });
    text(String(i + 1), { x: x + 26, y: y + 50, w: 52, h: 52, size: 22, bold: true, align: "center", valign: "middle" });
    text(t, { x: x + 94, y: y + 34, w: 250, h: 34, size: 27, bold: true });
    text(sub.replace(" ?", "\u00A0?"), { x: x + 94, y: y + 72, w: 250, h: 52, size: 19, color: C.gris, lineSpacingMultiple: 1.1 });
  });
at(2); text("Notes d'équipe, pas une mesure : ce sont les arguments qui comptent.", { x: 72, y: 600, w: 1000, h: 28, size: 19, color: C.gris });
foot(); notes(1, "Diapositive 1 · 0:05 – 0:45 · clic 1 : les six cartes une à une (automatique) · clic 2 : la mention du bas");

// =============== 2 · three approaches ===============
slide(); head(`Critère 1 · ${CRIT[0]}`, "Trois approches du typage", 1);
[["elm", "Le plus strict", [{ text: "Pas de null. Une valeur absente s'écrit " }, ic("Maybe"), { text: ", et le compilateur oblige à traiter le cas." }]],
 ["res", "Strict, hérité d'OCaml", [{ text: "Pas de null : " }, ic("option"), { text: ". Inférence presque totale, très peu d'annotations." }]],
 ["ts", "Graduel", [{ text: "Des types par-dessus JavaScript, volontairement incomplets. " }, ic("any"), { text: " coupe le contrôle." }]]]
  .forEach(([l, h, body], i) => {
    at(i + 1);
    const x = 72 + i * (364 + 22);
    rect({ x, y: 178, w: 364, h: 340, r: 18, fill: C.blanc });
    chip(l, x + 30, 206);
    text(h, { x: x + 30, y: 264, w: 304, h: 36, size: 26, bold: true });
    text(body, { x: x + 30, y: 308, w: 304, h: 190, size: 23, lineSpacingMultiple: 1.25 });
  });
foot(); notes(2, "Diapositive 2 · 0:45 – 1:25 · clics : carte Elm, carte ReScript, carte TypeScript");

// =============== 3 / 3b · compiles then crashes ===============
function s3(full) {
  slide(); head(`Critère 1 · ${CRIT[0]}`, "Ça compile, et ça plante", 1);
  code([[["const", K], [" taches: "], ["Tache", T], ["[] = [];"]],
        [["const", K], [" premiere = taches["], ["0", Sx], ["];     "], ["// type : Tache", CM]],
        [["premiere.titre.toUpperCase();   "], ["// compile… puis plante", X]]],
       { x: 72, y: 186, w: 1136, h: 190, size: 25, lh: 1.35, padT: 40, tag: "ts", tagLabel: "TypeScript · mode strict", tagW: 270 });
  if (full) {
    at(1);
    code([[["List.head taches   "], ["-- Maybe Tache", CM]]], { x: 72, y: 430, w: 557, h: 96, size: 19, padT: 38, padL: 24, tag: "elm" });
    code([[["taches->Array.get("], ["0", Sx], [")  "], ["// option<tache>", CM]]], { x: 651, y: 430, w: 557, h: 96, size: 19, padT: 38, padL: 24, tag: "res" });
    at(2); scores(5, 5, 4);
  }
  foot();
}
s3(false); notes(3, "Diapositive 3 · 1:25 – 1:37 · le code TypeScript seul · puis coupe vers l'insert A");

// =============== insert A (hidden marker) ===============
function insert(letter, title, dur, steps, note) {
  slide({ bg: C.charbon, hidden: true });
  oval({ x: 72, y: 70, w: 22, h: 22, fill: "E5533D" });
  text(`INSERT ${letter} · ÉCRAN RÉEL · ${dur}`, { x: 106, y: 66, w: 900, h: 30, size: 20, bold: true, color: C.creme, charSpacing: 1.5 });
  text(title, { x: 72, y: 118, w: 1136, h: 70, size: 48, bold: true, color: C.creme });
  steps.forEach((s, i) => {
    const y = 224 + i * 74;
    oval({ x: 72, y, w: 44, h: 44, fill: C.perv });
    text(String(i + 1), { x: 72, y, w: 44, h: 44, size: 20, bold: true, align: "center", valign: "middle" });
    text(s, { x: 136, y: y + 6, w: 1070, h: 64, size: 22, color: C.creme, lineSpacingMultiple: 1.15 });
  });
  text(note, { x: 72, y: 640, w: 1136, h: 50, size: 17, color: "BDB1A0", lineSpacingMultiple: 1.15 });
}
insert("A", "Playground TypeScript", "~20 s", [
  "Le même code dans le Playground, mode strict : rien n'est souligné.",
  "Survol de premiere : l'infobulle affiche const premiere: Tache.",
  "Clic sur Run : l'onglet Logs affiche « Cannot read properties of undefined (reading 'titre') ».",
  "Deux secondes sur l'erreur, puis retour à la diapositive suivante.",
], "Diapositive masquée, sautée pendant le diaporama : repère de montage. L'enregistrement d'écran se place ici. Code et pas-à-pas : scripts/5.1-demos/README.md");
notes("A", "INSERT A · 1:37 – 1:57 · écran réel, enregistré à part");

s3(true); notes("3b", "Diapositive 3, après l'insert · 1:57 – 2:32 · clic 1 : équivalents Elm et ReScript · clic 2 : les notes");

// =============== 4 · immutability code ===============
slide(); head(`Critère 2 · ${CRIT[1]}`, "Marquer une tâche comme faite", 2);
const p4 = [
  ["elm", [[["basculer : "], ["Tache", T], [" -> "], ["Tache", T]], [["basculer t ="]], [["  { t | statut = "], ["Faite", T], [" }"]], [], [["-- aucune syntaxe", CM]], [["-- pour modifier", CM]]]],
  ["res", [[["let", K], [" basculer = t =>"]], [["  {...t, statut: "], ["Faite", T], ["}"]], [], [["taches->Array.push(t)"]], [["// compile :", X]], [["// tableau JavaScript", X]]]],
  ["ts", [[["const", K], [" basculer = (t: "], ["Tache", T], [") =>"]], [["  ({ ...t, statut: "], ["\"faite\"", Sx], [" });"]], [], [["taches.push(t);"]], [["// compile, même", X]], [["// avec const", X]]]],
];
p4.forEach(([l, lines], i) => { at(i + 1); code(lines, { x: 72 + i * (367 + 18), y: 196, w: 367, h: 400, size: 17, padT: 40, padL: 20, lh: 1.45, tag: l }); });
foot(); notes(4, "Diapositive 4 · 2:32 – 3:27 · clics : panneau Elm, panneau ReScript, panneau TypeScript");

// =============== 5 · statement ===============
slide(); head(`Critère 2 · ${CRIT[1]}`, "Une confusion fréquente", 2);
rect({ x: 72, y: 178, w: 1136, h: 330, r: 24, fill: C.pervL });
text("L'immuabilité apporte la fiabilité, pas la vitesse.", { x: 136, y: 230, w: 1008, h: 130, size: 50, bold: true, lineSpacingMultiple: 1.05 });
text("Aucune fonction ne peut modifier vos données dans votre dos. La vitesse, elle, vient du code généré.", { x: 136, y: 380, w: 1008, h: 90, size: 26, color: "3B3530", lineSpacingMultiple: 1.2 });
at(1); scores(5, 4, 2);
foot(); notes(5, "Diapositive 5 · 3:27 – 3:47 · clic : les notes");

// =============== 6 · parsing input ===============
slide(); head(`Critère 3 · ${CRIT[2]}`, "Convertir une saisie en nombre", 3);
[["elm", "String.toInt saisie", "Maybe Int", "Échec explicite, à traiter"],
 ["res", "Int.fromString(saisie)", "option<int>", "Échec explicite, à traiter"],
 ["ts", "parseInt(saisie)", "number", "NaN si invalide, sans avertissement"]].forEach(([l, c, t, sub], i) => {
  at(i + 1);
  const y = 182 + i * 114;
  chip(l, 72, y + 21);
  code([[[c]]], { x: 240, y, w: 620, h: 82, size: 24, padT: 24, padL: 26, r: 14 });
  rect({ x: 878, y, w: 330, h: 82, r: 12, fill: C.blanc });
  text(t, { x: 896, y: y + 12, w: 300, h: 28, size: 20, fontFace: MONO });
  text(sub, { x: 896, y: y + 44, w: 300, h: 24, size: 16, color: C.gris });
  if (i === 2) text("Et les exceptions de JavaScript n'apparaissent jamais dans le type d'une fonction.", { x: 72, y: 604, w: 1000, h: 28, size: 19, color: C.gris });
});
foot(); notes(6, "Diapositive 6 · 3:47 – 4:27 · clics : ligne Elm, ligne ReScript, ligne TypeScript (avec la phrase du bas)");

// =============== 7 / 7b · forgotten case ===============
function s7(full) {
  slide(); head(`Critère 3 · ${CRIT[2]}`, "Le statut « Archivée » oublié", 3);
  [[1, [{ text: "On ajoute " }, ic("Archivee"), { text: " au type " }, ic("Statut")]],
   [2, [{ text: "On oublie de le traiter dans " }, ic("libelle")]]].forEach(([k, runs], i) => {
    const x = 72 + i * (559 + 18);
    rect({ x, y: 178, w: 559, h: 72, r: 14, fill: C.blanc });
    oval({ x: x + 20, y: 194, w: 40, h: 40, fill: C.perv });
    text(String(k), { x: x + 20, y: 194, w: 40, h: 40, size: 19, bold: true, align: "center", valign: "middle" });
    text(runs.map(r => ({ text: r.text, options: { ...(r.options || {}), fontSize: pt(r.options ? 21 : 23) } })), { x: x + 74, y: 196, w: 470, h: 36, size: 23, valign: "middle" });
  });
  if (!full) {
    rect({ x: 72, y: 276, w: 1136, h: 230, r: 24, fill: C.pervL });
    text("Que dit le compilateur\u00A0?", { x: 136, y: 330, w: 1008, h: 64, size: 50, bold: true });
    text("La même modification, dans les trois langages, en direct.", { x: 136, y: 410, w: 1008, h: 36, size: 24, color: "3B3530" });
  } else {
    [["elm", [["Missing possibilities include:", X], [" Archivee"]], "Bloque", "Refuse de compiler"],
     ["res", [["Warning number 8", Sx], [" · for example: | Archivee"]], "Prévient", "Compile quand même"],
     ["ts", [["TS2366", X], [" · en mode strict seulement"]], "Dépend de la configuration", "Sinon : « undefined » à l'écran"]]
      .forEach(([l, msg, v, sub], i) => {
        at(i + 1);
        const y = 276 + i * 100;
        chip(l, 72, y + 20);
        code([msg], { x: 240, y: y + 4, w: 650, h: 72, size: 19, padT: 22, padL: 20, r: 12 });
        rect({ x: 908, y, w: 300, h: 80, r: 12, fill: C.blanc });
        text(v, { x: 926, y: y + 12, w: 270, h: 28, size: 20, bold: false });
        text(sub, { x: 926, y: y + 44, w: 270, h: 24, size: 16, color: C.gris });
      });
    at(4); scores(5, 4, 3);
  }
  foot();
}
s7(false); notes(7, "Diapositive 7 · 4:27 – 4:39 · la situation et la question · puis coupe vers l'insert B");

insert("B", "Les trois compilateurs", "~45 s · trois prises", [
  "Elm : décommenter | Archivee dans Statut.elm, lancer npx elm make src/Statut.elm --output=/dev/null → MISSING PATTERNS.",
  "ReScript : décommenter | Archivee dans Statut.res, lancer npx rescript → compile, Warning number 8.",
  "TypeScript : ajouter | \"archivee\" à l'union, lancer npx tsc → aucun message.",
  "Passer \"strict\" à true dans tsconfig.json, relancer npx tsc → error TS2366.",
], "Diapositive masquée, sautée pendant le diaporama : repère de montage. Les trois prises se placent ici. Code et pas-à-pas : scripts/5.1-demos/README.md");
notes("B", "INSERT B · 4:39 – 5:24 · écran réel, trois prises montées bout à bout");

s7(true); notes("7b", "Diapositive 7, après l'insert · 5:24 – 5:44 · clics : ligne Elm, ligne ReScript, ligne TypeScript, les notes");

// =============== 8 · learning cost ===============
slide(); head(`Critère 4 · ${CRIT[3]}`, "Le coût d'entrée pour un développeur JS", 4);
const LIST = (items, sign, col) => items.map((t, i) => ({ text: `${sign}  `, options: { bold: true, color: col } })).flatMap((m, i) => [m, { text: items[i], options: { breakLine: i < items.length - 1 } }]);
[["elm", ["Petit langage", "Messages d'erreur très clairs"], ["Tout est nouveau", "Décodeurs JSON, ports", "Aucune échappatoire"]],
 ["res", ["Syntaxe proche de JavaScript"], ["Concepts d'OCaml", "Bindings à écrire", "Moins de ressources"]],
 ["ts", ["Opérationnel le premier jour"], ["Génériques avancés", "Style fonctionnel non imposé"]]].forEach(([l, plus, minus], i) => {
  at(i + 1);
  const x = 72 + i * (364 + 22);
  rect({ x, y: 178, w: 364, h: 390, r: 18, fill: C.blanc });
  chip(l, x + 30, 204);
  text("FACILE", { x: x + 30, y: 264, w: 300, h: 22, size: 16, bold: true, color: C.gris, charSpacing: 1.2 });
  text(LIST(plus, "+", C.green), { x: x + 30, y: 292, w: 310, h: 70, size: 21, lineSpacingMultiple: 1.2 });
  text("DIFFICILE", { x: x + 30, y: 378, w: 300, h: 22, size: 16, bold: true, color: C.gris, charSpacing: 1.2 });
  text(LIST(minus, "–", C.red), { x: x + 30, y: 406, w: 310, h: 140, size: 21, lineSpacingMultiple: 1.2 });
});
at(4); scores(2, 3, 4);
foot(); notes(8, "Diapositive 8 · 5:44 – 6:54 · clics : colonne Elm, ReScript, TypeScript, puis les notes");

// =============== 9 · ecosystem ===============
slide(); head(`Critère 5 · ${CRIT[4]}`, "Trois situations très différentes", 5);
[["elm", ["Catalogue réduit, cohérent", "Documentation excellente", "elm-format, elm-test,\velm-review", "Sinon : passer par JavaScript"]],
 ["res", ["Tout npm, via des bindings", "Bindings React officiels", "Communauté plus petite", "Mais active"]],
 ["ts", ["Types pour presque tout npm", "Angular, React, Vue, Node", "Support natif des éditeurs", "Le plus simple à recruter"]]].forEach(([l, items], i) => {
  at(i + 1);
  const x = 72 + i * (364 + 22);
  rect({ x, y: 178, w: 364, h: 330, r: 18, fill: C.blanc });
  chip(l, x + 30, 204);
  S.addText(items.flatMap((t, j) => {
    const [a, b] = t.split("\v");   // \v = soft line break inside one bullet
    const last = { breakLine: j < items.length - 1 };
    return b ? [{ text: a, options: { bullet: { indent: 18 } } }, { text: b, options: { softBreakBefore: true, ...last } }]
             : [{ text: a, options: { bullet: { indent: 18 }, ...last } }];
  }),
    { isTextBox: true, margin: 0, x: px(x + 30), y: px(266), w: px(314), h: px(220), fontFace: SANS, fontSize: pt(21), color: C.charbon,
      valign: "top", paraSpaceAfter: 6, objectName: name() });
});
at(4); text("Un écosystème ne se rattrape pas par la qualité du langage.", { x: 72, y: 598, w: 760, h: 30, size: 19, bold: true });
scores(2, 4, 5);
foot(); notes(9, "Diapositive 9 · 6:54 – 8:14 · clics : carte Elm, ReScript, TypeScript, puis les notes et la phrase du bas");

// =============== 10 · interop ===============
slide(); head(`Critère 6 · ${CRIT[5]}`, "Parler à JavaScript", 6);
at(1); code([[["port", K], [" sauvegarder : "], ["String", T], [" -> "], ["Cmd", T], [" msg   "], ["-- un message, jamais un appel direct", CM]]], { x: 72, y: 188, w: 1136, h: 92, size: 21, padT: 36, padL: 24, tag: "elm" });
at(2); code([[["@module("], ["\"date-fns\"", Sx], [")"]], [["external", K], [" format: ("], ["Date.t", T], [", "], ["string", T], [") => "], ["string", T], [" = "], ["\"format\"", Sx]]], { x: 72, y: 318, w: 1136, h: 124, size: 21, padT: 36, padL: 24, tag: "res" });
at(3); code([[["// tsconfig.json : \"allowJs\": true", CM]], [["// .js et .ts cohabitent : migration fichier par fichier", CM]]], { x: 72, y: 480, w: 1136, h: 124, size: 21, padT: 36, padL: 24, tag: "ts" });
at(4); scores(2, 5, 5);
foot(); notes(10, "Diapositive 10 · 8:14 – 9:24 · clics : Elm, ReScript, TypeScript, puis les notes");

// =============== 11 · summary table ===============
slide(); head("5.1 · Synthèse", "Les six notes réunies");
const HEAT = { 5: "809AEF", 4: "A9BBF5", 3: "C9D4F8", 2: "E6EBFB" };
const TX = 72, LW = 390, NW = 140, G = 6, RH = 52, TY = 228;
const colX = j => TX + LW + G + j * (NW + G);
["elm", "res", "ts"].forEach((l, j) => chip(l, colX(j) + (NW - CHIPW[l]) / 2, 176));
[["Typage", 5, 5, 4], ["Immuabilité", 5, 4, 2], ["Gestion des erreurs", 5, 4, 3], ["Apprentissage", 2, 3, 4], ["Écosystème", 2, 4, 5], ["Interopérabilité JS / React", 2, 5, 5]]
  .forEach(([lab, ...v], i) => {
    const y = TY + i * (RH + G);
    rect({ x: TX, y, w: LW, h: RH, r: 10, fill: C.blanc });
    text(lab, { x: TX + 18, y, w: LW - 30, h: RH, size: 23, valign: "middle" });
    v.forEach((n, j) => { rect({ x: colX(j), y, w: NW, h: RH, r: 10, fill: HEAT[n] }); text(String(n), { x: colX(j), y, w: NW, h: RH, size: 26, bold: true, align: "center", valign: "middle" }); });
  });
const GX = colX(3) + 18;
[["Garanties", "Elm en tête", 0], ["Adoption", "TypeScript devant", 3]].forEach(([t, sub, r0], k) => {
  at(k + 1);
  const y = TY + r0 * (RH + G);
  rect({ x: GX, y, w: 4, h: 3 * RH + 2 * G, fill: C.charbon });
  text(t, { x: GX + 22, y: y + 44, w: 240, h: 34, size: 25, bold: true });
  text(sub, { x: GX + 22, y: y + 80, w: 240, h: 28, size: 19, color: C.gris });
});
at(3); rect({ x: colX(1) - 8, y: 168, w: NW + 16, h: TY + 6 * (RH + G) - G - 168 + 8, r: 14, line: C.charbon, lw: 3 });
foot(); notes(11, "Diapositive 11 · 9:24 – 9:54 · clics : « Garanties », « Adoption », la colonne ReScript");

// =============== 12 · takeaways ===============
slide(); head("5.1 · À retenir", "Aucun langage ne gagne partout");
[["elm", "mène sur les garanties."], ["ts", "mène sur l'adoption."], ["res", "n'est jamais dernier : c'est le compromis."]].forEach(([l, t], i) => {
  const y = 178 + i * (96 + 16);
  rect({ x: 72, y, w: 1136, h: 96, r: 16, fill: C.blanc });
  chip(l, 102, y + 28);
  text(t, { x: 102 + CHIPW[l] + 22, y: y + 26, w: 900, h: 44, size: 31, valign: "middle" });
});
at(1);
rect({ x: 72, y: 550, w: 1136, h: 74, r: 16, fill: C.charbon });
text("Vidéo suivante", { x: 98, y: 550, w: 300, h: 74, size: 22, color: C.creme, valign: "middle" });
text("5.2 · Quel langage pour quel projet ?", { x: 600, y: 550, w: 582, h: 74, size: 26, bold: true, color: C.creme, align: "right", valign: "middle" });
foot(); notes(12, "Diapositive 12 · 9:54 – 10:14 · clic : le bandeau de la vidéo suivante");

pres.writeFile({ fileName: OUT }).then(f => console.log("wrote", f));
