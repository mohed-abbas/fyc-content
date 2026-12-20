// FYC poster — A1 landscape (84.1 x 59.4 cm = 33.11 x 23.39 in)
const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require(process.env.PPTX_SKILL + "/scripts/apply_theme.js");

const OUT = process.argv[2] || "poster.pptx";

const THEME = {
  name: "FYC ESGI",
  headFontFace: "Roboto",
  bodyFontFace: "Roboto Serif",
  colors: {
    dk1: "1B2433", lt1: "FFFFFF", dk2: "16294A", lt2: "F1F5F9",
    accent1: "0096C7", accent2: "16294A", accent3: "60B5CC",
    accent4: "E6484F", accent5: "3178C6", accent6: "9CCDE6",
    hlink: "0096C7", folHlink: "16294A",
  },
};
const HEX = THEME.colors;
const HEAD = "Roboto", BODY = "Roboto Serif", MONO = "Roboto Mono";

const pres = new pptxgen();
pres.defineLayout({ name: "A1_LANDSCAPE", width: 33.11, height: 23.39 });
pres.layout = "A1_LANDSCAPE";
pres.theme = { headFontFace: HEAD, bodyFontFace: BODY };
pres.title = "Poster FYC : Elm, ReScript ou TypeScript";
const C = pres.SchemeColor;
const slide = pres.addSlide();
slide.background = { color: HEX.lt2 };

// ---------- geometry ----------
const W = 33.11, H = 23.39, M = 0.7, GAP = 0.6;
const HEADER_H = 3.75;
const TOP = HEADER_H + 0.5;
const COL1 = { x: M, w: 8.6 };
const COL2 = { x: M + 8.6 + GAP, w: 13.3 };
const COL3 = { x: COL2.x + 13.3 + GAP, w: W - M - (COL2.x + 13.3 + GAP) };
const BOTTOM_ROW_Y = 19.45;
const MAIN_BOTTOM = BOTTOM_ROW_Y - GAP;
const PAD = 0.4;
const TITLE_H = 0.98;

const BODY_PT = 22, SMALL_PT = 20, REF_PT = 18;

function card(name, num, title, x, y, w, h) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.18, fill: { color: C.background1 },
    line: { color: "D5DEE8", width: 1.25 }, objectName: `card-${name}`,
  });
  slide.addShape(pres.shapes.OVAL, {
    x: x + PAD, y: y + PAD + 0.05, w: 0.66, h: 0.66,
    fill: { color: C.accent1 }, line: { type: "none" }, objectName: `num-${name}`,
  });
  slide.addText(String(num), {
    x: x + PAD, y: y + PAD + 0.05, w: 0.66, h: 0.66, isTextBox: true, margin: 0,
    fontFace: HEAD, fontSize: 26, bold: true, color: C.background1, align: "center", valign: "middle",
    objectName: `num-text-${name}`,
  });
  slide.addText(title, {
    x: x + PAD + 0.9, y: y + PAD - 0.05, w: w - 2 * PAD - 0.9, h: 0.86, isTextBox: true, margin: 0,
    fontFace: HEAD, fontSize: 36, bold: true, color: C.text2, valign: "middle", objectName: `title-${name}`,
  });
  return { x: x + PAD, y: y + PAD + TITLE_H, w: w - 2 * PAD, h: h - 2 * PAD - TITLE_H };
}

const body = (extra = {}) => ({
  isTextBox: true, margin: 0, fontFace: BODY, fontSize: BODY_PT, color: C.text1,
  valign: "top", lineSpacingMultiple: 1.12, ...extra,
});

// ---------- header ----------
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: W, h: HEADER_H, fill: { color: C.text2 }, line: { type: "none" }, objectName: "header-band",
});
slide.addText("Elm, ReScript ou TypeScript : quel langage fonctionnel pour quel projet front-end ?", {
  x: M, y: 0.3, w: 26.6, h: 2.45, isTextBox: true, margin: 0,
  fontFace: HEAD, fontSize: 78, bold: true, color: C.background1, valign: "middle",
  lineSpacingMultiple: 0.95, objectName: "poster-title",
});
slide.addText([
  { text: "[Prénom NOM] · [Prénom NOM] · [Prénom NOM] · [Prénom NOM]", options: { bold: true } },
  { text: "   —   4A [filière], ESGI Paris   ·   [adresse@esgi.fr]", options: {} },
], {
  x: M, y: 2.85, w: 26.6, h: 0.65, isTextBox: true, margin: 0,
  fontFace: HEAD, fontSize: 28, color: "CFE6F2", valign: "middle", objectName: "authors",
});
// logo slot (replace with the real ESGI logo)
slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: W - M - 4.6, y: 0.62, w: 4.6, h: 2.5, rectRadius: 0.15,
  fill: { color: C.background1 }, line: { color: "CFE6F2", width: 1.5, dashType: "dash" },
  objectName: "logo-slot-header",
});
slide.addText("Logo ESGI\n(à insérer)", {
  x: W - M - 4.6, y: 0.62, w: 4.6, h: 2.5, isTextBox: true, margin: 0,
  fontFace: HEAD, fontSize: 24, color: "6B7A8F", align: "center", valign: "middle", objectName: "logo-slot-header-text",
});

// ---------- column 1 : Introduction ----------
const INTRO_H = 8.55;
let a = card("intro", 1, "Introduction", COL1.x, TOP, COL1.w, INTRO_H);
slide.addText([
  { text: "Le JavaScript laisse passer jusqu'à l'exécution des erreurs qu'un compilateur aurait pu bloquer : la valeur null oubliée, l'objet modifié par erreur, le cas non traité.", options: { breakLine: true, paraSpaceAfter: 12 } },
  { text: "La programmation fonctionnelle typée répond par des données immuables, des fonctions pures et un compilateur qui refuse le code incomplet. Trois langages l'appliquent dans le navigateur, avec des compromis très différents.", options: { breakLine: true, paraSpaceAfter: 12 } },
  { text: "Notre cours, destiné à des développeurs web qui connaissent déjà JavaScript, ne désigne pas de gagnant. À la fin, l'apprenant sait :", options: { breakLine: true, paraSpaceAfter: 6 } },
  { text: "écrire un même composant dans les trois langages ;", options: { bullet: { indent: 18 }, breakLine: true } },
  { text: "lire et corriger les erreurs de chaque compilateur ;", options: { bullet: { indent: 18 }, breakLine: true } },
  { text: "justifier le choix d'un langage selon le projet et l'équipe.", options: { bullet: { indent: 18 } } },
], body({ ...a, objectName: "intro-text" }));

// ---------- column 1 : Plan du cours ----------
const PLAN_Y = TOP + INTRO_H + GAP;
a = card("plan", 2, "Plan du cours", COL1.x, PLAN_Y, COL1.w, H - M - PLAN_Y);
const chapters = [
  ["Les bases fonctionnelles", "Fonctions pures, immutabilité, types algébriques : le vocabulaire commun aux trois langages."],
  ["Elm", "L'architecture Model, Update, View et un compilateur qui ne laisse passer aucun cas oublié."],
  ["ReScript", "Le système de types d'OCaml, compilé en JavaScript lisible et branché sur React."],
  ["TypeScript fonctionnel", "Mode strict, unions discriminées et immutabilité par discipline plutôt que par contrainte."],
  ["Comparaison", "Six critères et un cas pratique commun pour décider en connaissance de cause."],
];
const ROW_H = 1.43;
chapters.forEach(([t, d], i) => {
  const y = a.y + i * ROW_H;
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: a.x, y: y + 0.05, w: 0.7, h: 0.7, rectRadius: 0.1,
    fill: { color: C.text2 }, line: { type: "none" }, objectName: `chapter-badge-${i + 1}`,
  });
  slide.addText(String(i + 1), {
    x: a.x, y: y + 0.05, w: 0.7, h: 0.7, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 24, bold: true,
    color: C.background1, align: "center", valign: "middle", objectName: `chapter-num-${i + 1}`,
  });
  slide.addText([
    { text: t, options: { fontFace: HEAD, bold: true, color: C.text2, breakLine: true } },
    { text: d, options: { fontSize: SMALL_PT } },
  ], body({ x: a.x + 0.95, y, w: a.w - 0.95, h: ROW_H, lineSpacingMultiple: 1.05, objectName: `chapter-${i + 1}` }));
});
const notionsY = a.y + chapters.length * ROW_H + 0.15;
slide.addText([
  { text: "Notions clés : ", options: { fontFace: HEAD, bold: true, color: C.accent1 } },
  { text: "fonction pure · immutabilité · Maybe / option · pattern matching · inférence de types" },
], body({ x: a.x, y: notionsY, w: a.w, h: a.y + a.h - notionsY, fontSize: SMALL_PT, objectName: "key-notions" }));

// ---------- column 2 : Cas pratique ----------
const CASE_H = 7.75;
a = card("case", 3, "Cas pratique : une Todo List, trois fois", COL2.x, TOP, COL2.w, CASE_H);
const listW = (a.w - 0.5) / 3;
const lists = [
  ["Trois fonctionnalités", ["Ajouter une tâche", "Supprimer une tâche", "Marquer comme terminée"]],
  ["Six points comparés", ["Lignes de code", "Lisibilité", "Simplicité de syntaxe"]],
  [" ", ["Messages d'erreur", "Gestion de l'état", "Maintenance"]],
];
lists.forEach(([head, items], i) => {
  slide.addText([
    { text: head, options: { fontFace: HEAD, bold: true, color: C.accent1, breakLine: true, paraSpaceAfter: 4 } },
    ...items.map((it, j) => ({ text: it, options: { bullet: { indent: 18 }, breakLine: j < items.length - 1 } })),
  ], body({ x: a.x + i * (listW + 0.25), y: a.y - 0.05, w: listW, h: 1.6, fontSize: SMALL_PT, objectName: `case-list-${i + 1}` }));
});
const CODE_Y = a.y + 1.7;
const CODE_H = 1.85;
slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: a.x, y: CODE_Y, w: a.w, h: CODE_H, rectRadius: 0.12, fill: { color: "1B2433" }, line: { type: "none" },
  objectName: "code-panel",
});
const code = [
  ["Elm", "7FC8DB", "addTodo t todos = todos ++ [ t ]"],
  ["ReScript", "FF7A7F", "let addTodo = (t, todos) => todos->Array.concat([t])"],
  ["TypeScript", "6FAEF2", "const addTodo = (t, todos) => [...todos, t]"],
];
code.forEach(([lang, col, src], i) => {
  const y = CODE_Y + 0.18 + i * 0.5;
  slide.addText(lang, {
    x: a.x + 0.35, y, w: 2.2, h: 0.5, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 22, bold: true,
    color: col, valign: "middle", objectName: `code-lang-${lang}`,
  });
  slide.addText(src, {
    x: a.x + 2.6, y, w: a.w - 2.9, h: 0.5, isTextBox: true, margin: 0, fontFace: MONO, fontSize: 21,
    color: "F1F5F9", valign: "middle", objectName: `code-src-${lang}`,
  });
});
slide.addText([
  { text: "Même cahier des charges, trois implémentations. ", options: { bold: true, fontFace: HEAD, color: C.text2 } },
  { text: "En Elm et en ReScript, la liste est immuable. En TypeScript, rien n'interdit un todos.push(t) : c'est au développeur de s'en abstenir." },
], body({ x: a.x, y: CODE_Y + CODE_H + 0.15, w: a.w, h: 0.75, fontSize: SMALL_PT, objectName: "case-caption" }));
const FIND_Y = CODE_Y + CODE_H + 1.05;
const findings = [
  ["Elm : ", "tout cas oublié est refusé, et le message d'erreur propose la correction."],
  ["ReScript : ", "l'inférence rend presque toutes les annotations de types inutiles."],
  ["TypeScript : ", "sans mode strict, une valeur null peut atteindre l'exécution."],
];
slide.addText([
  { text: "Ce que révèle l'implémentation", options: { fontFace: HEAD, bold: true, color: C.accent1, breakLine: true, paraSpaceAfter: 4 } },
  ...findings.flatMap(([k, v], i) => [
    { text: k, options: { bullet: { indent: 18 }, bold: true, fontFace: HEAD, color: C.text2 } },
    { text: v, options: { breakLine: i < findings.length - 1 } },
  ]),
], body({ x: a.x, y: FIND_Y, w: a.w, h: a.y + a.h - FIND_Y, fontSize: SMALL_PT, objectName: "case-findings" }));

// ---------- column 2 : Résultats ----------
const RES_Y = TOP + CASE_H + GAP;
a = card("results", 4, "Résultats", COL2.x, RES_Y, COL2.w, MAIN_BOTTOM - RES_Y);
const TABLE_W = 8.0;
const scores = [
  ["Programmation fonctionnelle", 5, 4, 3],
  ["Sécurité du typage", 5, 5, 4],
  ["Performances", 5, 5, 4],
  ["Facilité d'apprentissage", 2, 3, 4],
  ["Écosystème", 2, 4, 5],
  ["Intégration React", 2, 5, 5],
  ["Adoption en entreprise", 2, 3, 5],
];
const heat = { 5: ["0B4F71", "FFFFFF"], 4: ["2E86B5", "FFFFFF"], 3: ["9CCDE6", "1B2433"], 2: ["E3F2F9", "1B2433"] };
const hdr = (t) => ({ text: t, options: { bold: true, fontSize: 17, fontFace: HEAD, color: HEX.dk2, align: "center", fill: { color: "FFFFFF" } } });
const rows = [[{ text: "Note d'équipe (1 à 5)", options: { bold: true, fontFace: HEAD, color: HEX.accent1, align: "left", fill: { color: "FFFFFF" } } }, hdr("Elm"), hdr("ReScript"), hdr("TypeScript")]];
scores.forEach(([crit, ...v]) => rows.push([
  { text: crit, options: { fontFace: BODY, color: HEX.dk1, align: "left", fill: { color: "FFFFFF" } } },
  ...v.map((n) => ({ text: String(n), options: { bold: true, fontFace: HEAD, align: "center", color: heat[n][1], fill: { color: heat[n][0] } } })),
]));
slide.addTable(rows, {
  x: a.x, y: a.y - 0.05, w: TABLE_W, colW: [3.85, 1.38, 1.38, 1.39], rowH: 0.43,
  fontSize: 19, valign: "middle", margin: [0.02, 0.1, 0.02, 0.1],
  border: { type: "solid", pt: 2, color: "FFFFFF" }, objectName: "score-table",
});
slide.addText([
  { text: "Appréciation d'équipe, pas une mesure. ", options: { bold: true, fontFace: HEAD, color: C.text2 } },
  { text: "Aucun langage ne gagne partout. Seul l'écosystème montre un écart franc, et il ne dépend pas de la qualité du langage." },
],
  body({ x: a.x, y: a.y - 0.05 + 8 * 0.43 + 0.2, w: TABLE_W, h: a.y + a.h - (a.y - 0.05 + 8 * 0.43 + 0.2) + 0.2, fontSize: 19, objectName: "table-note" }));

// right side: TypeScript 7 compile-time chart
const RX = a.x + TABLE_W + 0.55, RW = a.w - TABLE_W - 0.55;
slide.addText([
  { text: "÷ 12", options: { fontSize: 64, bold: true, color: C.accent1, breakLine: true } },
  { text: "TypeScript 7, réécrit en Go : compilation de VS Code (s)", options: { fontSize: 18, bold: true, color: C.text2 } },
], { x: RX, y: a.y - 0.2, w: RW, h: 1.75, isTextBox: true, margin: 0, fontFace: HEAD, valign: "top", lineSpacingMultiple: 1.0, objectName: "ts7-stat" });
slide.addChart(pres.charts.BAR, [{
  name: "Compilation complète de VS Code",
  labels: ["Avant (JS)", "TS 7 (Go)"],
  values: [125.7, 10.6],
}], {
  x: RX - 0.1, y: a.y + 1.65, w: RW + 0.1, h: 2.1, barDir: "bar",
  chartColors: ["9CCDE6", "0096C7"], barGapWidthPct: 45,
  showTitle: false, title: "Compilation complète de VS Code (s)", titleFontSize: 18, titleColor: HEX.dk2, titleFontFace: "+mj-lt",
  showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 18, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mj-lt",
  dataLabelFormatCode: '0.0',
  catAxisLabelFontSize: 15, catAxisLabelColor: HEX.dk1, catAxisLabelFontFace: "+mj-lt", catAxisOrientation: "maxMin",
  valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" },
  valAxisMaxVal: 190, showLegend: false, objectName: "ts7-chart",
});
slide.addText("Source : annonce Microsoft, 8 juillet 2026.",
  body({ x: RX, y: a.y + 3.8, w: RW, h: 0.4, fontSize: 16, color: "4A5568", objectName: "ts7-source" }));

// ---------- column 3 : Conclusion ----------
const CONC_H = 9.0;
a = card("conclusion", 5, "Conclusion", COL3.x, TOP, COL3.w, CONC_H);
const verdicts = [
  ["Elm", "quand la fiabilité prime", "Application métier interne, équipe stable, produit qui ne doit pas planter : le typage strict compense l'écosystème réduit.", "1F8FA8"],
  ["ReScript", "quand l'équipe est sur React", "Gagner en sécurité sans tout réécrire, grâce à une interopérabilité directe avec le code JavaScript existant.", "C9363C"],
  ["TypeScript", "dans la majorité des cas", "Recrutement, code existant, nombreuses dépendances. À condition d'activer le mode strict et de s'imposer l'immutabilité.", "2865AA"],
];
const VH = 1.85;
verdicts.forEach(([lang, when, why, col], i) => {
  const y = a.y - 0.05 + i * (VH + 0.18);
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x: a.x, y, w: a.w, h: VH, rectRadius: 0.12, fill: { color: "F1F5F9" }, line: { type: "none" },
    objectName: `verdict-bg-${lang}`,
  });
  slide.addText([
    { text: lang, options: { fontFace: HEAD, bold: true, color: col } },
    { text: ` ${when}`, options: { fontFace: HEAD, bold: true, color: HEX.dk2, breakLine: true, paraSpaceAfter: 2 } },
    { text: why, options: { fontSize: SMALL_PT } },
  ], body({ x: a.x + 0.25, y: y + 0.12, w: a.w - 0.5, h: VH - 0.2, fontSize: BODY_PT, lineSpacingMultiple: 1.05, objectName: `verdict-${lang}` }));
});
const takeY = a.y - 0.05 + 3 * (VH + 0.18) + 0.1;
slide.addText("Le bon choix dépend moins du langage que du projet : ses objectifs, l'équipe qui le maintient et ses contraintes techniques.",
  body({ x: a.x, y: takeY, w: a.w, h: a.y + a.h - takeY, fontSize: BODY_PT, bold: true, color: C.text2, objectName: "conclusion-takeaway" }));

// ---------- column 3 : Pour aller plus loin ----------
const MORE_Y = TOP + CONC_H + GAP;
a = card("further", 6, "Pour aller plus loin", COL3.x, MORE_Y, COL3.w, MAIN_BOTTOM - MORE_Y);
const further = [
  "Gleam et PureScript, d'autres langages fonctionnels compilés en JavaScript.",
  "Effect, pour structurer les effets de bord en TypeScript.",
  "L'architecture Elm, dont s'est inspiré Redux, la bibliothèque d'état la plus utilisée avec React.",
  "La proposition de pattern matching pour JavaScript, encore à l'étude au comité TC39.",
];
slide.addText(further.map((t, i) => ({ text: t, options: { bullet: { indent: 20 }, breakLine: i < further.length - 1, paraSpaceAfter: 6 } })),
  body({ ...a, fontSize: SMALL_PT, objectName: "further-list" }));

// ---------- bottom row : Références + Remerciements ----------
a = card("refs", 7, "Références", COL2.x, BOTTOM_ROW_Y, COL2.w, H - M - BOTTOM_ROW_Y);
const refs = [
  [{ text: "Hughes, J. (1989). Why functional programming matters. " }, { text: "The Computer Journal", options: { italic: true } }, { text: ", 32(2), 98–107." }],
  [{ text: "Czaplicki, E. (2012). " }, { text: "Elm: Concurrent FRP for functional GUIs", options: { italic: true } }, { text: " [Mémoire]. Harvard University." }],
  [{ text: "Feldman, R. (2020). " }, { text: "Elm in action", options: { italic: true } }, { text: ". Manning Publications." }],
  [{ text: "ReScript Association. (2025). " }, { text: "ReScript language manual", options: { italic: true } }, { text: ". https://rescript-lang.org/docs/manual" }],
  [{ text: "Microsoft. (2026). " }, { text: "TypeScript handbook", options: { italic: true } }, { text: ". https://www.typescriptlang.org/docs/handbook" }],
  [{ text: "Microsoft. (2026, 8 juillet). [Titre de l'annonce TypeScript 7.0]. " }, { text: "TypeScript Blog", options: { italic: true } }, { text: ". [URL à compléter]" }],
];
const refRuns = (list, startNum) => list.flatMap((parts, i) => parts.map((p, j) => ({
  text: (j === 0 ? `${startNum + i}. ` : "") + p.text,
  options: { ...(p.options || {}), breakLine: j === parts.length - 1 && i < list.length - 1, paraSpaceAfter: 4 },
})));
const refColW = (a.w - 0.4) / 2;
slide.addText(refRuns(refs.slice(0, 3), 1), body({ x: a.x, y: a.y - 0.1, w: refColW, h: a.h + 0.1, fontSize: REF_PT, objectName: "refs-col-1" }));
slide.addText(refRuns(refs.slice(3), 4), body({ x: a.x + refColW + 0.4, y: a.y - 0.1, w: refColW, h: a.h + 0.1, fontSize: REF_PT, objectName: "refs-col-2" }));

a = card("thanks", 8, "Remerciements", COL3.x, BOTTOM_ROW_Y, COL3.w, H - M - BOTTOM_ROW_Y);
slide.addText("Merci à [nom du mentor] pour son suivi, à l'équipe pédagogique FYC de l'ESGI Paris et aux communautés Elm et ReScript.",
  body({ x: a.x, y: a.y - 0.1, w: a.w - 2.6, h: a.h + 0.1, fontSize: 20, objectName: "thanks-text" }));
slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: a.x + a.w - 2.4, y: a.y - 0.15, w: 2.4, h: a.h + 0.15, rectRadius: 0.1,
  fill: { color: C.background1 }, line: { color: "9AA8B8", width: 1.25, dashType: "dash" }, objectName: "logo-slot-thanks",
});
slide.addText("Logo ESGI", {
  x: a.x + a.w - 2.4, y: a.y - 0.15, w: 2.4, h: a.h + 0.15, isTextBox: true, margin: 0, fontFace: HEAD, fontSize: 18,
  color: "6B7A8F", align: "center", valign: "middle", objectName: "logo-slot-thanks-text",
});

slide.addNotes([
  "À compléter avant impression :",
  "- Noms des 4 membres, filière et adresse de contact (bandeau du titre).",
  "- Logo ESGI (bandeau + Remerciements) et nom du mentor.",
  "- Vérifier le plan du cours (chapitres 1 à 4 déduits du sujet).",
  "- Référence exacte de l'annonce TypeScript 7.0 (chiffres 125,7 s → 10,6 s).",
  "- Polices : installer Roboto, Roboto Serif et Roboto Mono (Google Fonts) avant d'exporter en PDF.",
].join("\n"));

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
