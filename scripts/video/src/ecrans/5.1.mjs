// The two screen inserts of video 5.1 (scripts/5.1-comparaison-six-criteres.md, [écran A] and [écran B]),
// drawn by src/Insert.jsx. Files are those of scripts/5.1-demos; compiler output is the real one, captured on
// 20 December 2026 with Elm 0.19.3, ReScript 12.3.1 and TypeScript 7.1.2, as a terminal shows it.
// Each event fires `d` seconds after beat `beat` of its insert (a command starts before its beat, in the pause
// before the words that name its result, so the output is on screen when they are said): beat 0 is the start, beat k the k-th
// [geste : …] of the voice ([Run] for A; [elm make], [ReScript], [npx rescript], [TypeScript], [npx tsc],
// [strict: true], [npx tsc] for B).

// ---------- terminal lines: segments [style, text]; [] is an empty line ----------
const cy = s => ["cyan", s], ye = s => ["yel", s], re = s => ["red", s], dim = s => ["dim", s], tx = s => ["text", s];
const B = s => ["bold", s], U = s => ["under", s], gy = s => ["dimb", s];

const ELM_OUT = [
  [cy("-- MISSING PATTERNS --------------------------------------------- src/Statut.elm")], [],
  [tx("This `case` does not have branches for all possibilities:")], [],
  [tx("12|"), re(">"), tx("    case statut of")],
  [tx("13|"), re(">"), tx("        Active ->")],
  [tx("14|"), re(">"), tx('            "Active"')],
  [tx("15|"), re(">")],
  [tx("16|"), re(">"), tx("        Faite ->")],
  [tx("17|"), re(">"), tx('            "Faite"')], [],
  [tx("Missing possibilities include:")], [],
  [ye("    Archivee")], [],
  [tx("I would have to crash if I saw one of those. Add branches for them!")], [],
  [U("Hint"), tx(": If you want to write the code for each branch later, use `Debug.todo` as a")],
  [tx("placeholder. Read <https://elm-lang.org/0.19.3/missing-patterns> for more")],
  [tx("guidance on this workflow.")], [],
  [tx("Detected problems in 1 module.")],
];

const RES_OUT = [
  [tx("Cleaned 0/1")], [tx("Parsed 1 source files")], [tx("Compiled 1 modules")], [],
  [tx("  "), ["yelb", "Warning number 8"]],
  [tx("  "), cy("src/Statut.res"), tx(":"), dim("7:3-10:3")], [],
  [tx("   5 "), dim("│")],
  [tx("   6 "), dim("│"), tx(" let libelle = statut =>")],
  [tx("   "), ye("7"), tx(" "), dim("│"), tx("   "), ye("switch statut {")],
  [tx("   "), ye("8"), tx(" "), dim("│"), tx(" "), ye('  | Active => "Active"')],
  [tx("   "), ye("9"), tx(" "), dim("│"), tx(" "), ye('  | Faite => "Faite"')],
  [tx("  "), ye("10"), tx(" "), dim("│"), tx(" "), ye("  }")],
  [tx("  11 "), dim("│")], [],
  [tx("  You forgot to handle a possible case here, for example: ")],
  [tx("  | Archivee")],
];

const TS_OUT = [
  [["cyan2", "statut.ts"], tx(":"), ye("3"), tx(":"), ye("35"), tx(" - "), re("error"), gy(" TS2366: "),
    tx("Function lacks ending return statement and return type does not include 'undefined'.")], [],
  [["inv", "3"], tx(" function libelle(statut: Statut): string {")],
  [["inv", " "], tx(" "), re("                                  ~~~~~~")], [], [],
  [tx("Found 1 error in statut.ts"), gy(":3")],
];

// ---------- files ----------
const STATUT_ELM = `module Statut exposing (Statut(..), libelle)


type Statut
    = Active
    | Faite
    -- | Archivee


libelle : Statut -> String
libelle statut =
    case statut of
        Active ->
            "Active"

        Faite ->
            "Faite"
`;
const STATUT_RES = `type statut =
  | Active
  | Faite
  // | Archivee

let libelle = statut =>
  switch statut {
  | Active => "Active"
  | Faite => "Faite"
  }
`;
const STATUT_TS = `type Statut = "active" | "faite"; // | "archivee"

function libelle(statut: Statut): string {
  switch (statut) {
    case "active":
      return "Active";
    case "faite":
      return "Faite";
  }
}

console.log(libelle("faite"));
`;
const TSCONFIG = `{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "strict": false,
    "noEmit": true
  },
  "files": ["statut.ts"]
}
`;
const sub = (s, a, b) => { if (!s.includes(a)) throw new Error(`5.1: "${a}" not found`); return s.replace(a, b); };

const CRASH = `type Tache = { titre: string; faite: boolean };

const taches: Tache[] = [];
const premiere = taches[0]; // type : Tache
console.log(premiere.titre.toUpperCase()); // compile… puis plante
`;

export const INSERTS = {
  A: {
    kind: "playground", title: "Ça compile, et ça plante", lang: "ts", label: "Playground TypeScript",
    code: CRASH,
    hover: { line: 3, col: 6, len: 8, text: "const premiere: Tache", from: [0, 2.2], to: [1, -0.9] },
    run: [1, 0],
    logs: [`[ERR]: "Executed JavaScript Failed:"`, `[ERR]: Cannot read properties of undefined (reading 'titre')`],
  },
  B: {
    kind: "takes", title: "Le statut « Archivée » oublié",
    events: [
      { beat: 0, d: 0, type: "take", lang: "elm", label: "Elm", dir: "B-archivee/elm", files: { "src/Statut.elm": STATUT_ELM }, active: "src/Statut.elm" },
      { beat: 0, d: 2.6, type: "edit", file: "src/Statut.elm", text: sub(STATUT_ELM, "    -- | Archivee", "    | Archivee"), line: 6 },
      { beat: 1, d: -1.55, type: "run", cmd: "npx elm make src/Statut.elm --output=/dev/null", out: ELM_OUT, wait: 1.0, busy: "Compiling ..." },
      { beat: 2, d: 0, type: "take", lang: "res", label: "ReScript", dir: "B-archivee/rescript", files: { "src/Statut.res": STATUT_RES }, active: "src/Statut.res" },
      { beat: 2, d: 0.5, type: "edit", file: "src/Statut.res", text: sub(STATUT_RES, "  // | Archivee", "  | Archivee"), line: 3 },
      { beat: 3, d: -1.15, type: "run", cmd: "npx rescript", out: RES_OUT, wait: 0.6 },
      { beat: 4, d: 0, type: "take", lang: "ts", label: "TypeScript", dir: "B-archivee/typescript", files: { "statut.ts": STATUT_TS, "tsconfig.json": TSCONFIG }, active: "statut.ts" },
      { beat: 4, d: 1.0, type: "edit", file: "statut.ts", text: sub(STATUT_TS, `"faite"; // | "archivee"`, `"faite" | "archivee";`), line: 0 },
      { beat: 5, d: -1.65, type: "run", cmd: "npx tsc", out: [], wait: 1.1 },
      { beat: 6, d: 0, type: "show", file: "tsconfig.json" },
      { beat: 6, d: 0.7, type: "edit", file: "tsconfig.json", text: sub(TSCONFIG, `"strict": false`, `"strict": true`), line: 4 },
      { beat: 7, d: -1.65, type: "run", cmd: "npx tsc", out: TS_OUT, wait: 1.1 },
      { beat: 7, d: 2.4, type: "show", file: "statut.ts", squiggle: { line: 2, col: 34, len: 6 } },
    ],
  },
};
