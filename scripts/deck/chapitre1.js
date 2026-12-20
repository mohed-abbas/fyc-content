// Chapitre 1 · Les bases fonctionnelles : diapositives des vidéos 1.1, 1.2 et 1.3 (Ilia Choumitzky).
// node chapitre1.js <video 1.1|1.2|1.3> <script.json from parse_script.py> <out.pptx>
// Then: python3 animate.py <out.pptx>   (see build-ch1.sh)
const fs = require("fs");
const { Deck, C, MONO, CHIPW, px, pt } = require("./lib");
const [VIDEO, JSON_PATH, OUT] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
const WHO = "Ilia Choumitzky";
const CHAP = "Chapitre 1 · Les bases fonctionnelles";

function bullets(d, items, o) {
  d.S.addText(items.map((t, j) => ({ text: t, options: { bullet: { indent: 18 }, breakLine: j < items.length - 1 } })),
    { isTextBox: true, margin: 0, x: px(o.x), y: px(o.y), w: px(o.w), h: px(o.h), fontFace: "Roboto", fontSize: pt(o.size || 19),
      color: C.charbon, valign: "top", paraSpaceAfter: 6, objectName: d.name() });
}
// white card with a bold title and grey body
function card(d, x, y, w, h, title, body, o = {}) {
  d.rect({ x, y, w, h, r: 16, fill: o.fill || C.blanc });
  if (title) d.text(title, { x: x + 26, y: y + 20, w: w - 52, h: 34, size: o.tsize || 23, bold: true, color: o.tcolor || C.charbon });
  if (body) d.text(body, { x: x + 26, y: y + (title ? 60 : 22), w: w - 52, h: h - (title ? 70 : 34), size: o.bsize || 20, color: C.texte, lineSpacingMultiple: 1.15 });
}
const R = (text, opt = {}) => ({ text, options: opt });

// ====================================================================== 1.1
function v11(d) {
  const P = n => [n, 4];
  d.titleSlide({ chap: CHAP, no: "1.1", title: "Pourquoi la programmation fonctionnelle sur le Web", who: `${WHO} · ESGI Paris`, titleSize: 50 });
  d.notes(0, "carton fixe, sans voix");

  // 1 · missing value
  d.slide(); d.head("Trois bugs · 1 / 3", "La valeur absente", P(1));
  d.code("const taches = await chargerTaches();   // [] si la liste est vide\nafficher(taches[0].titre);", { x: 72, y: 196, w: 1136, size: 25, tag: "js" });
  d.at(1);
  d.rect({ x: 72, y: 384, w: 1136, h: 84, r: 14, fill: C.redL });
  d.text("TypeError: Cannot read properties of undefined (reading 'titre')", { x: 100, y: 384, w: 1080, h: 84, size: 23, fontFace: MONO, color: C.red, valign: "middle", nbsp: false });
  d.text("Découvert à l'exécution. Rien ne l'a signalé avant.", { x: 72, y: 496, w: 1000, h: 30, size: 21, color: C.gris });
  d.foot(); d.notes(1, "clic : l'erreur et la phrase du bas");

  // 2 · data changed elsewhere
  d.slide(); d.head("Trois bugs · 2 / 3", "La donnée modifiée ailleurs", P(1));
  d.code("function troisPremieres(taches) {\n  return taches.sort(parEcheance).slice(0, 3);\n}", { x: 72, y: 196, w: 1136, size: 25, tag: "js" });
  d.at(1);
  d.rect({ x: 72, y: 410, w: 1136, h: 150, r: 18, fill: C.pervL });
  d.num("!", 104, 444, 52, C.perv);
  d.text([d.ic("sort", 26), R(" trie le tableau qu'on lui passe : il ne crée pas de copie.", { bold: true })], { x: 182, y: 436, w: 990, h: 36, size: 26 });
  d.text("La liste affichée ailleurs change d'ordre, sans que personne ne l'ait demandé.", { x: 182, y: 482, w: 990, h: 60, size: 22, color: C.texte });
  d.foot(); d.notes(2, "clic : l'encadré sur sort");

  // 3 · forgotten case
  d.slide(); d.head("Trois bugs · 3 / 3", "Le cas oublié", P(1));
  d.code('function libelle(statut) {\n  switch (statut) {\n    case "active": return "À faire";\n    case "faite":  return "Terminée";\n  }\n}\nlibelle("archivee");   // undefined', { x: 72, y: 196, w: 700, h: 300, size: 22, tag: "js" });
  d.at(1);
  d.rect({ x: 800, y: 176, w: 408, h: 320, r: 18, fill: C.blanc });
  d.text("AUCUNE BRANCHE POUR", { x: 828, y: 198, w: 360, h: 22, size: 16, bold: true, color: C.gris, charSpacing: 1.2 });
  [['"archivee"', MONO], ["undefined", MONO], ["un texte vide à l'écran", "Roboto"]].forEach(([t, f], i) => {
    const y = 236 + i * 84;
    d.rect({ x: 828, y, w: 352, h: 52, r: 12, fill: i === 2 ? C.redL : C.creme });
    d.text(t, { x: 828, y, w: 352, h: 52, size: 21, fontFace: f, align: "center", valign: "middle", nbsp: false });
    if (i < 2) d.line(1004, y + 56, 1004, y + 80, { arrow: true, color: C.gris });
  });
  d.at(2);
  d.rect({ x: 72, y: 528, w: 1136, h: 80, r: 16, fill: C.charbon });
  d.text("Trois bugs, zéro message avant l'exécution.", { x: 104, y: 528, w: 1080, h: 80, size: 28, bold: true, color: C.creme, valign: "middle" });
  d.foot(); d.notes(3, "clic 1 : ce que renvoie la fonction · clic 2 : le bandeau");

  // 4 · one rule per bug
  d.slide(); d.head("Ce que change la programmation fonctionnelle typée", "Une règle pour chaque bug", P(2));
  [["Fonctions pures", [R("Même entrée, même résultat ; rien de modifié autour.")], "La base des trois autres", C.trait],
   ["L'absence est un type", [d.ic("Maybe", 18), R(" en Elm, "), d.ic("option", 18), R(" en ReScript : le cas vide doit être traité.")], "Contre la valeur absente", C.pervL],
   ["Immuabilité", [R("On ne modifie pas une donnée : on en crée une nouvelle.")], "Contre la donnée modifiée ailleurs", C.pervL],
   ["Types somme", [R("Le type liste tous les cas ; le compilateur vérifie qu'ils sont traités.")], "Contre le cas oublié", C.pervL]]
    .forEach(([t, body, tag, fill], i) => {
      d.at(i + 1);
      const y = 172 + i * 112;
      d.rect({ x: 72, y, w: 1136, h: 98, r: 16, fill: C.blanc });
      d.num(i + 1, 98, y + 27, 44);
      d.text(t, { x: 166, y: y + 16, w: 640, h: 32, size: 25, bold: true });
      d.text(body, { x: 166, y: y + 52, w: 660, h: 40, size: 18, color: C.gris });
      d.pill(tag, 850, y + 30, 332, { fill, size: 17 });
    });
  d.foot(); d.notes(4, "clics : une règle à la fois, dans l'ordre de la voix");

  // 5 · compiler as first reviewer
  d.slide(); d.head("Ce que change la programmation fonctionnelle typée", "Le compilateur, premier relecteur", P(2));
  d.rect({ x: 72, y: 176, w: 1136, h: 124, r: 22, fill: C.pervL });
  d.text("Les erreurs passent de l'exécution à la compilation.", { x: 110, y: 176, w: 1060, h: 124, size: 38, bold: true, valign: "middle" });
  ["Écrire le code", "Compiler", "Exécuter", "Utilisateur"].forEach((t, i) => {
    const x = 72 + i * (248 + 48);
    d.rect({ x, y: 336, w: 248, h: 64, r: 12, fill: C.blanc });
    d.text(t, { x, y: 336, w: 248, h: 64, size: 22, bold: true, align: "center", valign: "middle" });
    if (i < 3) d.line(x + 254, 368, x + 290, 368, { arrow: true, color: C.gris });
  });
  d.pill("Typé et fonctionnel : signalé ici", 72 + 296 - 30, 416, 308, { fill: C.greenL, size: 17, h: 44 });
  d.pill("JavaScript : découvert ici, parfois chez l'utilisateur", 72 + 2 * 296, 416, 544, { fill: C.redL, size: 17, h: 44 });
  d.at(1);
  d.text("Pas une garantie absolue : un programme qui compile peut encore calculer un mauvais total.", { x: 72, y: 520, w: 1136, h: 60, size: 22, color: C.texte });
  d.foot(); d.notes(5, "clic : la limite (pas une garantie absolue)");

  // 6 · spectrum
  d.slide(); d.head("Elm, ReScript, TypeScript", "Trois langages, un spectre", P(3));
  d.text("Le compilateur impose", { x: 72, y: 172, w: 400, h: 24, size: 18, bold: true, color: C.gris });
  d.text("L'intégration à JavaScript prime", { x: 808, y: 172, w: 400, h: 24, size: 18, bold: true, color: C.gris, align: "right" });
  d.line(76, 220, 1204, 220, { color: C.perv, lw: 3 });
  [["elm", "2012", "Purement fonctionnel", ["Uniquement pour les interfaces web", "Pas de null, pas de mutation", "Une seule architecture"]],
   ["res", "", "Le typage d'OCaml", ["Syntaxe proche de JavaScript", "Produit du JavaScript lisible", "S'utilise avec React"]],
   ["ts", "2012", "JavaScript typé", ["Typage graduel", "Style fonctionnel possible, pas imposé", "Le plus répandu des trois"]]]
    .forEach(([l, year, sub, items], i) => {
      d.at(i + 1);
      const x = 72 + i * 386;
      d.oval({ x: x + 171, y: 209, w: 22, h: 22, fill: C.charbon });
      d.rect({ x, y: 256, w: 364, h: 300, r: 18, fill: C.blanc });
      d.chip(l, x + 28, 280);
      if (year) d.text(year, { x: x + 28 + CHIPW[l] + 14, y: 280, w: 100, h: 40, size: 18, color: C.gris, valign: "middle" });
      d.text(sub, { x: x + 28, y: 340, w: 310, h: 32, size: 24, bold: true });
      bullets(d, items, { x: x + 28, y: 386, w: 312, h: 160, size: 19 });
    });
  d.at(4);
  d.text("Aucun n'est le meilleur dans l'absolu. Le chapitre 5 les compare sur six critères.", { x: 72, y: 584, w: 1136, h: 30, size: 21, color: C.texte });
  d.foot(); d.notes(6, "clics : Elm, ReScript, TypeScript, puis la phrase du bas");

  // 7 · course path
  d.slide(); d.head("Le parcours et le fil rouge", "Le parcours", P(4));
  const W = [200, 142, 142, 142, 142, 142, 142];
  const X = W.map((_, i) => 72 + W.slice(0, i).reduce((a, b) => a + b, 0) + i * 14);
  const CH = [["Les bases fonctionnelles", C.blanc], ["Elm", C.elm], ["ReScript", C.res], ["TypeScript", C.ts], ["Comparaison", C.blanc], ["Cas pratique", C.blanc], ["Conclusion", C.blanc]];
  const group = i => (i === 0 ? 1 : i <= 3 ? 2 : 3);
  CH.forEach(([t, fill], i) => {
    d.at(group(i));
    d.rect({ x: X[i], y: 220, w: W[i], h: 196, r: 16, fill, line: i === 0 ? C.charbon : undefined, lw: 3 });
    d.text(String(i + 1), { x: X[i] + 18, y: 240, w: 80, h: 56, size: 48, bold: true });
    d.text(t, { x: X[i] + 14, y: 318, w: W[i] - 22, h: 80, size: 18, bold: true, lineSpacingMultiple: 1.05 });
    if (i === 0) d.pill("Vous êtes ici", X[0], 174, 150, { fill: C.charbon, color: C.creme, size: 15, h: 32 });
  });
  [[1, 0, 0, "Fonctions pures, immuabilité, types somme", C.pervXL], [2, 1, 3, "La même Todo List dans les trois langages, et le même statut « Archivée » oublié", C.pervL], [3, 4, 6, "Comparer, pratiquer, conclure", C.trait]]
    .forEach(([k, a, b, t, fill]) => {
      d.at(k, 2);
      d.rect({ x: X[a], y: 438, w: X[b] + W[b] - X[a], h: 96, r: 14, fill });
      d.text(t, { x: X[a] + 16, y: 438, w: X[b] + W[b] - X[a] - 32, h: 96, size: 19, valign: "middle", align: "center" });
    });
  d.foot(); d.notes(7, "clic 1 : chapitre 1 · clic 2 : chapitres 2 à 4 et la Todo List · clic 3 : chapitres 5 à 7");

  // 8 · takeaways
  d.takeaways("1.1 · À retenir", "Trois idées pour la suite", [
    "JavaScript laisse passer des bugs qu'un compilateur peut détecter.",
    "Fonctions pures, immuabilité et types somme en suppriment une grande partie.",
    "Elm, ReScript et TypeScript appliquent ces idées à des degrés différents."],
    "Vidéo suivante", "1.2 · Fonctions pures, immuabilité, effets de bord");
  d.notes(8, "clic : le bandeau de la vidéo suivante");
}

// ====================================================================== 1.2
function v12(d) {
  const P = n => [n, 5];
  d.titleSlide({ chap: CHAP, no: "1.2", title: "Fonctions pures, immuabilité, effets de bord", who: `${WHO} · ESGI Paris`, titleSize: 54 });
  d.notes(0, "carton fixe, sans voix");

  // 1 · pure function
  d.slide(); d.head("La fonction pure", "Une fonction pure", P(1));
  ["Mêmes entrées, même résultat", "Rien de modifié autour d'elle"].forEach((t, i) => {
    const x = 72 + i * 577;
    d.rect({ x, y: 176, w: 559, h: 84, r: 16, fill: C.blanc });
    d.num(i + 1, x + 24, 196, 44);
    d.text(t, { x: x + 88, y: 176, w: 450, h: 84, size: 26, bold: true, valign: "middle" });
  });
  d.at(1);
  d.code('const restantes = (taches) =>\n  taches.filter((t) => !t.faite).length;\n\nrestantes([{ titre: "Courses", faite: false }]);   // 1, à chaque fois', { x: 72, y: 300, w: 1136, size: 21, tag: "js" });
  d.at(2);
  d.rect({ x: 72, y: 516, w: 1136, h: 96, r: 16, fill: C.pervL });
  d.text([R("Transparence référentielle", { bold: true }), R(" : on peut remplacer l'appel par son résultat, ici "), d.ic("1", 24), R(".")], { x: 104, y: 516, w: 1080, h: 96, size: 24, valign: "middle" });
  d.foot(); d.notes(1, "clic 1 : le code · clic 2 : la transparence référentielle");

  // 2 · three impure functions
  d.slide(); d.head("Trois fonctions impures", "Trois façons d'être impure", P(2));
  [["Dépend de l'heure", "const enRetard = (t) =>\n  t.echeance < Date.now();", 190],
   ["Lit une variable extérieure", "let seuil = 3;\n\nconst urgente = (t) =>\n  t.priorite >= seuil;", 270],
   ["Modifie son argument", "function basculer(t) {\n  t.faite = !t.faite;\n  return t;\n}", 300]]
    .forEach(([lab, src, tw], i) => {
      d.at(i + 1);
      d.code(src, { x: 72 + i * 386, y: 196, w: 364, h: 196, size: 20, padL: 20, tag: "js", tagLabel: lab, tagW: tw, tagFill: C.redL, tagSize: 17 });
    });
  d.at(4);
  d.code("const enRetard =\n  (t, maintenant) =>\n    t.echeance < maintenant;", { x: 72, y: 436, w: 364, h: 164, size: 20, padL: 20, tag: "js", tagLabel: "Pure", tagW: 80, tagFill: C.greenL, tagSize: 17 });
  d.rect({ x: 458, y: 436, w: 750, h: 164, r: 16, fill: C.pervL });
  d.text("Passer en paramètre ce que la fonction allait chercher dehors : elle redevient pure.", { x: 494, y: 436, w: 680, h: 164, size: 26, bold: true, valign: "middle", lineSpacingMultiple: 1.1 });
  d.foot(); d.notes(2, "clics : l'heure, la variable extérieure, l'argument modifié, puis la correction");

  // 3 · copy instead of modify
  d.slide(); d.head("L'immuabilité", "Copier au lieu de modifier", P(3));
  d.text("MUTATION", { x: 72, y: 176, w: 400, h: 24, size: 17, bold: true, color: C.red, charSpacing: 1.2 });
  d.text("NOUVELLE VALEUR", { x: 649, y: 176, w: 400, h: 24, size: 17, bold: true, color: C.green, charSpacing: 1.2 });
  [["tache.faite = true", "{ ...tache, faite: true }"], ["taches.push(nouvelle)", "[...taches, nouvelle]"], ["taches.sort(parEcheance)", "taches.toSorted(parEcheance) // ES2023"]]
    .forEach(([a, b], i) => {
      d.at(i + 1);
      const y = 210 + i * 80;
      d.code(a, { x: 72, y, w: 559, h: 64, size: 22, padT: 18, r: 12 });
      d.code(b, { x: 649, y, w: 559, h: 64, size: 22, padT: 18, r: 12 });
    });
  d.at(4);
  d.code("const basculer = (tache) => ({ ...tache, faite: !tache.faite });", { x: 72, y: 486, w: 1136, size: 23, tag: "js", tagLabel: "basculer, version pure", tagW: 240, tagFill: C.greenL, tagSize: 17 });
  d.foot(); d.notes(3, "clics : la tâche, la liste, le tri, puis basculer en version pure");

  // 4 · JavaScript traps
  d.slide(); d.head("L'immuabilité", "Les pièges de JavaScript", P(3));
  d.code('const taches = Object.freeze([\n  { titre: "Courses", faite: false },\n]);\n\ntaches.push({ titre: "Sport" }); // TypeError\ntaches[0].faite = true;          // accepté !', { x: 72, y: 196, w: 700, size: 21, tag: "js", cc: C.res });
  d.at(1);
  card(d, 800, 176, 408, 130, null, [d.ic("const", 20), R(" interdit de réaffecter la variable, pas de modifier son contenu.")], { bsize: 21 });
  d.at(2);
  card(d, 800, 322, 408, 130, null, [d.ic("Object.freeze", 20), R(" ne gèle que le premier niveau : les objets à l'intérieur restent modifiables.")], { bsize: 21 });
  d.rect({ x: 72, y: 512, w: 1136, h: 92, r: 16, fill: C.pervL });
  d.text([R("En JavaScript, l'immuabilité est une discipline. ", { bold: true }), R("En Elm, c'est une règle du langage : aucune syntaxe ne permet de modifier une valeur.")], { x: 104, y: 512, w: 1080, h: 92, size: 21, valign: "middle" });
  d.foot(); d.notes(4, "clic 1 : const · clic 2 : Object.freeze et le bandeau · insert facultatif juste après");
  d.insert("Console du navigateur", "~20 s", [
    "Ouvrir la console (F12) et coller la déclaration de taches avec Object.freeze.",
    "taches.push({ titre: \"Sport\" }) → TypeError : le tableau est gelé.",
    "taches[0].faite = true → accepté, sans erreur.",
    "Afficher taches : la tâche est passée à faite. Deux secondes, puis retour aux diapositives.",
  ], "Diapositive masquée, sautée pendant le diaporama : repère de montage, à garder seulement si l'équipe choisit l'insert. Testé avec Node ; même comportement dans la console du navigateur.");
  d.notes(null, "INSERT FACULTATIF · écran réel, enregistré à part · ~20 s · aucune voix ajoutée");

  // 5 · pure core, thin shell
  d.slide(); d.head("Isoler les effets de bord", "Un noyau pur, une coquille fine", P(4));
  d.text("EFFETS DE BORD", { x: 72, y: 176, w: 330, h: 24, size: 17, bold: true, color: C.gris, charSpacing: 1.2 });
  ["Appel réseau", "Modification du DOM", "Stockage local", "Lecture de l'heure", "Nombre aléatoire"].forEach((t, i) => {
    const y = 210 + i * 56;
    d.rect({ x: 72, y, w: 360, h: 44, r: 10, fill: C.blanc });
    d.text(t, { x: 92, y, w: 320, h: 44, size: 20, valign: "middle" });
  });
  d.at(1);
  d.oval({ x: 600, y: 210, w: 390, h: 390, fill: C.pervM });
  d.oval({ x: 655, y: 265, w: 280, h: 280, fill: C.blanc });
  d.text("COQUILLE · LES EFFETS", { x: 645, y: 226, w: 300, h: 24, size: 15, bold: true, align: "center", charSpacing: 1 });
  d.text("NOYAU PUR", { x: 655, y: 330, w: 280, h: 26, size: 18, bold: true, color: C.esgi, align: "center", charSpacing: 1 });
  d.text("mettreAJour(etat, action)", { x: 655, y: 372, w: 280, h: 26, size: 16, fontFace: MONO, align: "center", nbsp: false });
  d.text("→ nouvel état", { x: 655, y: 404, w: 280, h: 26, size: 16, fontFace: MONO, align: "center", nbsp: false });
  d.text("toute la logique, testable seule", { x: 655, y: 448, w: 280, h: 26, size: 15, color: C.gris, align: "center" });
  [["Affichage", 315], ["Réseau", 405], ["Stockage", 495]].forEach(([t, y]) => {
    const x0 = 795 + Math.sqrt(195 * 195 - (y - 405) ** 2);
    d.line(x0 + 4, y, 1056, y, { arrow: true, color: C.charbon });
    d.text(t, { x: 1066, y: y - 16, w: 142, h: 32, size: 21, bold: true, valign: "middle" });
  });
  d.at(2);
  d.rect({ x: 72, y: 506, w: 400, h: 100, r: 16, fill: C.pervL });
  d.text("Le principe de l'architecture Elm (chapitre 2), et de Redux.", { x: 96, y: 506, w: 352, h: 100, size: 20, bold: true, valign: "middle" });
  d.foot(); d.notes(5, "clic 1 : le schéma noyau / coquille · clic 2 : le lien avec Elm et Redux");

  // 6 · higher-order functions
  d.slide(); d.head("Ordre supérieur et composition", "Fonctions d'ordre supérieur", P(5));
  [["const restantes = taches.filter((t) => !t.faite);", "garder", "filter"],
   ["const titres    = restantes.map((t) => t.titre);", "transformer", "map"],
   ["const nbFaites  = taches.reduce((n, t) => (t.faite ? n + 1 : n), 0);", "résumer", "reduce"]]
    .forEach(([src, word, fn], i) => {
      d.at(i + 1);
      const y = 186 + i * 108;
      d.code(src, { x: 72, y, w: 840, h: 84, size: 19, padT: 28, r: 14 });
      d.rect({ x: 930, y, w: 278, h: 84, r: 14, fill: C.blanc });
      d.text(word, { x: 954, y, w: 160, h: 84, size: 27, bold: true, valign: "middle" });
      d.text(fn, { x: 1100, y, w: 90, h: 84, size: 18, fontFace: MONO, color: C.gris, valign: "middle", align: "right" });
    });
  d.text("Aucune de ces lignes ne modifie la liste d'origine : chacune renvoie une nouvelle valeur.", { x: 72, y: 528, w: 1136, h: 30, size: 21, color: C.texte });
  d.foot(); d.notes(6, "clics : filter, map, reduce (la phrase du bas arrive avec reduce)");

  // 7 · composition
  d.slide(); d.head("Ordre supérieur et composition", "Composer", P(5));
  d.code("const pipe = (...fonctions) => (valeur) =>\n  fonctions.reduce((v, f) => f(v), valeur);\n\nconst titresRestants = pipe(\n  (taches) => taches.filter((t) => !t.faite),\n  (taches) => taches.map((t) => t.titre),\n);", { x: 72, y: 196, w: 700, size: 21, tag: "js" });
  [["taches", true], ["garder les restantes", false], ["prendre les titres", false], ["titres restants", true]].forEach(([t, mono], i) => {
    const y = 176 + i * 92;
    d.rect({ x: 820, y, w: 388, h: 58, r: 12, fill: mono ? C.pervL : C.blanc });
    d.text(t, { x: 820, y, w: 388, h: 58, size: 21, bold: !mono, align: "center", valign: "middle", fontFace: mono ? MONO : "Roboto" });
    if (i < 3) d.line(1014, y + 62, 1014, y + 88, { arrow: true, color: C.gris });
  });
  d.at(1);
  d.chip("elm", 72, 560, { label: "Elm  |>", w: 116 });
  d.chip("res", 202, 560, { label: "ReScript  ->", w: 150 });
  d.text("JavaScript : un opérateur équivalent est encore à l'étude.", { x: 372, y: 560, w: 800, h: 40, size: 20, color: C.gris, valign: "middle" });
  d.foot(); d.notes(7, "clic : les opérateurs Elm et ReScript");

  // 8 · takeaways
  d.takeaways("1.2 · À retenir", "Trois réflexes", [
    "Une fonction pure ne dépend que de ses paramètres et ne modifie rien.",
    "On ne modifie pas une donnée : on en crée une nouvelle.",
    "Les effets de bord se regroupent dans une coquille fine, autour d'un noyau pur."],
    "Vidéo suivante", "1.3 · Types somme et pattern matching");
  d.notes(8, "clic : le bandeau de la vidéo suivante");
}

// ====================================================================== 1.3
function v13(d) {
  const P = n => [n, 5];
  d.titleSlide({ chap: CHAP, no: "1.3", title: "Types somme et pattern matching", who: `${WHO} · ESGI Paris` });
  d.notes(0, "carton fixe, sans voix");

  // 1 · product and sum
  d.slide(); d.head("« Et » et « ou »", "Type produit, type somme", P(1));
  [["Type produit", "« et »", [R("Une tâche a un id, "), R("et", { bold: true }), R(" un titre, "), R("et", { bold: true }), R(" un statut.")], "{ id, titre, statut }", "js", "Valeurs possibles : ids × titres × statuts"],
   ["Type somme", "« ou »", [R("Un statut est Active, "), R("ou", { bold: true }), R(" Faite.")], "type Statut = Active | Faite", "elm", "Valeurs possibles : 1 + 1 = 2"]]
    .forEach(([h, tag, sentence, src, lang, count], i) => {
      d.at(i + 1);
      const x = 72 + i * 577;
      d.rect({ x, y: 176, w: 559, h: 400, r: 18, fill: C.blanc });
      d.text(h, { x: x + 30, y: 204, w: 330, h: 40, size: 32, bold: true });
      d.pill(tag, x + 559 - 30 - 110, 206, 110, { size: 19, h: 38 });
      d.text(sentence, { x: x + 30, y: 272, w: 499, h: 80, size: 26, color: C.texte });
      d.code(src, { x: x + 30, y: 372, w: 499, h: 86, size: 26, padT: 24, r: 12, lang });
      d.text(count, { x: x + 30, y: 490, w: 499, h: 60, size: 23, color: C.gris });
    });
  d.foot(); d.notes(1, "clic 1 : le type produit · clic 2 : le type somme");

  // 2 · boolean, string or sum type
  d.slide(); d.head("Modéliser un statut", "Booléen, chaîne ou type somme ?", P(2));
  [["Booléen", '{ titre: "Courses", faite: true }', "Deux états, pas un de plus", C.blanc],
   ["Chaîne", '{ titre: "Courses", statut: "Faite " }', "Accepté, avec l'espace en trop", C.redL]]
    .forEach(([lab, src, v, fill], i) => {
      d.at(i + 1);
      const y = 176 + i * 94;
      d.text(lab, { x: 72, y, w: 170, h: 76, size: 24, bold: true, valign: "middle" });
      d.code(src, { x: 250, y, w: 600, h: 76, size: 21, padT: 22, r: 12 });
      d.rect({ x: 870, y, w: 338, h: 76, r: 12, fill });
      d.text(v, { x: 892, y, w: 300, h: 76, size: 20, valign: "middle" });
    });
  d.at(3);
  d.text("Type somme", { x: 72, y: 372, w: 200, h: 40, size: 24, bold: true, valign: "middle" });
  d.pill("Le compilateur refuse tout le reste", 270, 374, 380, { fill: C.greenL, size: 17 });
  [["elm", "elm", "type Statut\n    = Active | Faite"], ["res", "res", "type statut =\n  | Active | Faite"], ["ts", "ts", 'type Statut =\n  "active" | "faite";']]
    .forEach(([tag, lang, src], i) => d.code(src, { x: 72 + i * 386, y: 440, w: 364, h: 116, size: 21, padT: 34, padL: 22, r: 12, tag, lang }));
  d.text([R("« Rendre les états impossibles… impossibles à représenter »", { italic: true }), R("  ·  d'après Richard Feldman, elm-conf 2016")], { x: 72, y: 584, w: 1136, h: 30, size: 19, color: C.gris });
  d.foot(); d.notes(2, "clic 1 : le booléen · clic 2 : la chaîne · clic 3 : le type somme dans les trois langages et la citation");

  // 3 · absence in the type
  d.slide(); d.head("Remplacer null", "L'absence dans le type", P(3));
  [["elm", "elm", "List.head taches", "Maybe Tache", "Just tache ou Nothing"],
   ["res", "res", "taches->Array.get(0)", "option<tache>", "Some(tache) ou None"],
   ["ts", "ts", "taches.at(0)", "Tache | undefined", "Attention : taches[0] reste typé Tache"]]
    .forEach(([l, lang, src, t, sub], i) => {
      d.at(i + 1);
      const y = 178 + i * 102;
      d.chip(l, 72, y + 21);
      d.code(src, { x: 240, y, w: 560, h: 82, size: 24, padT: 24, r: 14, lang });
      d.rect({ x: 818, y, w: 390, h: 82, r: 12, fill: C.blanc });
      d.text(t, { x: 838, y: y + 12, w: 360, h: 28, size: 21, fontFace: MONO, nbsp: false });
      d.text(sub, { x: 838, y: y + 46, w: 360, h: 26, size: 16, color: C.gris, nbsp: false });
    });
  d.at(4);
  d.rect({ x: 72, y: 498, w: 1136, h: 110, r: 18, fill: C.pervL });
  d.text([d.ic("Maybe", 24), R(" est lui-même un type somme")], { x: 104, y: 498, w: 440, h: 110, size: 24, bold: true, valign: "middle" });
  d.code("type Maybe a = Just a | Nothing", { x: 560, y: 518, w: 620, h: 70, size: 23, padT: 20, r: 12, lang: "elm" });
  d.foot(); d.notes(3, "clics : Elm, ReScript, TypeScript, puis Maybe comme type somme");

  // 4 · pattern matching x3
  d.slide(); d.head("Le pattern matching", "Traiter chaque cas", P(4));
  [["elm", "elm", 'libelle statut =\n    case statut of\n        Active ->\n            "À faire"\n\n        Faite ->\n            "Terminée"'],
   ["res", "res", 'let libelle = statut =>\n  switch statut {\n  | Active => "À faire"\n  | Faite => "Terminée"\n  }'],
   ["ts", "ts", 'function libelle(\n  statut: Statut\n): string {\n  switch (statut) {\n    case "active":\n      return "À faire";\n    case "faite":\n      return "Terminée";\n  }\n}']]
    .forEach(([tag, lang, src], i) => { d.at(i + 1); d.code(src, { x: 72 + i * 386, y: 200, w: 364, h: 400, size: 21, padL: 22, tag, lang }); });
  d.foot(); d.notes(4, "clics : Elm, ReScript, TypeScript");

  // 5 · opening the box
  d.slide(); d.head("Le pattern matching", "Ouvrir la boîte", P(4));
  d.code('case List.head taches of\n    Just tache ->\n        tache.titre\n\n    Nothing ->\n        "Aucune tâche"', { x: 72, y: 200, w: 559, h: 270, size: 21, tag: "elm", lang: "elm" });
  d.at(1);
  d.code('switch taches->Array.get(0) {\n| Some(tache) => tache.titre\n| None => "Aucune tâche"\n}', { x: 649, y: 200, w: 559, h: 270, size: 21, tag: "res", lang: "res" });
  d.rect({ x: 72, y: 500, w: 1136, h: 96, r: 16, fill: C.pervL });
  d.text("Impossible d'utiliser la tâche sans avoir traité le cas où elle n'existe pas.", { x: 104, y: 500, w: 1080, h: 96, size: 25, bold: true, valign: "middle" });
  d.foot(); d.notes(5, "clic : la version ReScript et le bandeau");

  // 6 · a third status
  d.slide(); d.head("L'exhaustivité", "Un troisième statut", P(5));
  d.code("type Statut\n    = Active\n    | Faite\n    | Archivee", { x: 72, y: 196, w: 559, h: 304, size: 24, tag: "elm", lang: "elm", hiLine: 3 });
  d.at(1);
  d.code('libelle statut =\n    case statut of\n        Active ->\n            "À faire"\n\n        Faite ->\n            "Terminée"', { x: 649, y: 196, w: 559, h: 304, size: 16, padT: 32, tag: "elm", tagLabel: "libelle", tagW: 90, lang: "elm" });
  d.rect({ x: 672, y: 448, w: 513, h: 38, r: 8, line: C.ts, lw: 1.5, dash: "dash" });
  d.text("Archivee ->  ???", { x: 694, y: 448, w: 470, h: 38, size: 17, fontFace: MONO, color: C.ts, valign: "middle", nbsp: false });
  d.at(2);
  d.rect({ x: 72, y: 522, w: 1136, h: 100, r: 18, fill: C.pervL });
  d.text("Qui vous prévient ?", { x: 104, y: 522, w: 560, h: 100, size: 40, bold: true, valign: "middle" });
  d.at(3);
  d.chip("elm", 700, 536, { label: "Elm ?", w: 90 });
  d.chip("res", 802, 536, { label: "ReScript ?", w: 140 });
  d.chip("ts", 954, 536, { label: "TypeScript ?", w: 158 });
  d.text("Réponses aux chapitres 2, 3 et 4", { x: 700, y: 584, w: 480, h: 26, size: 17, color: C.texte });
  d.foot(); d.notes(6, "clic 1 : libelle et la branche manquante · clic 2 : la question · clic 3 : les trois langages");

  // 7 · the default-branch trap
  d.slide(); d.head("L'exhaustivité", "Le piège de la branche par défaut", P(5));
  d.code('case statut of\n    Active ->\n        "À faire"\n\n    _ ->\n        "Terminée"  -- Archivee arrive ici', { x: 72, y: 196, w: 640, h: 300, size: 22, tag: "elm", lang: "elm", hiLine: 4, hiColor: "6B3A30", cc: C.res });
  d.rect({ x: 740, y: 176, w: 468, h: 320, r: 18, fill: C.blanc });
  d.text("À ÉVITER", { x: 768, y: 198, w: 300, h: 22, size: 16, bold: true, color: C.red, charSpacing: 1.2 });
  d.text([R("La branche par défaut ("), d.ic("_", 20), R(" en Elm et ReScript, "), d.ic("default", 20), R(" en TypeScript) attrape aussi les cas ajoutés plus tard.")], { x: 768, y: 228, w: 412, h: 100, size: 20, lineSpacingMultiple: 1.15 });
  d.text("À FAIRE", { x: 768, y: 350, w: 300, h: 22, size: 16, bold: true, color: C.green, charSpacing: 1.2 });
  d.text("Une branche par cas : c'est ce qui permet au compilateur de vous prévenir.", { x: 768, y: 380, w: 412, h: 90, size: 20, lineSpacingMultiple: 1.15 });
  d.text("Ici, une tâche archivée s'afficherait comme terminée, sans aucun message.", { x: 72, y: 528, w: 1136, h: 30, size: 21, color: C.texte });
  d.foot(); d.notes(7, "pas de clic");

  // 8 · takeaways
  d.takeaways("1.3 · À retenir", "Le type décrit tous les cas", [
    "Un type somme liste tous les cas possibles, et rien d'autre.",
    "L'absence s'écrit dans le type : Maybe, option, T | undefined.",
    "Le pattern matching traite chaque cas ; sans branche par défaut, le compilateur vérifie qu'aucun n'est oublié."],
    "Chapitre suivant", "2.1 · L'architecture Elm");
  d.notes(8, "clic : le bandeau du chapitre suivant");
}

const TITLES = { "1.1": "Pourquoi la programmation fonctionnelle sur le Web", "1.2": "Fonctions pures, immuabilité, effets de bord", "1.3": "Types somme et pattern matching" };
const d = new Deck({ title: `${VIDEO} · ${TITLES[VIDEO]}`, author: WHO, footer: `${VIDEO} · ${TITLES[VIDEO]}`, data });
({ "1.1": v11, "1.2": v12, "1.3": v13 })[VIDEO](d);
d.write(OUT).then(f => console.log("wrote", f));
