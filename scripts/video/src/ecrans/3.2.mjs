// The four live-coding screens of video 3.2, gesture by gesture, as the script describes them
// (membres/C-mohed/scripts/3.2-todo-rescript.md). Each screen starts from etapes/N-1 and must end
// exactly on etapes/N: node check-ecrans.mjs verifies it. Compiler output is the real one
// (ReScript 12.3.1, rescript watch), with the code excerpts left out so it fits the panel.
// F: src/data/3.2-fichiers.json (ecrans.py), passed in so that both Remotion and node can load it.

// ---------- the app's data at each moment ----------
const T = (id, titre, statut) => ({ id, titre, statut });
const DEPART = [T(1, "Faire les courses", "Active"), T(2, "Réviser ReScript", "Faite")];
const AVEC_ARCHIVEE = [...DEPART, T(3, "Ranger le bureau", "Archivee")];
const APP0 = { taches: DEPART, suppr: false, filtres: false, pastilles: false, filtre: "Toutes", blank: false };

// ---------- terminal output (rescript watch) ----------
const inc = (parsed, compiled) => [["dim", `Parsed ${parsed} source files`], ["dim", `Compiled ${compiled} modules`]];
const FIN = ["ok", "Finished incremental compilation"];
const FAIL = ["err", "Incremental build failed. Failed to Compile. See Errors Above"];
const warn8 = (where, cases, asError) => [
  ["warn", asError ? "Warning number 8 (configured as error)" : "Warning number 8"],
  ["path", where],
  ["text", "You forgot to handle a possible case here, for example:"],
  ["code", cases],
];
export const TERMINAL = {
  start: [["dim", "Parsed 2 source files"], ["dim", "Compiled 3 modules"], ["ok", "Finished initial compilation"]],
  clean: [...inc(1, 2), FIN],
  warnAction: [...inc(1, 2), ["gap"], ...warn8("src/App.res:16:3-21:3", "| Basculer(_) | Supprimer(_)"), ["gap"], FIN],
  typo: [...inc(1, 1), ["gap"], ["err", "We've found a bug for you!"], ["path", "src/Taches.res:29:31-34"],
    ["code", "29 ┆ | Faites => tache.statut == Fait"], ["text", "The constructor Fait does not belong to type statut"],
    ["hint", "Hint: Did you mean Faite?"], ["gap"], FAIL],
  archivee: [...inc(1, 3), ["gap"], ...warn8("src/Taches.res:12:3-15:3", "| Archivee"), ["gap"],
    ...warn8("src/Taches.res:18:3-21:3", "| Archivee"), ["gap"], FIN],
  archiveeErreur: [...inc(1, 1), ["gap"], ...warn8("src/Taches.res:12:3-15:3", "| Archivee", true), ["gap"],
    ...warn8("src/Taches.res:18:3-21:3", "| Archivee", true), ["gap"], FAIL],
};

// the browser console of screen 4 (Chrome, as it really shows the exception)
export const CONSOLE = [
  ["err", "Uncaught {RE_EXN_ID: 'Match_failure', _1: Array(3), Error: Error}"],
  ["err", "    at Module.libelle (Taches.res.mjs:18:16)"],
  ["warn", "An error occurred in the <App> component. Consider adding an error boundary to your tree to customize error handling behavior."],
];

const TITRE_SPAN = '          <span className="titre"> {React.string(tache.titre)} </span>\n';
const STATUT_SPAN = '          <span className="statut"> {React.string(libelle(tache.statut))} </span>\n';

export const screens = F => {
  const S = F.steps;
  const JSON0 = F.rescriptJson;
  const JSON8 = JSON0.replace('  "jsx": { "version": 4 }\n', '  "jsx": { "version": 4 },\n  "warnings": { "error": "+8" }\n');
  return {
  // ---------- écran 2 · le point de départ, puis basculer et supprimer ----------
  2: {
    title: "Le point de départ, puis basculer et supprimer",
    files: { "Taches.res": S[0]["Taches.res"], "App.res": S[0]["App.res"] },
    tabs: ["Taches.res", "App.res"], active: "Taches.res", terminal: "start", app: APP0,
    end: { "Taches.res": S[1]["Taches.res"], "App.res": S[1]["App.res"] },
    beats: [
      [{ show: "Taches.res", find: "type statut", at: 0.12 }, { show: "Taches.res", find: "type tache", lines: 5, at: 0.3 },
        { show: "Taches.res", find: "let libelle", lines: 5, at: 0.48 }, { term: true, at: 0.66 }],
      [{ open: "App.res" }, { show: "App.res", find: "type etat", lines: 4, at: 0.06 },
        { show: "App.res", find: "type action", at: 0.28 }, { show: "App.res", find: "let reducteur", lines: 8, at: 0.45 },
        { show: "App.res", find: "React.useReducer", at: 0.8 }],
      [{ edit: "App.res", old: "type action = Ajouter(string)", new: "type action =\n  | Ajouter(string)\n  | Basculer(int)\n  | Supprimer(int)" },
        { save: "App.res", out: "warnAction" }],
      [{ term: true }, { show: "App.res", find: "  switch action {", lines: 7, at: 0.3 }],
      [{ edit: "App.res", old: "      prochainId: etat.prochainId + 1,\n    }\n  }\n",
        new: "      prochainId: etat.prochainId + 1,\n    }\n  | Basculer(id) => {\n      ...etat,\n      taches: etat.taches->Array.map(tache =>\n        tache.id == id ? {...tache, statut: basculer(tache.statut)} : tache\n      ),\n    }\n  | Supprimer(id) => {...etat, taches: etat.taches->Array.filter(tache => tache.id != id)}\n  }\n" }],
      [{ open: "Taches.res" },
        { edit: "Taches.res", old: '  | Faite => "Terminée"\n  }\n', new: '  | Faite => "Terminée"\n  }\n\nlet basculer = statut =>\n  switch statut {\n  | Active => Faite\n  | Faite => Active\n  }\n' },
        { save: "Taches.res", out: "clean" }, { save: "App.res", out: "clean" }],
      [{ open: "App.res" },
        { edit: "App.res", old: TITRE_SPAN, new: '          <span className="titre" onClick={_ => envoyer(Basculer(tache.id))}>\n            {React.string(tache.titre)}\n          </span>\n' },
        { edit: "App.res", old: STATUT_SPAN, paste: true,
          new: STATUT_SPAN + '          <button className="supprimer" onClick={_ => envoyer(Supprimer(tache.id))}>\n            {React.string("×")}\n          </button>\n' },
        { save: "App.res", out: "clean" }, { reload: { suppr: true } },
        { click: { titre: 1 }, then: { taches: [T(1, "Faire les courses", "Faite"), DEPART[1]] } },
        { click: { titre: 1 }, then: { taches: DEPART } },
        { click: { suppr: 1 }, then: { taches: [DEPART[1]] } }],
    ],
  },

  // ---------- écran 3 · filtrer la liste ----------
  3: {
    title: "Filtrer la liste",
    files: { "Taches.res": S[1]["Taches.res"], "App.res": S[1]["App.res"] },
    tabs: ["Taches.res", "App.res"], active: "Taches.res", terminal: "clean", app: { ...APP0, suppr: true },
    end: { "Taches.res": S[2]["Taches.res"], "App.res": S[2]["App.res"] },
    beats: [
      [{ edit: "Taches.res", old: "  | Faite => Active\n  }\n", new: "  | Faite => Active\n  }\n\ntype filtre = Toutes | Actives | Faites\n", at: 0.25 }],
      [{ edit: "Taches.res", old: "type filtre = Toutes | Actives | Faites\n",
        new: "type filtre = Toutes | Actives | Faites\n\nlet visible = (filtre, tache) =>\n  switch filtre {\n  | Toutes => true\n  | Actives => tache.statut == Active\n  | Faites => tache.statut == Fait\n  }\n" }],
      [{ save: "Taches.res", out: "typo" }, { term: true, at: 0.1 }, { show: "Taches.res", find: "== Fait\n", at: 0.5 }],
      [{ edit: "Taches.res", old: "== Fait\n", new: "== Faite\n" }, { save: "Taches.res", out: "clean" }],
      [{ open: "App.res" },
        { edit: "App.res", old: "  prochainId: 3,\n}\n", paste: true,
          new: '  prochainId: 3,\n}\n\nlet filtres = [(Toutes, "Toutes"), (Actives, "Actives"), (Faites, "Faites")]\n' },
        { edit: "App.res", old: '  let (saisie, setSaisie) = React.useState(() => "")\n', at: 0.45,
          new: '  let (saisie, setSaisie) = React.useState(() => "")\n  let (filtre, setFiltre) = React.useState(() => Toutes)\n' }],
      [{ edit: "App.res", old: '      <button> {React.string("Ajouter")} </button>\n    </form>\n', paste: true,
        new: '      <button> {React.string("Ajouter")} </button>\n    </form>\n    <div className="filtres">\n      {filtres\n      ->Array.map(((f, etiquette)) =>\n        <button\n          key=etiquette className={f == filtre ? "choisi" : ""} onClick={_ => setFiltre(_ => f)}\n        >\n          {React.string(etiquette)}\n        </button>\n      )\n      ->React.array}\n    </div>\n' },
        { edit: "App.res", old: "      {etat.taches\n", new: "      {etat.taches\n      ->Array.filter(tache => visible(filtre, tache))\n" },
        { save: "App.res", out: "clean" }, { reload: { filtres: true } },
        { click: { filtre: "Actives" }, then: { filtre: "Actives" } },
        { click: { filtre: "Faites" }, then: { filtre: "Faites" } },
        { click: { filtre: "Toutes" }, then: { filtre: "Toutes" } }],
    ],
  },

  // ---------- écran 4 · archivée : avertissement, puis erreur ----------
  4: {
    title: "Archivée : avertissement, puis erreur",
    files: { "Taches.res": S[2]["Taches.res"], "App.res": S[2]["App.res"], "rescript.json": JSON0 },
    tabs: ["Taches.res", "App.res"], active: "Taches.res", terminal: "clean", app: { ...APP0, suppr: true, filtres: true },
    end: { "Taches.res": S[3]["Taches.res"], "App.res": S[3]["App.res"], "rescript.json": JSON8 },
    beats: [
      [{ show: "Taches.res", find: "type statut", at: 0.2 },
        { edit: "Taches.res", old: "type statut = Active | Faite\n", new: "type statut = Active | Faite | Archivee\n", at: 0.55 }],
      [{ save: "Taches.res", out: "archivee" }, { term: true, at: 0.05 },
        { show: "Taches.res", find: "let libelle", lines: 5, at: 0.2 }, { show: "Taches.res", find: "let basculer", lines: 5, at: 0.4 }],
      [{ open: "App.res" },
        { edit: "App.res", old: '    {id: 2, titre: "Réviser ReScript", statut: Faite},\n',
          new: '    {id: 2, titre: "Réviser ReScript", statut: Faite},\n    {id: 3, titre: "Ranger le bureau", statut: Archivee},\n' },
        { edit: "App.res", old: "  prochainId: 3,\n", new: "  prochainId: 4,\n" }, { save: "App.res", out: "archivee" }],
      [{ reload: { blank: true } }, { console: true, at: 0.3 }],
      [{ open: "rescript.json", at: 0.15 },
        { edit: "rescript.json", old: '  "jsx": { "version": 4 }\n', new: '  "jsx": { "version": 4 },\n  "warnings": { "error": "+8" }\n' },
        { save: "rescript.json", out: "archiveeErreur" }, { term: true }],
      [{ open: "Taches.res" },
        { edit: "Taches.res", old: '  | Faite => "Terminée"\n', new: '  | Faite => "Terminée"\n  | Archivee => "Archivée"\n' },
        { edit: "Taches.res", old: "  | Faite => Active\n", new: "  | Faite => Active\n  | Archivee => Archivee\n" },
        { save: "Taches.res", out: "clean" }],
      [{ reload: { blank: false, taches: AVEC_ARCHIVEE } }],
    ],
  },

  // ---------- écran 5 · un composant JavaScript existant ----------
  5: {
    title: "Un composant JavaScript existant",
    files: { "Taches.res": S[3]["Taches.res"], "App.res": S[3]["App.res"], "rescript.json": JSON8,
      "Pastille.jsx": S[4]["Pastille.jsx"], "App.res.mjs": F.generated["App.res.mjs"] },
    tabs: ["Taches.res", "App.res", "Pastille.jsx"], active: "Pastille.jsx", terminal: "clean",
    app: { ...APP0, taches: AVEC_ARCHIVEE, suppr: true, filtres: true },
    end: { "Taches.res": S[4]["Taches.res"], "App.res": S[4]["App.res"], "Pastille.jsx": S[4]["Pastille.jsx"] },
    beats: [
      [{ show: "Pastille.jsx", find: "export default function", at: 0.3 }, { show: "Pastille.jsx", find: '<span className="statut"', lines: 3, at: 0.6 }],
      [{ open: "App.res" },
        { edit: "App.res", old: "open Taches\n",
          new: 'open Taches\n\n// Un composant React déjà écrit en JavaScript, utilisé sans le réécrire.\nmodule Pastille = {\n  @module("./Pastille.jsx") @react.component\n  external make: (~texte: string, ~couleur: string) => React.element = "default"\n}\n' }],
      [{ edit: "App.res", old: '= "default"\n}\n',
        new: '= "default"\n}\n\nlet couleur = statut =>\n  switch statut {\n  | Active => "#DCE3FB"\n  | Faite => "#D8EEDF"\n  | Archivee => "#E9E2D6"\n  }\n' }],
      [{ edit: "App.res", old: STATUT_SPAN, new: "          <Pastille texte={libelle(tache.statut)} couleur={couleur(tache.statut)} />\n" },
        { save: "App.res", out: "clean" }, { reload: { pastilles: true } }],
      [{ open: "App.res.mjs" }, { show: "App.res.mjs", find: "import PastilleJsx", at: 0.05 },
        { show: "App.res.mjs", find: "let make = PastilleJsx", lines: 5, at: 0.45 }],
    ],
  },
};
};
