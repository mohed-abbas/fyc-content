// The four live-coding screens of video 6.1 (membres/B-iles/scripts/6.1-corrige-parties-1-2.md): the solution of
// parts 1 (Elm) and 2 (ReScript) of the case study. Screen 2 starts from cas-pratique/depart/partie1-elm; the others
// read the solution as it is in cas-pratique/corrige. Compiler output: src/data/6.1-sorties.json, produced by
// sorties.mjs with the real compilers. F: src/data/6.1-fichiers.json.
import { base, DEPART } from "./2.2.mjs";

const T = (id, titre, statut) => ({ id, titre, statut });
const ELM = "npx elm make src/Main.elm --output=elm.js";
const M = "Main.elm";
const ARCHIVEE = [DEPART[0], T(2, "Réviser Elm", "Archivee")];
const RESTAUREE = [DEPART[0], T(2, "Réviser Elm", "Active")];
const APP = { exact: true, taches: DEPART, suppr: true, filtres: true, filtre: "Toutes", blank: false, saisie: "" };
const CORRIGE = { archivees: true, resume: true, actions: true, taches: DEPART, filtre: "Toutes", saisie: "", blank: false };
// the test of the five rules, the same in both languages
const scenario = ats => [
  { type: "faire les courses", at: ats[0] }, { enter: true },
  { click: { action: 2 }, then: { taches: ARCHIVEE }, at: ats[1] },
  { click: { filtre: "Archivées" }, then: { filtre: "Archivées" } },
  { click: { action: 2 }, then: { taches: RESTAUREE }, at: ats[2] },
  { click: { filtre: "Toutes" }, then: { filtre: "Toutes" } },
];

const block = (src, from, to) => { // the text of `src` from a line that starts with `from` to the one that starts with `to`
  const i = src.indexOf("\n" + from) + 1, j = src.indexOf("\n" + to, i) + 1;
  if (!i || !j) throw new Error(`6.1: « ${from} » … « ${to} » introuvable`);
  return src.slice(i, j);
};

export const screens = F => {
  const D = F.elmDepart[M], C = F.elmCorrige[M];
  const rj = F.resDepart["rescript.json"];
  const RJ_OLD = '  "jsx": {\n    "version": 4\n  }\n}', RJ_NEW = '  "jsx": {\n    "version": 4\n  },\n  "warnings": {\n    "error": "+8"\n  }\n}';
  const BRANCHE = '  | Faite => "Terminée"\n';
  const K = "corrige/Taches.res";
  return {
  // ---------- écran 2 · archiver et restaurer ----------
  2: {
    ...base, id: 2, title: "Archiver et restaurer", project: "elm61d", dir: "partie1-elm", url: "partie1-elm/index.html",
    files: { [M]: D }, terminal: null, app: APP,
    beats: [
      [{ show: M, find: "type Statut", lines: 4, at: 0.25 }],
      [{ edit: M, old: "        Archivee ->\n            Archivee\n",
        new: "        Archivee ->\n            Archivee\n\n\n" + block(C, "archiver : ", "restaurer : ").trimEnd() + "\n" }],
      [{ edit: M, paste: true, old: "visible : Filtre -> Tache -> Bool\n", new: block(C, "restaurer : ", "peutAjouter : ") + "visible : Filtre -> Tache -> Bool\n" }],
      [{ edit: M, old: "    | Supprimer Int\n", new: "    | Supprimer Int\n    | Archiver Int\n    | Restaurer Int\n" }, { save: M }, { run: ELM, tall: true, at: 0.6 }],
      [{ term: true, row: F.manquants, at: 0.05 }],
      [{ edit: M, paste: true, old: block(D, "basculerSi : ", "basculer : "), new: "\n" + block(C, "-- FONCTIONS PURES", "basculer : ") },
        { edit: M, at: 0.45, paste: true, old: "taches = List.map (basculerSi id) model.taches }", new: "taches = modifierStatut id basculer model.taches }" },
        { edit: M, at: 0.6, paste: true, old: "        ChangerFiltre filtre ->\n",
          new: "        Archiver id ->\n            { model | taches = modifierStatut id archiver model.taches }\n\n        Restaurer id ->\n            { model | taches = modifierStatut id restaurer model.taches }\n\n        ChangerFiltre filtre ->\n" }],
      [{ edit: M, paste: true, old: block(D, "vueTache : ", "libelle : "), new: block(C, "vueTache : ", "libelle : ") },
        { show: M, find: "actions : Tache", lines: 11, at: 0.2 }, { save: M }, { run: ELM, at: 0.62 }, { reload: { actions: true } }],
      [{ click: { action: 2 }, then: { taches: ARCHIVEE }, at: 0.25 }],
    ],
  },

  // ---------- écran 3 · le filtre, le résumé et les titres refusés ----------
  3: {
    ...base, id: 3, title: "Le filtre, le résumé et les titres refusés", project: "elm61c", dir: "corrige/partie1-elm", url: "corrige/partie1-elm/index.html",
    files: { [M]: C }, terminal: null, app: { ...APP, actions: true, taches: ARCHIVEE, url: "partie1-elm/index.html" }, end: { [M]: C },
    beats: [
      [{ show: M, find: "type Filtre", lines: 5, at: 0.25 }, { show: M, find: "visible : Filtre", lines: 14, at: 0.55 }],
      [{ show: M, find: "peutAjouter : ", lines: 7 }, { show: M, find: "        Ajouter ->", lines: 10, at: 0.68 }],
      [{ show: M, find: "resume : List", lines: 11 }, { show: M, find: "        n ->", lines: 2, at: 0.55 }],
      [{ run: ELM }, { reload: { ...CORRIGE, url: undefined } }, ...scenario([0.15, 0.4, 0.72])],
    ],
  },

  // ---------- écran 5 · Taches.res et l'avertissement 8 ----------
  5: {
    ...base, id: 5, title: "Taches.res et l'avertissement 8", project: "res61d", dir: "partie2-rescript", wide: true,
    files: { "Taches.res": F.resDepart["Taches.res"], "rescript.json": rj, [K]: F.resCorrige["Taches.res"] },
    tabs: ["Taches.res", "rescript.json"], active: "Taches.res", terminal: null, app: { ...APP, blank: true },
    end: { "rescript.json": rj.replace(RJ_OLD, RJ_NEW), "Taches.res": F.resDepart["Taches.res"].replace(BRANCHE, BRANCHE + '  | Archivee => "Archivée"\n') },
    beats: [
      [{ show: "Taches.res", find: "type statut", at: 0.15 }, { run: "npx rescript", tall: true, at: 0.7 }],
      [{ term: true }, { show: "Taches.res", find: "let libelle", lines: 5, at: 0.4 }],
      [{ edit: "Taches.res", old: BRANCHE, new: BRANCHE + '  | Archivee => "Archivée"\n' }, { save: "Taches.res" },
        { open: "rescript.json", at: 0.3 }, { edit: "rescript.json", old: RJ_OLD, new: RJ_NEW, at: 0.4 }, { save: "rescript.json" }],
      [{ edit: "Taches.res", old: BRANCHE + '  | Archivee => "Archivée"\n', new: BRANCHE }, { save: "Taches.res" }, { run: "npx rescript", tall: true },
        { term: true }, { edit: "Taches.res", old: BRANCHE, new: BRANCHE + '  | Archivee => "Archivée"\n', at: 0.8 }, { save: "Taches.res" }],
      [{ open: K }, { show: K, find: "type statut", lines: 9, at: 0.08 }, { show: K, find: "let archiver", lines: 13, at: 0.3 },
        { show: K, find: "let visible", lines: 7, at: 0.45 }, { show: K, find: "let peutAjouter", lines: 4, at: 0.55 }, { show: K, find: "let libelle", lines: 20, at: 0.75 }],
    ],
  },

  // ---------- écran 6 · App.res ----------
  6: {
    ...base, id: 6, title: "App.res : le composant et le binding", project: "res61c", dir: "corrige/partie2-rescript", url: "localhost:5173", wide: true,
    files: { "App.res": F.resCorrige["App.res"], "outils.js": F.resCorrige["outils.js"] },
    tabs: ["App.res", "outils.js"], active: "App.res", terminal: null, app: { ...APP, blank: true },
    end: { "App.res": F.resCorrige["App.res"] },
    beats: [
      [{ show: "App.res", find: "@module(", lines: 2, at: 0.08 }, { show: "outils.js", find: F.resCorrige["outils.js"].split("\n").find(l => l.includes("function")), lines: 3, at: 0.52 },
        { show: "App.res", find: "@module(", lines: 2, at: 0.78 }],
      [{ show: "App.res", find: "type action", lines: 6 }, { show: "App.res", find: "let reducteur", lines: 19, at: 0.2 }, { show: "App.res", find: "  | Ajouter(titre) =>", lines: 10, at: 0.42 },
        { show: "App.res", find: "  let (etat, envoyer)", at: 0.66 }, { show: "App.res", find: '    <p className="resume">', lines: 3, at: 0.8 }],
      [{ browser: true }, { run: "npx rescript && npx vite", stay: true }, { reload: CORRIGE }, ...scenario([])],
    ],
  },
};
};
