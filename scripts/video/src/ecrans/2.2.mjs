// The four live-coding screens of video 2.2, gesture by gesture, as the script describes them
// (membres/B-iles/scripts/2.2-todo-elm.md). Each screen starts from etapes/Main-(N-2).elm and must end
// exactly on the next one. The terminal's output is not written here: sorties.mjs replays each screen,
// runs the real compiler on the file as it is at each {run} and keeps what it prints (src/data/2.2-sorties.json).
// F: src/data/2.2-fichiers.json, passed in so that both Remotion and node can load it.
const T = (id, titre, statut) => ({ id, titre, statut });
export const DEPART = [T(1, "Faire les courses", "Active"), T(2, "Réviser Elm", "Faite")];
const NOUVELLE = "Préparer la vidéo";
const APP0 = { exact: true, taches: DEPART, suppr: false, filtres: false, filtre: "Toutes", blank: false, saisie: "" };
const ELM = "npx elm make src/Main.elm --output=elm.js";
const M = "Main.elm";
export const base = { tabs: [M], active: M, prompt: true, dir: "todo-elm", url: "todo-elm/index.html", edW: 1256, font: 18, gutter: 56 };

const FILTRE_ACTIF = "        ChangerFiltre filtre ->\n            { model | filtre = filtre }\n";
const SUPPRIMER = "        Supprimer id ->\n            { model | taches = List.filter (\\tache -> tache.id /= id) model.taches }\n";

export const screens = F => {
  const S = F.steps;
  return {
  // ---------- écran 2 · le point de départ, puis ajouter ----------
  2: {
    ...base, id: 2, title: "Le point de départ, puis Ajouter", project: "elm22",
    files: { [M]: S[0][M] }, terminal: null, app: APP0, end: { [M]: S[1][M] },
    beats: [
      [{ show: M, find: "type alias Model", lines: 5, at: 0.2 }, { show: M, find: "init : Model", lines: 10, at: 0.62 }],
      [{ show: M, find: "type Msg", lines: 2 }, { show: M, find: "view : Model", lines: 10, at: 0.35 }, { type: "Préparer", at: 0.72 }],
      [{ edit: M, old: "    = SaisieModifiee String\n", new: "    = SaisieModifiee String\n    | Ajouter\n", at: 0.4 }, { save: M }, { run: ELM, tall: true, at: 0.75 }],
      [{ term: true }],
      [{ edit: M, old: "            { model | saisie = texte }\n",
        new: "            { model | saisie = texte }\n\n        Ajouter ->\n            if String.isEmpty (String.trim model.saisie) then\n                model\n\n            else\n                { model\n                    | taches = model.taches ++ [ Tache model.prochainId model.saisie Active ]\n                    , saisie = \"\"\n                    , prochainId = model.prochainId + 1\n                }\n" }],
      [{ edit: M, old: "        , Html.form []\n", new: "        , Html.form [ onSubmit Ajouter ]\n", at: 0.2 }, { save: M }, { run: ELM, at: 0.6 }, { reload: { saisie: "" } }],
      [{ type: NOUVELLE }, { enter: true, then: { saisie: "", taches: [...DEPART, T(3, NOUVELLE, "Active")] } }],
    ],
  },

  // ---------- écran 3 · basculer et supprimer ----------
  3: {
    ...base, id: 3, title: "Basculer et supprimer", project: "elm22",
    files: { [M]: S[1][M] }, terminal: "2-2", cmd: ELM, app: APP0, end: { [M]: S[2][M] },
    beats: [
      [{ show: M, find: "type Msg", lines: 3, at: 0.6 }],
      [{ edit: M, old: "    | Ajouter\n", new: "    | Ajouter\n    | Basculer Int\n    | Supprimer Int\n" }],
      [{ edit: M, old: "                    , prochainId = model.prochainId + 1\n                }\n",
        new: "                    , prochainId = model.prochainId + 1\n                }\n\n        Basculer id ->\n            { model | taches = List.map (basculerSi id) model.taches }\n" },
        { edit: M, at: 0.5, old: "            { model | taches = List.map (basculerSi id) model.taches }\n", new: "            { model | taches = List.map (basculerSi id) model.taches }\n\n" + SUPPRIMER }],
      [{ edit: M, old: SUPPRIMER, new: SUPPRIMER + "\n\nbasculerSi : Int -> Tache -> Tache\nbasculerSi id tache =\n    if tache.id == id then\n        { tache | statut = basculer tache.statut }\n\n    else\n        tache\n" },
        { edit: M, old: "    else\n        tache\n", new: "    else\n        tache\n\n\nbasculer : Statut -> Statut\nbasculer statut =\n    case statut of\n        Active ->\n            Faite\n\n        Faite ->\n            Active\n" }],
      [{ edit: M, old: '        [ span [ class "titre" ] [ text tache.titre ]\n', new: '        [ span [ class "titre", onClick (Basculer tache.id) ] [ text tache.titre ]\n' },
        { edit: M, paste: true, old: '        , span [ class "statut" ] [ text (libelle tache.statut) ]\n',
          new: '        , span [ class "statut" ] [ text (libelle tache.statut) ]\n        , button [ class "supprimer", onClick (Supprimer tache.id) ] [ text "×" ]\n' },
        { save: M }, { run: ELM, at: 0.65 }, { reload: { suppr: true } }],
      [{ click: { titre: 1 }, then: { taches: [T(1, "Faire les courses", "Faite"), DEPART[1]] } },
        { click: { titre: 1 }, then: { taches: DEPART }, at: 0.36 },
        { click: { suppr: 1 }, then: { taches: [DEPART[1]] }, at: 0.62 }],
    ],
  },

  // ---------- écran 4 · filtrer la liste ----------
  4: {
    ...base, id: 4, title: "Filtrer la liste", project: "elm22",
    files: { [M]: S[2][M] }, terminal: "3-1", cmd: ELM, app: { ...APP0, suppr: true }, end: { [M]: S[3][M] },
    beats: [
      [{ edit: M, at: 0.3, old: "    , statut : Statut\n    }\n", new: "    , statut : Statut\n    }\n\n\ntype Filtre\n    = Toutes\n    | Actives\n    | Faites\n" }],
      [{ edit: M, old: "    , prochainId : Int\n", new: "    , prochainId : Int\n    , filtre : Filtre\n" }, { save: M }, { run: ELM, tall: true }],
      [{ term: true }],
      [{ edit: M, old: "    , prochainId = 3\n", new: "    , prochainId = 3\n    , filtre = Toutes\n" },
        { edit: M, old: "    | Supprimer Int\n", new: "    | Supprimer Int\n    | ChangerFiltre Filtre\n", at: 0.33 },
        { edit: M, old: SUPPRIMER, new: SUPPRIMER + "\n" + FILTRE_ACTIF, at: 0.6 }],
      [{ edit: M, old: "            Active\n\n\n\n-- VIEW\n",
        new: "            Active\n\n\nvisible : Filtre -> Tache -> Bool\nvisible filtre tache =\n    case filtre of\n        Toutes ->\n            True\n\n        Actives ->\n            tache.statut == Active\n\n        Faites ->\n            tache.statut == Faite\n\n\n\n-- VIEW\n" }],
      [{ edit: M, paste: true, old: "        ]\n\n\nvueTache : Tache -> Html Msg\n",
        new: "        ]\n\n\nboutonFiltre : Filtre -> Filtre -> String -> Html Msg\nboutonFiltre actuel filtre etiquette =\n    button [ classList [ ( \"choisi\", actuel == filtre ) ], onClick (ChangerFiltre filtre) ] [ text etiquette ]\n\n\nvueTache : Tache -> Html Msg\n" },
        { edit: M, paste: true, at: 0.12, old: "        , ul [] (List.map vueTache model.taches)\n",
          new: "        , div [ class \"filtres\" ]\n            [ boutonFiltre model.filtre Toutes \"Toutes\"\n            , boutonFiltre model.filtre Actives \"Actives\"\n            , boutonFiltre model.filtre Faites \"Faites\"\n            ]\n        , ul [] (List.map vueTache model.taches)\n" },
        { edit: M, at: 0.55, old: "        , ul [] (List.map vueTache model.taches)\n", new: "        , ul [] (List.map vueTache (List.filter (visible model.filtre) model.taches))\n" },
        { save: M }, { run: ELM, at: 0.8 }, { reload: { filtres: true } }],
      [{ click: { filtre: "Actives" }, then: { filtre: "Actives" } },
        { click: { filtre: "Faites" }, then: { filtre: "Faites" } },
        { click: { filtre: "Toutes" }, then: { filtre: "Toutes" } }],
    ],
  },

  // ---------- écran 5 · le statut Archivée ----------
  5: {
    ...base, id: 5, title: "Ajouter Archivée", project: "elm22",
    files: { [M]: S[3][M] }, terminal: "4-2", cmd: ELM, app: { ...APP0, suppr: true, filtres: true }, end: { [M]: S[4][M] },
    beats: [
      [{ show: M, find: "type Statut", lines: 3, at: 0.35 }, { edit: M, old: "    | Faite\n", new: "    | Faite\n    | Archivee\n", at: 0.8 }],
      [{ save: M }, { run: ELM, tall: true }],
      [{ term: true }, { term: true, row: F.secondeErreur, at: 0.38 }],
      [{ show: M, find: "visible : Filtre", lines: 11 }],
      [{ edit: M, old: "        Faite ->\n            Active\n", new: "        Faite ->\n            Active\n\n        Archivee ->\n            Archivee\n" }],
      [{ edit: M, old: '            "Terminée"\n', new: '            "Terminée"\n\n        Archivee ->\n            "Archivée"\n' },
        { save: M }, { run: ELM }, { reload: {} }],
    ],
  },
};
};
