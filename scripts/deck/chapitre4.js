// Chapitre 4 · TypeScript et cas pratique : diapositives des vidéos 4.1, 4.2 et 6.2 (Wilson San).
// node chapitre4.js <video 4.1|4.2|6.2> <script.json from parse_script.py> <out.pptx>
// Then: python3 animate.py <out.pptx>   (see build-d.sh)
const fs = require("fs");
const path = require("path");
const { Deck, C, MONO, px } = require("./lib");
const [VIDEO, JSON_PATH, OUT] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
const WHO = "Wilson San";
const R = (text, opt = {}) => ({ text, options: opt });

function card(d, x, y, w, h, title, body, o = {}) {
  d.rect({ x, y, w, h, r: 16, fill: o.fill || C.blanc });
  if (title) d.text(title, { x: x + 26, y: y + 20, w: w - 52, h: 34, size: o.tsize || 23, bold: true });
  if (body) d.text(body, { x: x + 26, y: y + (title ? 60 : 22), w: w - 52, h: h - (title ? 70 : 34), size: o.bsize || 19, color: C.texte, lineSpacingMultiple: 1.15 });
}
// a compiler error, in a light red panel (mono)
function err(d, text, x, y, w, h, size = 17) {
  d.rect({ x, y, w, h, r: 12, fill: C.redL });
  d.text(text, { x: x + 20, y, w: w - 40, h, size, fontFace: MONO, color: C.red, valign: "middle", lineSpacingMultiple: 1.1, nbsp: false });
}
// a one-line message on a coloured band
function band(d, runs, x, y, w, h, fill = C.pervL, size = 22) {
  d.rect({ x, y, w, h, r: 16, fill });
  d.text(runs, { x: x + 26, y, w: w - 52, h, size, bold: true, valign: "middle", lineSpacingMultiple: 1.1 });
}
function ecran(d, id) {
  const s = data.slides.find(x => x.id === id);
  const m = s.screen.match(/Fichiers? d'arrivée : `([^`]+)`/) || s.screen.match(/(?:Dossier|Fichiers?) : `([^`]+)`/);
  d.ecran(id, s.title, m ? `Fichier : ${m[1]}` : "", s.gestes);
  d.notes(id, "ÉCRAN DE CODE · enregistré à part (OBS, QuickTime) · voix et gestes ci-dessous");
}
// "error → fix" rows
function fixes(d, rows, y0, rh) {
  rows.forEach(([bad, good], i) => {
    d.at(i + 1);
    const y = y0 + i * (rh + 14);
    d.rect({ x: 72, y, w: 552, h: rh, r: 14, fill: C.redL });
    d.text(bad, { x: 96, y, w: 510, h: rh, size: 19, valign: "middle", lineSpacingMultiple: 1.1 });
    d.line(636, y + rh / 2, 668, y + rh / 2, { arrow: true, color: C.gris });
    d.rect({ x: 680, y, w: 528, h: rh, r: 14, fill: C.greenL });
    d.text(good, { x: 704, y, w: 486, h: rh, size: 19, valign: "middle", lineSpacingMultiple: 1.1 });
  });
}
function screenshot(d, file, x, y, w, alt) {
  const [iw, ih] = file === "todo-ts-finale" ? [752, 524] : [752, 398];
  d.S.addImage({ path: path.join(__dirname, "img", "ch4", `${file}.png`), x: px(x), y: px(y), w: px(w), h: px(w * ih / iw), altText: alt, objectName: d.name() });
}

// ====================================================================== 4.1
function v41(d) {
  const CHAP = "Chapitre 4 · TypeScript";
  const P = n => [n, 6];
  d.titleSlide({ chap: CHAP, no: "4.1", title: "TypeScript en style fonctionnel", who: `${WHO} · ESGI Paris`, titleSize: 56 });
  d.notes(0, "carton fixe, sans voix");

  // 1 · JavaScript with types
  d.slide(); d.head("TypeScript, en une phrase", "Du JavaScript, avec des types", P(1));
  [["Du JavaScript, plus des types", "Tout code JavaScript est déjà du TypeScript : on l'adopte fichier par fichier."],
   ["Des types effacés", "Le compilateur vérifie, puis retire les types : il reste du JavaScript."],
   ["Un style à choisir", "Rien n'impose le style fonctionnel. Des options et des constructions y aident."]]
    .forEach(([t, b], i) => {
      d.at(i + 1);
      const x = 72 + i * 386;
      d.rect({ x, y: 196, w: 364, h: 330, r: 18, fill: i === 2 ? C.pervL : C.blanc });
      d.num(i + 1, x + 28, 226, 48, i === 2 ? C.perv : C.ts);
      d.text(t, { x: x + 28, y: 296, w: 310, h: 80, size: 27, bold: true, lineSpacingMultiple: 1.05 });
      d.text(b, { x: x + 28, y: 390, w: 310, h: 120, size: 20, color: C.texte, lineSpacingMultiple: 1.15 });
    });
  d.foot(); d.notes(1, "clics : JavaScript plus des types, types effacés, un style à choisir");

  // 2 · strict mode
  d.slide(); d.head("Le mode strict", "Le mode strict", P(2));
  d.code('{\n  "compilerOptions": {\n    "strict": true\n  }\n}', { x: 72, y: 196, w: 420, size: 20, tag: "ts", tagLabel: "tsconfig.json", tagW: 150, tagSize: 16, lang: "js" });
  d.rect({ x: 72, y: 426, w: 420, h: 196, r: 16, fill: C.blanc });
  d.text("Active, entre autres :", { x: 96, y: 440, w: 372, h: 30, size: 19, bold: true, color: C.gris });
  d.text([d.ic("strictNullChecks", 17), R(" : null et undefined deviennent des types à part.", { breakLine: true }),
          d.ic("noImplicitAny", 17), R(" : plus de paramètre sans type.")],
    { x: 96, y: 476, w: 372, h: 140, size: 18, color: C.texte, lineSpacingMultiple: 1.2, paraSpaceAfter: 8 });
  d.at(1);
  d.code("const trouvee = taches.find(tache => tache.id === 2);\nconsole.log(trouvee.titre);", { x: 520, y: 196, w: 688, size: 19, lang: "ts" });
  err(d, "error TS18048: 'trouvee' is possibly 'undefined'.", 520, 316, 688, 60);
  d.at(2);
  d.code("if (trouvee !== undefined) {\n  console.log(trouvee.titre);\n}", { x: 520, y: 400, w: 688, size: 19, lang: "ts" });
  band(d, [R("L'absence de valeur est dans le type, comme "), d.ic("Maybe", 20), R(" et "), d.ic("option", 20), R(".")], 520, 548, 688, 74, C.greenL, 20);
  d.foot(); d.notes(2, "clic 1 : find et l'erreur · clic 2 : la correction");

  // 3 · literal unions
  d.slide(); d.head("Les types somme", "Un statut, trois valeurs possibles", P(3));
  d.code('type Statut = "active" | "faite" | "archivee";', { x: 72, y: 196, w: 620, h: 96, size: 22, tag: "ts", lang: "ts" });
  d.code("type Statut = Active | Faite | Archivee", { x: 716, y: 196, w: 492, h: 96, size: 18, tag: "elm", lang: "elm" });
  d.at(1);
  d.code('const t: Tache = { id: 2, titre: "Réviser", statut: "fait" };', { x: 72, y: 322, w: 1136, h: 80, size: 21, padT: 24, lang: "ts" });
  err(d, "error TS2820: Type '\"fait\"' is not assignable to type 'Statut'.\nDid you mean '\"faite\"'?", 72, 418, 1136, 90, 19);
  d.at(2);
  band(d, "Un type somme, écrit avec des chaînes : à l'exécution, de simples chaînes.", 72, 534, 1136, 84);
  d.foot(); d.notes(3, "clic 1 : la faute de frappe et l'erreur · clic 2 : le bandeau");

  // 4 · discriminated unions
  d.slide(); d.head("Les types somme", "Des actions qui portent leurs données", P(3));
  d.code('type Action =\n  | { type: "ajouter"; titre: string }\n  | { type: "basculer"; id: number }\n  | { type: "supprimer"; id: number };', { x: 72, y: 196, w: 560, size: 19, tag: "ts", lang: "ts" });
  d.at(1);
  d.code('switch (action.type) {\n  case "ajouter":\n    return action.titre;\n  case "basculer":\n    return action.titre;\n}', { x: 664, y: 196, w: 544, size: 19, lang: "ts", hiLine: 4, hiColor: "7A3A2A" });
  err(d, "error TS2339: Property 'titre' does not exist\non type '{ type: \"basculer\"; id: number; }'.", 664, 416, 544, 96, 16);
  d.at(2);
  band(d, [R("Le champ "), d.ic("type", 22), R(" joue le rôle du constructeur : "), d.ic("Basculer Int", 22), R(" en Elm.")], 72, 540, 1136, 80);
  d.foot(); d.notes(4, "clic 1 : le switch et l'erreur · clic 2 : le lien avec Msg");

  // 5 · readonly, as const
  d.slide(); d.head("L'immuabilité", "Interdire la mutation", P(4));
  d.code("type Tache = {\n  readonly id: number;\n  readonly titre: string;\n  readonly statut: Statut;\n};", { x: 72, y: 196, w: 520, size: 20, tag: "ts", lang: "ts" });
  d.at(1);
  d.code('premiere.statut = "faite";', { x: 624, y: 180, w: 584, h: 62, size: 19, padT: 18, lang: "ts" });
  err(d, "error TS2540: Cannot assign to 'statut'\nbecause it is a read-only property.", 624, 252, 584, 76, 16);
  d.at(2);
  d.code("const taches: ReadonlyArray<Tache> = [...];\ntaches.push(nouvelle);", { x: 624, y: 344, w: 584, h: 92, size: 18, padT: 18, lang: "ts" });
  err(d, "error TS2339: Property 'push' does not exist\non type 'readonly Tache[]'.", 624, 446, 584, 76, 16);
  d.at(3);
  d.code('const FILTRES = ["toutes", "actives", "faites"] as const;\ntype Filtre = (typeof FILTRES)[number];   // "toutes" | "actives" | "faites"', { x: 72, y: 540, w: 1136, h: 96, size: 19, padT: 18, lang: "ts" });
  d.foot(); d.notes(5, "clic 1 : affectation refusée · clic 2 : push refusé · clic 3 : as const");

  // 6 · never
  d.slide(); d.head("L'exhaustivité", "Ne plus oublier de cas", P(5));
  d.code('function libelle(statut: Statut): string {\n  switch (statut) {\n    case "active":\n      return "À faire";\n    case "faite":\n      return "Terminée";\n    default: {\n      const reste: never = statut;\n      return reste;\n    }\n  }\n}',
    { x: 72, y: 186, w: 580, size: 18, lh: 1.12, tag: "ts", lang: "ts", hiLine: 7 });
  d.at(1);
  d.code('type Statut = "active" | "faite" | "archivee";', { x: 684, y: 186, w: 524, h: 70, size: 16, padT: 22, lang: "ts" });
  err(d, "error TS2322: Type '\"archivee\"'\nis not assignable to type 'never'.", 684, 270, 524, 86, 17);
  d.at(2);
  d.rect({ x: 684, y: 384, w: 524, h: 240, r: 16, fill: C.warnL });
  d.text("Sans default ?", { x: 708, y: 402, w: 476, h: 32, size: 21, bold: true });
  d.text([R("Avec un type de retour explicite, le mode strict signale aussi l'oubli : "), d.ic("TS2366", 18), R(". On le verra en direct dans la 4.2.")],
    { x: 708, y: 442, w: 476, h: 170, size: 19, color: C.texte, lineSpacingMultiple: 1.15 });
  d.foot(); d.notes(6, "clic 1 : archivee ajouté et l'erreur · clic 2 : la seconde méthode");

  // 7 · limit 1
  d.slide(); d.head("Les limites", "Des garanties qui s'effacent", P(6));
  d.code("const premiere: Tache = taches[0];\n(premiere as any).statut = \"faite\";", { x: 72, y: 206, w: 548, size: 19, tag: "ts", lang: "ts" });
  d.code("const premiere = taches[0];\npremiere.statut = \"faite\";", { x: 660, y: 206, w: 548, size: 19, tag: "js", tagLabel: "JavaScript produit", tagW: 200, tagSize: 16, lang: "js" });
  d.at(1);
  band(d, "Compile sans erreur.", 72, 360, 1136, 76, C.redL, 23);
  d.at(2);
  d.rect({ x: 72, y: 460, w: 1136, h: 150, r: 16, fill: C.greenL });
  d.text([R("Pour une garantie à l'exécution : "), d.ic("Object.freeze", 21), R(".", { breakLine: true }), R("Pour l'équipe : une règle de lint qui interdit "), d.ic("any", 21), R(".")],
    { x: 100, y: 460, w: 1080, h: 150, size: 23, valign: "middle", lineSpacingMultiple: 1.25 });
  d.foot(); d.notes(7, "clic 1 : compile sans erreur · clic 2 : les parades");

  // 8 · limit 2
  d.slide(); d.head("Les limites", "Le type qui désactive le typage", P(6));
  d.code("const lue = JSON.parse(texte) as Tache;\nconsole.log(lue.titre.toUpperCase());", { x: 72, y: 196, w: 1136, size: 22, tag: "ts", lang: "ts" });
  d.at(1);
  d.rect({ x: 72, y: 336, w: 1136, h: 118, r: 16, fill: C.redL });
  d.text([R("Compile. À l'exécution, avec "), d.ic('{"id": 3}', 19), R(" :")], { x: 100, y: 352, w: 1080, h: 34, size: 20, bold: true });
  d.text("TypeError: Cannot read properties of undefined (reading 'toUpperCase')", { x: 100, y: 396, w: 1080, h: 40, size: 18, fontFace: MONO, color: C.red, nbsp: false });
  d.at(2);
  d.rect({ x: 72, y: 478, w: 1136, h: 140, r: 16, fill: C.greenL });
  d.text([R("Les données venues de l'extérieur : "), d.ic("unknown", 21), R(", puis une vérification de leur forme.", { breakLine: true }), R("Elm impose cette vérification : un décodeur.")],
    { x: 100, y: 478, w: 1080, h: 140, size: 22, valign: "middle", lineSpacingMultiple: 1.25 });
  d.foot(); d.notes(8, "clic 1 : l'erreur à l'exécution · clic 2 : unknown et les décodeurs");

  d.takeaways("4.1 · À retenir", "Des garanties à activer", [
    "Le mode strict rend undefined et null visibles dans les types : on ne l'enlève pas.",
    "Unions discriminées, readonly et never donnent types somme, lecture seule et exhaustivité.",
    "Ces garanties s'arrêtent à la compilation, et any les désactive : on l'évite.",
  ], "Vidéo suivante", "4.2 · La Todo List en TypeScript");
  d.notes(9, "clic : le bandeau de la vidéo suivante");
}

// ====================================================================== 4.2
function v42(d) {
  const CHAP = "Chapitre 4 · TypeScript";
  d.titleSlide({ chap: CHAP, no: "4.2", title: "La Todo List en TypeScript", who: `${WHO} · ESGI Paris`, titleSize: 58 });
  d.notes(0, "carton fixe, sans voix");

  d.slide(); d.head("Live coding", "Ce qu'on va construire", [1, 2]);
  d.rect({ x: 72, y: 176, w: 600, h: 440, r: 18, fill: C.blanc });
  screenshot(d, "todo-ts-finale", 96, 196, 552, "La Todo List terminée : champ de saisie, trois filtres, quatre tâches dont une archivée");
  ["Le point de départ : le modèle et le reducer", "Basculer et supprimer", "Filtrer la liste", "Archivée, avec et sans le mode strict"].forEach((t, i) => {
    d.at(i + 1);
    const y = 182 + i * 108;
    d.rect({ x: 704, y, w: 504, h: 92, r: 16, fill: i === 3 ? C.pervL : C.blanc });
    d.num(i + 1, 726, y + 24, 44, i === 3 ? C.perv : C.ts);
    d.text(t, { x: 790, y, w: 400, h: 92, size: 23, bold: true, valign: "middle", lineSpacingMultiple: 1.05 });
  });
  d.foot(); d.notes(1, "clics : les quatre étapes · ensuite, écrans de code enregistrés à part");

  [2, 3, 4, 5].forEach(id => ecran(d, id));

  d.takeaways("4.2 · À retenir", "La même architecture, à activer", [
    "Un état en lecture seule, des actions en union discriminée, un reducer qui renvoie un nouvel état.",
    "Vite efface les types sans les vérifier : c'est tsc qui signale les erreurs.",
    "Le cas oublié n'est détecté qu'en mode strict, ou avec never : sinon, c'est un bug silencieux.",
  ], "Chapitre suivant", "5.1 · La comparaison   ·   Cas pratique, partie 3");
  d.notes(6, "clic : le bandeau du chapitre suivant");
}

// ====================================================================== 6.2
function v62(d) {
  const CHAP = "Cas pratique · La Todo List";
  d.titleSlide({ chap: CHAP, no: "6.2", title: "Corrigé : partie 3", who: `${WHO} · ESGI Paris`, titleSize: 60 });
  d.notes(0, "carton fixe, sans voix");

  d.slide(); d.head("Le cas pratique", "La partie 3, en quatre questions", [1, 3]);
  [["Un modèle en lecture seule", "2 pts"], ["L'exhaustivité avec never", "2 pts"], ["Le composant", "1 pt"], ["La grille et la recommandation", "2 pts"]]
    .forEach(([t, p], i) => {
      d.at(i + 1);
      const y = 180 + i * 100;
      d.rect({ x: 72, y, w: 860, h: 84, r: 14, fill: i === 3 ? C.pervL : C.blanc });
      d.num(i + 1, 94, y + 20, 44, i === 3 ? C.perv : C.ts);
      d.text(t, { x: 160, y, w: 600, h: 84, size: 25, bold: true, valign: "middle" });
      d.text(p, { x: 780, y, w: 130, h: 84, size: 22, color: C.gris, align: "right", valign: "middle" });
    });
  d.at(0);
  d.chip("ts", 962, 190, { label: "Partie 3 · TypeScript · 7 pts", w: 246, size: 16 });
  d.foot(); d.notes(1, "clics : les quatre questions, dans l'ordre de la voix");

  [2, 3, 4].forEach(id => ecran(d, id));

  d.slide(); d.head("Partie 3 · TypeScript", "Les erreurs fréquentes", [2, 3]);
  fixes(d, [
    [[d.ic('default: return ""', 18), R(" dans libelle")], [d.ic("const reste: never = statut", 17), R(" : le cas oublié reste visible")]],
    [[d.ic("etat.taches.push(…)", 18), R(", ou "), d.ic("as any", 18), R(" pour faire taire readonly")], [d.ic("[...taches, nouvelle]", 17), R(" et "), d.ic("{ ...tache }", 17), R(" : une copie")]],
    [[d.ic("taches: Tache[]", 18), R(" en paramètre : TS4104 dès qu'on passe une ReadonlyArray")], [d.ic("ReadonlyArray<Tache>", 17), R(" partout")]],
    [[d.ic("action.titre", 18), R(" lu hors de son case")], [d.ic("switch (action.type)", 17), R(", une branche par action")]],
  ], 176, 96);
  d.foot(); d.notes(5, "clics : une erreur et sa correction à la fois");

  // 6 · the grid
  d.slide(); d.head("Partie 3 · La grille", "La grille des six critères", [3, 3]);
  const rows = [["Typage", 5, 5, 4], ["Immuabilité", 5, 4, 2], ["Gestion des erreurs", 5, 4, 3], ["Apprentissage", 2, 3, 4], ["Écosystème", 2, 4, 5], ["Interopérabilité JS / React", 2, 5, 5]];
  const X = [72, 440, 584, 728], CW = 130;
  d.rect({ x: 72, y: 176, w: 800, h: 452, r: 18, fill: C.blanc });
  d.chip("elm", X[1] + (CW - 62) / 2, 192); d.chip("res", X[2] + (CW - 112) / 2, 192); d.chip("ts", X[3] + (CW - 130) / 2, 192);
  rows.forEach(([crit, ...notes], i) => {
    d.at(Math.floor(i / 2) + 1);
    const y = 250 + i * 62;
    d.line(96, y, 848, y, { color: C.trait, lw: 1 });
    d.text(crit, { x: 100, y, w: 330, h: 62, size: 21, bold: true, valign: "middle" });
    notes.forEach((n, k) => {
      d.oval({ x: X[k + 1] + CW / 2 - 22, y: y + 9, w: 44, h: 44, fill: [C.elm, C.res, C.ts][k] });
      d.text(String(n), { x: X[k + 1] + CW / 2 - 22, y: y + 9, w: 44, h: 44, size: 22, bold: true, align: "center", valign: "middle" });
    });
  });
  d.at(3);
  d.rect({ x: 900, y: 176, w: 308, h: 452, r: 18, fill: C.pervL });
  d.text("La note compte moins que la phrase.", { x: 926, y: 204, w: 260, h: 100, size: 25, bold: true, lineSpacingMultiple: 1.05 });
  d.text("Une note différente est acceptée si la phrase qui l'accompagne vient de ce que vous avez vécu dans les trois parties.", { x: 926, y: 320, w: 260, h: 280, size: 20, color: C.texte, lineSpacingMultiple: 1.15 });
  d.foot(); d.notes(6, "clics : deux critères à la fois ; au dernier clic, la carte de droite");

  // 7 · the scenario
  d.slide(); d.head("Partie 3 · La recommandation", "Le scénario", [3, 3]);
  d.rect({ x: 72, y: 176, w: 1136, h: 80, r: 16, fill: C.charbon });
  d.text("Trois développeurs JavaScript, un back-office React. Moins de bugs, sans arrêter les livraisons ni réécrire.", { x: 100, y: 176, w: 1080, h: 80, size: 21, color: C.creme, valign: "middle" });
  [["La recommandation", "TypeScript en mode strict, pour les nouveaux écrans.", C.ts],
   ["Les arguments", "L'équipe connaît JavaScript et React. TypeScript cohabite fichier par fichier. Mode strict, never et readonly couvrent les bugs visés.", C.blanc],
   ["Une limite, une parade", "any et as contournent tout : une règle de lint, et les données d'API vérifiées.", C.blanc]]
    .forEach(([t, b, f], i) => {
      d.at(i + 1);
      const x = 72 + i * 386;
      d.rect({ x, y: 284, w: 364, h: 340, r: 18, fill: f === C.ts ? C.warnL : C.blanc });
      d.num(i + 1, x + 26, 308, 44, i === 0 ? C.ts : C.perv);
      d.text(t, { x: x + 26, y: 370, w: 312, h: 40, size: 23, bold: true });
      d.text(b, { x: x + 26, y: 418, w: 312, h: 196, size: 19, color: C.texte, lineSpacingMultiple: 1.15 });
    });
  d.foot(); d.notes(7, "clics : la recommandation, les arguments, la limite et sa parade");

  d.takeaways("6.2 · À retenir", "Lecture seule, never, contexte", [
    "En TypeScript, readonly et ReadonlyArray remplacent l'immuabilité qu'Elm impose.",
    "Le seul default utile est celui qui vérifie, avec never, qu'il n'est jamais atteint.",
    "Une recommandation se juge sur le contexte : le meilleur langage n'est pas toujours le plus strict.",
  ], "Vidéo suivante", "7 · Conclusion du cours");
  d.notes(8, "clic : le bandeau de la vidéo suivante");
}

const d = new Deck({ title: `${VIDEO} · ${data.title}`, author: WHO, footer: `${VIDEO} · ${data.title}`, data });
({ "4.1": v41, "4.2": v42, "6.2": v62 })[VIDEO](d);
d.write(OUT).then(() => console.log("écrit", OUT));
