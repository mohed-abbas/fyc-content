// Chapitre 2 · Elm et cas pratique : diapositives des vidéos 2.1, 2.2 et 6.1 (Iles Asma).
// node chapitre2.js <video 2.1|2.2|6.1> <script.json from parse_script.py> <out.pptx>
// Then: python3 animate.py <out.pptx>   (see build-b.sh)
const fs = require("fs");
const path = require("path");
const { Deck, C, MONO, px, pt } = require("./lib");
const [VIDEO, JSON_PATH, OUT] = process.argv.slice(2);
const data = JSON.parse(fs.readFileSync(JSON_PATH, "utf8"));
const WHO = "Iles Asma";
const R = (text, opt = {}) => ({ text, options: opt });

function card(d, x, y, w, h, title, body, o = {}) {
  d.rect({ x, y, w, h, r: 16, fill: o.fill || C.blanc });
  if (title) d.text(title, { x: x + 26, y: y + 20, w: w - 52, h: 34, size: o.tsize || 23, bold: true });
  if (body) d.text(body, { x: x + 26, y: y + (title ? 60 : 22), w: w - 52, h: h - (title ? 70 : 34), size: o.bsize || 19, color: C.texte, lineSpacingMultiple: 1.15 });
}
// a box of the Elm cycle: name in mono + subtitle
function node(d, x, y, w, h, name, sub, fill = C.blanc) {
  d.rect({ x, y, w, h, r: 16, fill });
  d.text(name, { x, y: y + 16, w, h: 36, size: 28, bold: true, fontFace: MONO, align: "center", nbsp: false });
  d.text(sub, { x: x + 12, y: y + 56, w: w - 24, h: h - 62, size: 16, color: C.texte, align: "center", nbsp: false });
}
function ecran(d, id) {
  const s = data.slides.find(x => x.id === id);
  const file = (s.screen.match(/Fichier d'arrivée : `([^`]+)`/) || s.screen.match(/(?:Dossier|Fichier) : `([^`]+)`/) || [])[1];
  d.ecran(id, s.title, file ? `Fichier : ${file}` : "", s.gestes);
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

// ====================================================================== 2.1
function v21(d) {
  const CHAP = "Chapitre 2 · Elm";
  const P = n => [n, 7];
  d.titleSlide({ chap: CHAP, no: "2.1", title: "L'architecture Elm : Model, Update, View", who: `${WHO} · ESGI Paris`, titleSize: 52 });
  d.notes(0, "carton fixe, sans voix");

  // 1 · one language, one architecture
  d.slide(); d.head("Elm, en une phrase", "Un langage, une architecture", P(1));
  [["Purement fonctionnel", "Pas de mutation, pas de null. Toutes les fonctions sont pures."],
   ["Compilé en JavaScript", "Le navigateur exécute du JavaScript produit par le compilateur."],
   ["Une seule architecture", "The Elm Architecture : la même structure dans toutes les applications."]]
    .forEach(([t, b], i) => {
      d.at(i + 1);
      const x = 72 + i * 386;
      d.rect({ x, y: 196, w: 364, h: 330, r: 18, fill: i === 2 ? C.pervL : C.blanc });
      d.num(i + 1, x + 28, 226, 48, i === 2 ? C.perv : C.elm);
      d.text(t, { x: x + 28, y: 296, w: 310, h: 80, size: 27, bold: true, lineSpacingMultiple: 1.05 });
      d.text(b, { x: x + 28, y: 390, w: 310, h: 120, size: 20, color: C.texte, lineSpacingMultiple: 1.15 });
    });
  d.foot(); d.notes(1, "clics : pur, compilé en JavaScript, une seule architecture");

  // 2 · the cycle
  d.slide(); d.head("Le cycle", "Le cycle d'une application Elm", P(2));
  d.at(1);
  node(d, 80, 330, 240, 116, "Model", "l'état de l'application, à un instant donné", C.pervL);
  d.at(2);
  d.line(320, 360, 420, 250, { arrow: true, lw: 2.5 });
  node(d, 420, 184, 270, 110, "view", "Model → Html Msg");
  d.line(690, 238, 812, 238, { arrow: true, lw: 2.5 });
  d.rect({ x: 820, y: 174, w: 360, h: 170, r: 14, fill: C.blanc, line: C.charbon, lw: 1.2 });
  d.rect({ x: 820, y: 174, w: 360, h: 34, r: 14, fill: C.trait });
  [0, 1, 2].forEach(k => d.oval({ x: 836 + k * 20, y: 185, w: 12, h: 12, fill: [C.red, C.ts, C.green][k] }));
  d.text("la page", { x: 820, y: 214, w: 360, h: 40, size: 24, bold: true, align: "center" });
  d.text("Mes tâches · ☐ Faire les courses", { x: 840, y: 262, w: 320, h: 60, size: 17, color: C.gris, align: "center" });
  d.oval({ x: 478, y: 330, w: 150, h: 150, fill: C.charbon });
  d.text("runtime Elm", { x: 478, y: 368, w: 150, h: 34, size: 19, bold: true, color: C.creme, align: "center" });
  d.text("met à jour le DOM", { x: 486, y: 404, w: 134, h: 44, size: 14, color: "BDB1A0", align: "center" });
  d.at(3);
  d.line(1000, 344, 1000, 488, { arrow: true, lw: 2.5 });
  d.text("clic, saisie…", { x: 1012, y: 400, w: 180, h: 30, size: 17, color: C.gris });
  node(d, 870, 496, 260, 110, "Msg", "ce qui s'est passé");
  d.at(4);
  d.line(870, 550, 698, 550, { arrow: true, lw: 2.5 });
  node(d, 420, 496, 270, 110, "update", "Msg → Model → Model");
  d.line(420, 540, 300, 450, { arrow: true, lw: 2.5 });
  d.foot(); d.notes(2, "clic 1 : Model · clic 2 : view, la page et le runtime · clic 3 : Msg · clic 4 : update et le retour au modèle");

  // 3 · the model
  d.slide(); d.head("Le modèle", "Model : l'état, et seulement l'état", P(3));
  d.code("type alias Model =\n    { taches : List Tache\n    , saisie : String\n    }\n\ninit : Model\ninit =\n    { taches = []\n    , saisie = \"\"\n    }", { x: 72, y: 196, w: 600, size: 20, lh: 1.2, tag: "elm", lang: "elm" });
  d.at(1);
  d.rect({ x: 704, y: 176, w: 504, h: 330, r: 18, fill: C.blanc });
  d.text("Le type produit du chapitre 1", { x: 732, y: 198, w: 450, h: 30, size: 20, bold: true, color: C.gris });
  d.code("type alias Tache =\n    { id : Int\n    , titre : String\n    , statut : Statut\n    }", { x: 732, y: 246, w: 448, h: 230, size: 22, padT: 26, r: 12, lang: "elm" });
  d.rect({ x: 704, y: 526, w: 504, h: 104, r: 16, fill: C.pervL });
  d.text("Pas de fonctions, pas de DOM : si une information est à l'écran, elle vient du modèle.", { x: 728, y: 526, w: 460, h: 104, size: 21, bold: true, valign: "middle" });
  d.foot(); d.notes(3, "clic : le type Tache et le bandeau");

  // 4 · messages
  d.slide(); d.head("Les messages", "Msg : tout ce qui peut arriver", P(4));
  d.code("type Msg\n    = SaisieModifiee String\n    | Ajouter", { x: 72, y: 210, w: 620, h: 190, size: 28, tag: "elm", lang: "elm" });
  d.at(1);
  [["l'utilisateur tape : le message transporte le nouveau texte", 268], ["l'utilisateur valide le formulaire", 318]].forEach(([t, y]) => {
    d.line(700, y + 18, 744, y + 18, { arrow: true, color: C.gris });
    d.text(t, { x: 756, y, w: 452, h: 44, size: 19, color: C.texte, valign: "middle" });
  });
  d.at(2);
  d.rect({ x: 72, y: 452, w: 1136, h: 110, r: 18, fill: C.pervL });
  d.text([R("Un type somme, comme "), d.ic("Statut", 24), R(" au chapitre 1 : un message est l'un de ces cas, et rien d'autre.")], { x: 104, y: 452, w: 1080, h: 110, size: 24, bold: true, valign: "middle" });
  d.foot(); d.notes(4, "clic 1 : ce que porte chaque message · clic 2 : le rappel du type somme");

  // 5 · update
  d.slide(); d.head("update", "update : un message, un nouveau modèle", P(4));
  d.code("update : Msg -> Model -> Model\nupdate msg model =\n    case msg of\n        SaisieModifiee texte ->\n            { model | saisie = texte }\n\n        Ajouter ->\n            { model\n                | taches = model.taches ++ [ nouvelleTache model ]\n                , saisie = \"\"\n            }\n\nnouvelleTache : Model -> Tache\nnouvelleTache model =\n    Tache (List.length model.taches + 1) model.saisie Active",
    { x: 72, y: 190, w: 800, size: 18, lh: 1.15, tag: "elm", lang: "elm" });
  d.at(1);
  d.rect({ x: 80, y: 190 + 38 + 4 * 18 * 1.2 * 1.15 - 2, w: 784, h: 18 * 1.2 * 1.15 + 2, r: 6, fill: C.green, alpha: 55 });
  d.rect({ x: 896, y: 190, w: 312, h: 190, r: 16, fill: C.greenL });
  d.text([d.ic("{ model | … }", 19), R(" crée un nouvel enregistrement. L'ancien ne change pas.")], { x: 920, y: 206, w: 268, h: 160, size: 20, lineSpacingMultiple: 1.15 });
  d.at(2);
  d.rect({ x: 896, y: 400, w: 312, h: 210, r: 16, fill: C.warnL });
  d.text("Un message sans branche ?", { x: 920, y: 418, w: 268, h: 30, size: 20, bold: true });
  d.text([R("Le compilateur refuse : "), d.ic("MISSING PATTERNS", 18), R(", avec le cas manquant.")], { x: 920, y: 456, w: 268, h: 140, size: 19, color: C.texte, lineSpacingMultiple: 1.15 });
  d.foot(); d.notes(5, "clic 1 : la mise à jour d'enregistrement · clic 2 : l'exhaustivité");

  // 6 · view
  d.slide(); d.head("view et Html Msg", "view : décrire la page", P(5));
  d.code("view : Model -> Html Msg\nview model =\n    div []\n        [ h1 [] [ text \"Mes tâches\" ]\n        , Html.form [ onSubmit Ajouter ]\n            [ input [ value model.saisie, onInput SaisieModifiee ] []\n            , button [] [ text \"Ajouter\" ]\n            ]\n        , ul [] (List.map vueTache model.taches)\n        ]",
    { x: 72, y: 196, w: 840, size: 19, tag: "elm", lang: "elm" });
  d.at(1);
  d.rect({ x: 940, y: 196, w: 268, h: 170, r: 16, fill: C.pervL });
  d.text([d.ic("Html Msg", 20)], { x: 962, y: 212, w: 230, h: 30, size: 20, bold: true });
  d.text("Cette page ne peut produire que des messages de type Msg.", { x: 962, y: 250, w: 230, h: 110, size: 19, color: C.texte, lineSpacingMultiple: 1.15 });
  d.at(2);
  d.code("type Msg\n    = SaisieModifiee String\n    | Ajouter", { x: 940, y: 396, w: 268, h: 130, size: 16, padT: 20, padL: 16, r: 12, lang: "elm" });
  d.text([d.ic("onSubmit", 18), R(" et "), d.ic("onInput", 18), R(" déclarent quel message envoyer, et quand.")], { x: 940, y: 540, w: 268, h: 90, size: 17, color: C.texte, lineSpacingMultiple: 1.1 });
  d.foot(); d.notes(6, "clic 1 : Html Msg · clic 2 : le lien entre les événements et le type Msg");

  // 7 · main and the runtime
  d.slide(); d.head("Ce que le runtime garantit", "Brancher les pièces", P(6));
  d.code("main : Program () Model Msg\nmain =\n    Browser.sandbox { init = init, update = update, view = view }", { x: 72, y: 190, w: 1136, h: 150, size: 22, tag: "elm", lang: "elm" });
  d.at(1);
  [["Les effets passent par le runtime", [R("HTTP, heure, aléatoire : avec "), d.ic("Browser.element", 17), R(", update renvoie une commande ("), d.ic("Cmd Msg", 17), R(") que le runtime exécute.")]],
   ["Pratiquement aucune exception à l'exécution", "Pas de null, pas de cas oublié, pas de type incompatible : tout est vérifié avant."],
   ["Une application facile à suivre", "Chaque changement d'état est un message, traité à un seul endroit."]]
    .forEach(([t, b], i) => {
      const x = 72 + i * 386;
      d.rect({ x, y: 372, w: 364, h: 250, r: 16, fill: i === 1 ? C.greenL : C.blanc });
      d.text(t, { x: x + 24, y: 392, w: 316, h: 64, size: 21, bold: true, lineSpacingMultiple: 1.05 });
      d.text(b, { x: x + 24, y: 466, w: 316, h: 140, size: 18, color: C.texte, lineSpacingMultiple: 1.15 });
    });
  d.foot(); d.notes(7, "clic : les trois garanties");

  // 8 · Redux
  d.slide(); d.head("Ce que le runtime garantit", "Et Redux ?", P(6));
  d.at(1);
  d.rect({ x: 72, y: 176, w: 760, h: 380, r: 18, fill: C.blanc });
  d.chip("elm", 104, 198); d.text("Redux", { x: 470, y: 198, w: 200, h: 40, size: 22, bold: true, valign: "middle" });
  [["Model", "le store"], ["Msg", "une action"], ["update", "un reducer"], ["view", "les composants React"]].forEach(([a, b], i) => {
    const y = 262 + i * 70;
    d.line(104, y - 8, 800, y - 8, { color: C.trait, lw: 1 });
    d.text(a, { x: 104, y, w: 300, h: 52, size: 25, fontFace: MONO, bold: true, valign: "middle", nbsp: false });
    d.text(b, { x: 470, y, w: 330, h: 52, size: 24, valign: "middle" });
  });
  d.at(2);
  d.rect({ x: 860, y: 176, w: 348, h: 380, r: 18, fill: C.pervL });
  d.text("Redux s'inspire d'Elm.", { x: 888, y: 210, w: 300, h: 90, size: 27, bold: true, lineSpacingMultiple: 1.05 });
  d.text("En Redux, ces règles sont des conventions. En Elm, le compilateur les fait respecter.", { x: 888, y: 320, w: 296, h: 210, size: 21, color: C.texte, lineSpacingMultiple: 1.15 });
  d.foot(); d.notes(8, "clic 1 : la correspondance · clic 2 : l'inspiration et la différence");

  d.takeaways("2.1 · À retenir", "Quatre pièces, un cycle", [
    "Une application Elm, c'est quatre pièces : Model, Msg, update, view.",
    "update et view sont pures ; tout changement d'état passe par un message.",
    "Le compilateur vérifie que chaque message est traité et que la vue ne produit que des Msg.",
  ], "Vidéo suivante", "2.2 · La Todo List en Elm");
  d.notes(9, "clic : le bandeau de la vidéo suivante");
}

// ====================================================================== 2.2
function v22(d) {
  const CHAP = "Chapitre 2 · Elm";
  d.titleSlide({ chap: CHAP, no: "2.2", title: "La Todo List en Elm", who: `${WHO} · ESGI Paris`, titleSize: 60 });
  d.notes(0, "carton fixe, sans voix");

  d.slide(); d.head("Live coding", "Ce qu'on va construire", [1, 2]);
  d.rect({ x: 72, y: 176, w: 600, h: 400, r: 18, fill: C.blanc });
  const img = path.join(__dirname, "img", "todo-elm-finale.png");
  d.S.addImage({ path: img, x: px(96), y: px(196), w: px(552), h: px(552 * 464 / 752), altText: "La Todo List terminée : champ de saisie, trois filtres, trois tâches", objectName: d.name() });
  ["Ajouter une tâche", "La basculer et la supprimer", "Filtrer la liste", "Ajouter le statut Archivée"].forEach((t, i) => {
    d.at(i + 1);
    const y = 190 + i * 96;
    d.rect({ x: 704, y, w: 504, h: 80, r: 16, fill: i === 3 ? C.pervL : C.blanc });
    d.num(i + 1, 726, y + 18, 44, i === 3 ? C.perv : C.elm);
    d.text(t, { x: 790, y, w: 400, h: 80, size: 24, bold: true, valign: "middle" });
  });
  d.foot(); d.notes(1, "clics : les quatre étapes · ensuite, écrans de code enregistrés à part");

  [2, 3, 4, 5].forEach(id => ecran(d, id));

  d.takeaways("2.2 · À retenir", "Message par message", [
    "On construit message par message : le type Msg, la branche dans update, puis l'événement dans la vue.",
    "Chaque cas ajouté à un type somme fait apparaître toutes les fonctions qui ne le traitent pas.",
    "Les fonctions pures (basculer, visible, libelle) restent courtes et se lisent seules.",
  ], "Chapitre suivant", "3.1 · ReScript   ·   Cas pratique, partie 1");
  d.notes(6, "clic : le bandeau du chapitre suivant");
}

// ====================================================================== 6.1
function v61(d) {
  const CHAP = "Cas pratique · La Todo List";
  d.titleSlide({ chap: CHAP, no: "6.1", title: "Corrigé : parties 1 et 2", who: `${WHO} · ESGI Paris`, titleSize: 58 });
  d.notes(0, "carton fixe, sans voix");

  d.slide(); d.head("Le cas pratique", "Les règles à respecter", [1, 3]);
  ["Un clic bascule entre Active et Faite ; une tâche archivée ne bascule pas.",
   "Seule une tâche faite s'archive ; restaurer la remet en Active.",
   "« Toutes » n'affiche pas les archivées ; « Archivées » n'affiche qu'elles.",
   "Résumé : « Aucune tâche restante », « 1 tâche restante », « 3 tâches restantes ».",
   "Titre vide ou déjà présent refusé ; titre enregistré sans espaces autour."]
    .forEach((t, i) => {
      d.at(i + 1);
      const y = 172 + i * 78;
      d.rect({ x: 72, y, w: 900, h: 66, r: 14, fill: C.blanc });
      d.num(i + 1, 90, y + 13, 40);
      d.text(t, { x: 148, y, w: 806, h: 66, size: 20, valign: "middle" });
    });
  d.at(0);
  d.chip("elm", 1000, 190, { label: "Partie 1 · Elm · 7 pts", w: 208, size: 17 });
  d.chip("res", 1000, 244, { label: "Partie 2 · ReScript · 6 pts", w: 208, size: 16 });
  d.foot(); d.notes(1, "clics : les cinq règles, dans l'ordre de la voix");

  [2, 3].forEach(id => ecran(d, id));

  d.slide(); d.head("Partie 1 · Elm", "Les erreurs fréquentes", [2, 3]);
  fixes(d, [
    [[R("Un "), d.ic("_ ->", 19), R(" dans archiver")], "Une branche par statut : le compilateur protège les évolutions"],
    ["« Toutes » affiche encore les archivées", [d.ic("tache.statut /= Archivee", 18)]],
    ["« 1 tâches restantes », ou toutes les tâches comptées", [R("Un "), d.ic("case", 19), R(" sur le nombre de tâches actives")]],
    ["Doublon comparé avant le nettoyage, ou titre enregistré avec ses espaces", "Nettoyer d'abord, enregistrer le titre nettoyé"],
  ], 176, 96);
  d.foot(); d.notes(4, "clics : une erreur et sa correction à la fois");

  [5, 6].forEach(id => ecran(d, id));

  d.slide(); d.head("Partie 2 · ReScript", "Les erreurs fréquentes", [3, 3]);
  fixes(d, [
    [[d.ic("Array.push", 19), R(" dans le reducer : React ne voit pas le changement")], "Toujours renvoyer un nouveau tableau"],
    [[R("Un binding mal typé ("), d.ic("float", 19), R(" au lieu de "), d.ic("int", 19), R(", un argument oublié)")], "Le compilateur le croit : l'erreur n'apparaît qu'à l'exécution"],
    [[d.ic("| _ =>", 19), R(" dans un switch sur le statut")], [R("Une branche par cas, et l'avertissement 8 en erreur ("), d.ic("\"+8\"", 18), R(")")]],
  ], 186, 110);
  d.foot(); d.notes(7, "clics : une erreur et sa correction à la fois");

  d.takeaways("6.1 · À retenir", "Des règles, des fonctions pures", [
    "Les règles métier s'écrivent en fonctions pures, sans branche par défaut.",
    "Elm refuse le cas oublié ; ReScript l'avertit, et un réglage le rend bloquant.",
    "Un binding vers du JavaScript est une promesse de type que le compilateur ne vérifie pas.",
  ], "Vidéo suivante", "6.2 · Corrigé : partie 3 (TypeScript)");
  d.notes(8, "clic : le bandeau de la vidéo suivante");
}

const d = new Deck({ title: `${VIDEO} · ${data.title}`, author: WHO, footer: `${VIDEO} · ${data.title}`, data });
({ "2.1": v21, "2.2": v22, "6.1": v61 })[VIDEO](d);
d.write(OUT).then(() => console.log("écrit", OUT));
