// One-page graphic charter proposal for the FYC project (16:9)
const pptxgen = require("pptxgenjs");
const path = require("path");
const OUT = process.argv[2];
const LOGO = path.join(__dirname, "esgi-logo.png");

const K = {
  charbon: "292521", creme: "F5EDE1", pervenche: "809AEF", pervencheClair: "DCE3FB",
  esgi: "017AA4", blanc: "FFFFFF", gris: "6B645B",
  elm: "A9DCC4", rescript: "F6B8A6", ts: "F3D27E",
};
const HEAD = "Roboto", BODY = "Roboto Serif", MONO = "Roboto Mono";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
pres.title = "Proposition de charte graphique FYC";
const s = pres.addSlide();
s.background = { color: K.creme };

const T = (text, o) => s.addText(text, { isTextBox: true, margin: 0, fontFace: HEAD, color: K.charbon, valign: "top", ...o });

// ---- header ----
T("Proposition de charte graphique", { x: 0.5, y: 0.38, w: 9, h: 0.6, fontSize: 30, bold: true });
T("Projet FYC · Programmation fonctionnelle appliquée au Web avec Elm, ReScript et TypeScript", { x: 0.5, y: 1.0, w: 9.5, h: 0.35, fontSize: 13, color: K.gris });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 11.05, y: 0.3, w: 1.78, h: 1.1, rectRadius: 0.08, fill: { color: K.blanc }, line: { type: "none" } });
s.addImage({ path: LOGO, x: 11.2, y: 0.39, w: 1.48, h: 1.116 * 0.84, altText: "Logo ESGI" });

// ---- swatches ----
const sw = [
  ["Charbon", K.charbon, K.creme, "Texte, fonds sombres\n(titres de vidéos)", false],
  ["Crème", K.creme, K.charbon, "Fond principal\n(poster, diapositives)", true],
  ["Pervenche", K.pervenche, K.charbon, "Formes, accents,\nsurlignage", false],
  ["Bleu ESGI", K.esgi, K.blanc, "Logo, titres,\nliens", false],
  ["Blanc", K.blanc, K.charbon, "Cartes, encadrés,\nblocs de contenu", true],
];
const SX = 0.5, SY = 1.65, SW = 1.2, SG = 0.12, SH = 3.05;
sw.forEach(([name, fill, txt, role, outline], i) => {
  const x = SX + i * (SW + SG);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y: SY, w: SW, h: SH, rectRadius: 0.1, fill: { color: fill },
    line: outline ? { color: "BDB4A6", width: 1 } : { type: "none" }, objectName: `swatch-${name}`,
  });
  T(name, { x: x + 0.12, y: SY + 0.15, w: SW - 0.2, h: 0.32, fontSize: 13, bold: true, color: txt });
  T(`#${fill}`, { x: x + 0.12, y: SY + 0.48, w: SW - 0.2, h: 0.25, fontSize: 10, fontFace: MONO, color: txt });
  T(role, { x, y: SY + SH + 0.1, w: SW + 0.05, h: 0.5, fontSize: 9.5, color: K.gris, fontFace: HEAD });
});
// ESGI marker on the ESGI swatch
T("Couleur officielle", { x: SX + 3 * (SW + SG) + 0.12, y: SY + SH - 0.45, w: SW - 0.2, h: 0.3, fontSize: 9, color: K.blanc, italic: true });

// ---- languages + type ----
const LY = 5.5;
T("Couleurs des langages", { x: 0.5, y: LY, w: 4, h: 0.3, fontSize: 13, bold: true });
[["Elm", K.elm], ["ReScript", K.rescript], ["TypeScript", K.ts]].forEach(([n, c], i) => {
  const x = 0.5 + i * 1.62;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: LY + 0.38, w: 1.5, h: 0.42, rectRadius: 0.08, fill: { color: c }, line: { color: K.charbon, width: 0.75 } });
  T(`${n}  #${c}`, { x, y: LY + 0.38, w: 1.5, h: 0.42, fontSize: 10, bold: true, color: K.charbon, align: "center", valign: "middle" });
});
T("Toujours accompagnées du nom du langage, jamais la couleur seule.", { x: 0.5, y: LY + 0.88, w: 5, h: 0.28, fontSize: 9.5, color: K.gris });

T([
  { text: "Typographie  ", options: { bold: true, fontSize: 13, breakLine: true } },
  { text: "Roboto", options: { bold: true, fontSize: 11 } }, { text: " titres   ", options: { fontSize: 11 } },
  { text: "Roboto Serif", options: { fontFace: BODY, fontSize: 11 } }, { text: " texte   ", options: { fontSize: 11 } },
  { text: "Roboto Mono", options: { fontFace: MONO, fontSize: 11 } }, { text: " code", options: { fontSize: 11 } },
], { x: 0.5, y: 6.7, w: 6.5, h: 0.65 });

// ---- preview 1 : video title slide ----
const PX = 7.45, PW = 5.38, PH = PW * 9 / 16;
let py = 1.65;
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX, y: py, w: PW, h: PH, rectRadius: 0.08, fill: { color: K.charbon }, line: { type: "none" }, objectName: "preview-title" });
s.addShape(pres.shapes.OVAL, { x: PX + PW - 1.75, y: py + PH - 1.95, w: 1.45, h: 1.45, fill: { color: K.pervenche }, line: { type: "none" }, objectName: "preview-shape" });
T("λ", { x: PX + PW - 1.75, y: py + PH - 1.95, w: 1.45, h: 1.45, fontSize: 54, bold: true, color: K.charbon, align: "center", valign: "middle" });
T("Chapitre 3 · ReScript", { x: PX + 0.35, y: py + 0.85, w: 4, h: 0.3, fontSize: 12, bold: true, color: K.pervenche });
T("Le typage d'OCaml dans le navigateur", { x: PX + 0.35, y: py + 1.18, w: 3.6, h: 0.95, fontSize: 22, bold: true, color: K.creme });
T("Vidéo 3.1 · 8 min · Groupe FYC, ESGI Paris", { x: PX + 0.35, y: py + PH - 0.5, w: 3.6, h: 0.28, fontSize: 9, color: "CFC6B8" });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX + 0.35, y: py + 0.28, w: 0.62, h: 0.44, rectRadius: 0.05, fill: { color: K.blanc }, line: { type: "none" } });
s.addImage({ path: LOGO, x: PX + 0.39, y: py + 0.31, w: 0.54, h: 0.54 * 288 / 382, altText: "Logo ESGI" });
T("Titre de vidéo", { x: PX, y: py + PH + 0.04, w: 3, h: 0.25, fontSize: 9, color: K.gris });

// ---- preview 2 : content slide ----
py = 1.65 + PH + 0.42;
const P2H = 7.25 - py;
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX, y: py, w: PW, h: P2H, rectRadius: 0.08, fill: { color: K.blanc }, line: { color: "BDB4A6", width: 1 }, objectName: "preview-content" });
T("Les fonctions pures", { x: PX + 0.3, y: py + 0.2, w: 3, h: 0.4, fontSize: 17, bold: true, color: K.esgi });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX + PW - 1.35, y: py + 0.24, w: 1.1, h: 0.3, rectRadius: 0.06, fill: { color: K.ts }, line: { color: K.charbon, width: 0.75 } });
T("TypeScript", { x: PX + PW - 1.35, y: py + 0.24, w: 1.1, h: 0.3, fontSize: 9, bold: true, color: K.charbon, align: "center", valign: "middle" });
T("Même entrée, même sortie, aucun effet de bord.", { x: PX + 0.3, y: py + 0.66, w: 2.55, h: 0.6, fontSize: 10.5, fontFace: BODY });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX + 2.95, y: py + 0.66, w: PW - 3.25, h: 0.72, rectRadius: 0.06, fill: { color: K.charbon }, line: { type: "none" } });
T([
  { text: "const ", options: { color: K.pervenche, breakLine: false } },
  { text: "add = (a, b) =>", options: { color: K.creme, breakLine: true } },
  { text: "  a + b;", options: { color: K.creme } },
], { x: PX + 3.07, y: py + 0.74, w: PW - 3.45, h: 0.6, fontSize: 9.5, fontFace: MONO });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: PX + 0.3, y: py + P2H - 0.62, w: PW - 0.6, h: 0.42, rectRadius: 0.06, fill: { color: K.pervencheClair }, line: { color: K.charbon, width: 1 } });
T([
  { text: "Attention : ", options: { bold: true } },
  { text: "la pureté apporte la fiabilité, pas la vitesse." },
], { x: PX + 0.45, y: py + P2H - 0.62, w: PW - 0.8, h: 0.42, fontSize: 10, valign: "middle" });
T("Diapositive de contenu", { x: PX, y: 7.27, w: 3, h: 0.2, fontSize: 9, color: K.gris });

s.addNotes("Contrastes (WCAG) : charbon sur crème 13,1:1 ; charbon sur pervenche 5,6:1 ; bleu ESGI sur blanc 4,9:1, sur crème 4,2:1 (titres uniquement). La pervenche ne sert jamais de couleur de texte sur fond clair (2,3:1).");

pres.writeFile({ fileName: OUT }).then(() => console.log("wrote", OUT));
