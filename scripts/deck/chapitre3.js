// Chapitre 3 · ReScript : diapositives des vidéos 3.1 et 3.2 (Mohed Abbas).
// node chapitre3.js <video 3.1|3.2> <script.json from parse_script.py> <out.pptx>
// Then: python3 animate.py <out.pptx>   (see build-c.sh)
const fs = require("fs");
const path = require("path");
const { Deck, C, MONO, px } = require("./lib");
const [VIDEO, JSON_PATH, OUT] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
const WHO = "Mohed Abbas";
const R = (text, opt = {}) => ({ text, options: opt });

// a compiler error, in a light red panel (mono)
function err(d, text, x, y, w, h, size = 17) {
  d.rect({ x, y, w, h, r: 12, fill: C.redL });
  d.text(text, { x: x + 20, y, w: w - 40, h, size, fontFace: MONO, color: C.red, valign: "middle", lineSpacingMultiple: 1.1, nbsp: false });
}
// a one-line message on a coloured band
function band(d, runs, x, y, w, h, fill = C.pervL, size = 22) {
  d.rect({ x, y, w, h, r: 16, fill });
  d.text(runs, { x: x + 26, y, w: w - 52, h, size, bold: true, valign: "middle", lineSpacingMultiple: 1.15 });
}
function ecran(d, id) {
  const s = data.slides.find(x => x.id === id);
  const m = s.screen.match(/Fichiers? d'arrivée : `([^`]+)`/);
  d.ecran(id, s.title, m ? `Fichiers : ${m[1]}` : "", s.gestes);
  d.notes(id, "ÉCRAN DE CODE · enregistré à part (OBS, QuickTime) · voix et gestes ci-dessous");
}
function screenshot(d, file, x, y, w, alt) {
  const [iw, ih] = [752, 524];
  d.S.addImage({ path: path.join(__dirname, "img", "ch3", `${file}.png`), x: px(x), y: px(y), w: px(w), h: px(w * ih / iw), altText: alt, objectName: d.name() });
}

// ====================================================================== 3.1
function v31(d) {
  const CHAP = "Chapitre 3 · ReScript";
  const P = n => [n, 7];
  d.titleSlide({ chap: CHAP, no: "3.1", title: "ReScript : le typage\nd'OCaml pour le Web", who: `${WHO} · ESGI Paris`, titleSize: 54 });
  d.notes(0, "carton fixe, sans voix");

  // 1 · from OCaml to ReScript
  d.slide(); d.head("ReScript, d'où vient-il ?", "D'OCaml à ReScript", P(1));
  d.line(86, 262, 1194, 262, { color: C.pervM, lw: 4 });
  [["1996", "OCaml", "Un langage fonctionnel typé, venu de la recherche française (Inria)."],
   ["2016", "BuckleScript", "Un compilateur qui transforme OCaml en JavaScript lisible."],
   ["2016", "Reason", "Une syntaxe proche de JavaScript pour le même langage."],
   ["2020", "ReScript", "BuckleScript change de nom et prend sa propre syntaxe, inspirée de Reason."]]
    .forEach(([an, nom, txt], i) => {
      d.at(i + 1);
      const x = 72 + i * 290, last = i === 3;
      d.oval({ x: x + 14, y: 248, w: 28, h: 28, fill: last ? C.perv : C.res });
      d.text(an, { x: x + 8, y: 190, w: 200, h: 46, size: 30, bold: true, color: C.esgi });
      d.rect({ x, y: 304, w: 266, h: 250, r: 18, fill: last ? C.pervL : C.blanc });
      d.text(nom, { x: x + 24, y: 326, w: 220, h: 40, size: 27, bold: true });
      d.text(txt, { x: x + 24, y: 378, w: 220, h: 164, size: 20, color: C.texte, lineSpacingMultiple: 1.15 });
    });
  d.foot(); d.notes(1, "clics : OCaml, BuckleScript, Reason, ReScript");

  // 2 · variants
  d.slide(); d.head("Les types somme", "Les variants", P(2));
  d.code(`type statut = Active | Faite | Archivee

let libelle = statut =>
  switch statut {
  | Active => "À faire"
  | Faite => "Terminée"
  | Archivee => "Archivée"
  }`, { x: 72, y: 196, w: 600, size: 20, tag: "res", lang: "res" });
  d.at(1);
  d.code(`type action =
  | Ajouter(string)
  | Basculer(int)
  | Supprimer(int)`, { x: 704, y: 196, w: 504, size: 20, lang: "res" });
  d.text([R("Un constructeur peut porter une valeur : c'est le "), d.ic("Msg", 20), R(" d'Elm.")], { x: 704, y: 380, w: 504, h: 70, size: 20, color: C.texte, lineSpacingMultiple: 1.15 });
  d.at(2);
  band(d, "Comme en Elm : le compilateur connaît tous les cas, et prévient s'il en manque un.", 72, 534, 1136, 84);
  d.foot(); d.notes(2, "clic 1 : le variant qui porte des données · clic 2 : le bandeau");

  // 3 · option
  d.slide(); d.head("L'absence de valeur", "Pas de null, mais option", P(3));
  d.code(`let trouvee = taches->Array.find(tache => tache.id == 2)
Console.log(trouvee.titre)`, { x: 72, y: 196, w: 1136, size: 21, tag: "res", lang: "res", hiLine: 1, hiColor: "7A3A2A" });
  err(d, "This has type: option<tache>\nBut it's expected to have type: tache", 72, 330, 1136, 80, 18);
  d.at(1);
  d.code(`switch trouvee {
| Some(tache) => Console.log(tache.titre)
| None => Console.log("Aucune tâche")
}`, { x: 72, y: 436, w: 640, size: 18, lang: "res" });
  d.at(2);
  band(d, [d.ic("option", 22), R(" est le "), d.ic("Maybe", 22), R(" d'Elm : l'absence de valeur est dans le type.")], 744, 436, 464, 182, C.greenL, 22);
  d.foot(); d.notes(3, "clic 1 : la correction avec switch · clic 2 : le lien avec Maybe");

  // 4 · inference
  d.slide(); d.head("L'inférence de types", "Des types, sans les écrire", P(4));
  d.code(`let restantes = taches =>
  taches->Array.filter(tache => tache.statut == Active)->Array.length
// array<tache> => int`, { x: 72, y: 186, w: 1136, size: 20, tag: "res", lang: "res" });
  d.at(1);
  d.code(`let message = restantes(taches) ++ " tâches restantes"`, { x: 72, y: 352, w: 1136, h: 62, size: 20, padT: 18, lang: "res" });
  err(d, "This has type: int\nBut string concatenation is expecting: string\nYou can convert int to string with Int.toString.", 72, 424, 1136, 100, 17);
  d.at(2);
  band(d, [d.ic("Int.toString(restantes(taches))", 20), R(" : aucune conversion implicite, on la demande.")], 72, 544, 1136, 76, C.greenL, 21);
  d.foot(); d.notes(4, "clic 1 : l'erreur de concaténation · clic 2 : la correction");

  // 5 · pipe and records
  d.slide(); d.head("Le pipe et les records", "Transformer sans modifier", P(5));
  d.code(`taches
->Array.filter(tache => tache.statut != Archivee)
->Array.map(tache => tache.titre)`, { x: 72, y: 186, w: 1136, size: 21, tag: "res", lang: "res" });
  d.at(1);
  d.code(`premiere.statut = Faite`, { x: 72, y: 356, w: 548, h: 62, size: 20, padT: 18, lang: "res" });
  err(d, "The record field statut is not mutable", 72, 428, 548, 62, 16);
  d.code(`let faite = {...premiere, statut: Faite}`, { x: 660, y: 356, w: 548, h: 62, size: 19, padT: 18, lang: "res" });
  d.rect({ x: 660, y: 428, w: 548, h: 62, r: 12, fill: C.greenL });
  d.text("Une nouvelle tâche, comme en Elm.", { x: 684, y: 428, w: 500, h: 62, size: 19, bold: true, valign: "middle" });
  d.at(2);
  band(d, "Les records sont immuables. Les tableaux restent des tableaux JavaScript : on évite de les modifier.", 72, 516, 1136, 100, C.warnL, 21);
  d.foot(); d.notes(5, "clic 1 : la modification refusée et la copie · clic 2 : la nuance sur les tableaux");

  // 6 · generated JavaScript
  d.slide(); d.head("La compilation", "Le JavaScript produit", P(6));
  d.code(`let restantes = taches =>
  taches->Array.filter(tache => tache.statut == Active)->Array.length`, { x: 72, y: 186, w: 1136, size: 17, tag: "res", tagLabel: "Taches.res", tagW: 130, tagSize: 16, lang: "res" });
  d.code(`function restantes(taches) {
  return taches.filter(tache => tache.statut === "Active").length;
}`, { x: 72, y: 322, w: 1136, size: 17, tag: "js", tagLabel: "Taches.res.mjs", tagW: 170, tagSize: 16, lang: "js" });
  d.at(1);
  d.code(`if (trouvee !== undefined) {
  console.log(trouvee.titre);
} else {
  console.log("Aucune tâche");
}`, { x: 72, y: 500, w: 560, size: 14, lh: 1.1, padT: 20, lang: "js" });
  d.text([R("Le "), d.ic("switch", 16), R(" sur une option, une fois compilé :")], { x: 72, y: 470, w: 560, h: 24, size: 16, color: C.gris });
  d.at(2);
  band(d, "Pas de bibliothèque à charger : le résultat ressemble à du JavaScript écrit à la main.", 664, 470, 544, 164, C.pervL, 21);
  d.foot(); d.notes(6, "clic 1 : l'option compilée · clic 2 : le bandeau");

  // 7 · bindings
  d.slide(); d.head("L'interopérabilité", "Appeler du JavaScript existant", P(7));
  d.code(`export function capitaliser(texte) {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}`, { x: 72, y: 186, w: 1136, size: 18, tag: "js", tagLabel: "outils.js", tagW: 120, tagSize: 16, lang: "js" });
  d.code(`@module("./outils.js")
external capitaliser: string => string = "capitaliser"

let titre = capitaliser("faire les courses")`, { x: 72, y: 352, w: 680, size: 18, tag: "res", lang: "res" });
  d.at(1);
  d.code(`import * as OutilsJs from "./outils.js";
let titre = OutilsJs.capitaliser("faire les courses");`, { x: 72, y: 546, w: 680, h: 84, size: 15, padT: 18, lang: "js" });
  d.at(2);
  d.rect({ x: 784, y: 352, w: 424, h: 278, r: 16, fill: C.warnL });
  d.text("Un binding est une promesse", { x: 808, y: 372, w: 376, h: 34, size: 22, bold: true });
  d.text("ReScript ne lit pas le JavaScript : il croit le type qu'on lui donne. Si ce type est faux, l'erreur arrive à l'exécution.",
    { x: 808, y: 416, w: 376, h: 200, size: 19, color: C.texte, lineSpacingMultiple: 1.15 });
  d.foot(); d.notes(7, "clic 1 : le JavaScript produit · clic 2 : la mise en garde");

  d.takeaways("3.1 · À retenir", "Les types d'OCaml, pour le Web", [
    "ReScript reprend le système de types d'OCaml, avec une syntaxe proche de JavaScript.",
    "Variants, option, records immuables et pipe : les idées d'Elm, sans null.",
    "Le JavaScript produit est lisible, et les bindings appellent le code existant.",
  ], "Vidéo suivante", "3.2 · La Todo List en ReScript et React");
  d.notes(8, "clic : le bandeau de la vidéo suivante");
}

// ====================================================================== 3.2
function v32(d) {
  const CHAP = "Chapitre 3 · ReScript";
  d.titleSlide({ chap: CHAP, no: "3.2", title: "La Todo List en ReScript et React", who: `${WHO} · ESGI Paris`, titleSize: 54 });
  d.notes(0, "carton fixe, sans voix");

  d.slide(); d.head("Live coding", "Ce qu'on va construire", [1, 2]);
  d.rect({ x: 72, y: 176, w: 600, h: 440, r: 18, fill: C.blanc });
  screenshot(d, "todo-res-finale", 96, 196, 552, "La Todo List terminée : champ de saisie, trois filtres, quatre tâches dont une archivée, pastilles de couleur");
  ["Le point de départ, puis basculer et supprimer", "Filtrer la liste", "Archivée : avertissement, puis erreur", "Un composant JavaScript existant"].forEach((t, i) => {
    d.at(i + 1);
    const y = 182 + i * 108;
    d.rect({ x: 704, y, w: 504, h: 92, r: 16, fill: i === 3 ? C.pervL : C.blanc });
    d.num(i + 1, 726, y + 24, 44, i === 3 ? C.perv : C.res);
    d.text(t, { x: 790, y, w: 400, h: 92, size: 23, bold: true, valign: "middle", lineSpacingMultiple: 1.05 });
  });
  d.foot(); d.notes(1, "clics : les quatre étapes · ensuite, écrans de code enregistrés à part");

  [2, 3, 4, 5].forEach(id => ecran(d, id));

  d.takeaways("3.2 · À retenir", "La même architecture, un réglage de plus", [
    "Un variant d'actions, un reducer qui renvoie un nouvel état, React pour l'affichage.",
    "Un cas oublié : un avertissement, puis une erreur à l'exécution. \"+8\" le rend bloquant.",
    "Un binding utilise une fonction ou un composant JavaScript, sans vérification.",
  ], "Chapitre suivant", "4.1 · TypeScript   ·   Cas pratique, partie 2");
  d.notes(6, "clic : le bandeau du chapitre suivant");
}

const d = new Deck({ title: `${VIDEO} · ${data.title}`, author: WHO, footer: `${VIDEO} · ${data.title}`, data });
({ "3.1": v31, "3.2": v32 })[VIDEO](d);
d.write(OUT).then(() => console.log("écrit", OUT));
