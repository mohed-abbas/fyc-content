// Files and real compiler output of Iles's live-coding videos (2.2 and 6.1).
//   src/data/<video>-fichiers.json   the source files the screens start from and must end on
//   src/data/<video>-sorties.json    what each {run} of src/ecrans/<video>.mjs prints: the screen is replayed, its
//                                    files are written to a copy of the project, and the command is run for real
// It also checks that every screen ends on the expected files and that no beat is too full for its time
// (with the current timeline). The final files of each screen are left in <work>/fin/<video>-<screen>/.
// Usage: node sorties.mjs <2.2|6.1> <work folder: the projects are copied and installed there>
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { schedule, stateAt } from "./src/ecrans/replay.mjs";

const [video, work] = process.argv.slice(2);
if (!video || !work) throw new Error("usage : node sorties.mjs <2.2|6.1> <dossier de travail>");
const ROOT = path.resolve(import.meta.dirname, "../..");
const PROJECTS = { elm22: "membres/B-iles/code/2.2-todo-elm", elm61d: "cas-pratique/depart/partie1-elm", elm61c: "cas-pratique/corrige/partie1-elm",
  res61d: "cas-pratique/depart/partie2-rescript", res61c: "cas-pratique/corrige/partie2-rescript" };
const read = (p, f) => fs.readFileSync(path.join(ROOT, PROJECTS[p], f), "utf8");

// ---------- files ----------
const res = p => ({ "Taches.res": read(p, "src/Taches.res"), "App.res": read(p, "src/App.res"), "outils.js": read(p, "src/outils.js"), "rescript.json": read(p, "rescript.json") });
const F = video === "2.2"
  ? { steps: Object.fromEntries([0, 1, 2, 3, 4].map(n => [n, { "Main.elm": read("elm22", `etapes/Main-${n}.elm`) }])), secondeErreur: 0 }
  : { elmDepart: { "Main.elm": read("elm61d", "src/Main.elm") }, elmCorrige: { "Main.elm": read("elm61c", "src/Main.elm") }, resDepart: res("res61d"), resCorrige: res("res61c"), manquants: 0 };

// ---------- a command in a terminal: rows of segments [style, text] ----------
const SGR = { 1: "bold", 2: "dim", 4: "under", 31: "red", 32: "green", 33: "yel", 34: "blue", 35: "mag", 36: "cyan", 90: "dim", 91: "red", 92: "green", 93: "yel", 94: "blue", 95: "mag", 96: "cyan" };
const FORMAT = ["bold", "dim", "under"];
function rows(raw) {
  const out = [];
  let on = [];
  // vite clears the screen before its banner; npm's spinner (braille dots) is left out
  raw = raw.split("\x1b[1;1H").pop().replace(/[\u2800-\u28ff]/g, "");
  for (const line of raw.replace(/\r+\n/g, "\n").split("\n")) {
    const segs = [];
    const s = line.split("\r").pop().replace(/\x1b\[\d*[A-HJKSTfhl]|\x1b\[\?\d+[hl]|\x1b\][^\x07]*\x07/g, "");
    for (const part of s.split(/(\x1b\[[\d;]*m)/)) {
      const m = /^\x1b\[([\d;]*)m$/.exec(part);
      if (m) {
        for (const c of (m[1] || "0").split(";").map(Number)) {
          if (c === 0) on = [];
          else if (c === 39) on = on.filter(x => FORMAT.includes(x));
          else if (c === 22) on = on.filter(x => x !== "bold" && x !== "dim");
          else if (SGR[c]) on = [...on, SGR[c]];
        }
      } else if (part) segs.push([on.find(x => !FORMAT.includes(x)) || on[on.length - 1] || "text", part]);
    }
    out.push(segs);
  }
  const empty = r => !r.map(x => x[1]).join("").trim();
  while (out.length && empty(out[0])) out.shift();
  while (out.length && empty(out[out.length - 1])) out.pop();
  return out;
}
function run(dir, cmd) {
  const line = /vite/.test(cmd) ? `timeout 6 sh -c '${cmd}'` : cmd; // vite keeps running: stop it after its banner
  const r = spawnSync("script", ["-qfc", `stty cols 120 rows 60; ${line}`, "/dev/null"], { cwd: dir, encoding: "utf8", env: { ...process.env, TERM: "xterm-256color" }, input: "" });
  return rows(r.stdout.replaceAll(dir + "/", ""));
}
const place = f => (/\.(elm|res)$/.test(f) || f === "outils.js" ? `src/${f}` : f);
const text = rs => rs.map(r => r.map(x => x[1]).join("")).join("\n");

// ---------- replay ----------
fs.mkdirSync(work, { recursive: true });
fs.writeFileSync(`src/data/${video}-fichiers.json`, JSON.stringify(F, null, 1));
const { screens } = await import(`./src/ecrans/${video}.mjs`);
const timeline = JSON.parse(fs.readFileSync(`src/data/${video}-timeline.json`, "utf8"));
const out = {};
let ok = true;
const bad = s => { ok = false; console.log("  ✗ " + s); };
for (const [id, sc] of Object.entries(screens(F))) {
  const tm = timeline.slides.find(s => s.id === +id);
  const ev = schedule(sc, [0, ...tm.clicks], tm.duration);
  console.log(`écran ${id} · ${tm.duration.toFixed(0)} s, ${sc.beats.length} temps (timeline : ${tm.clicks.length + 1})`);
  if (sc.beats.length !== tm.clicks.length + 1) bad("nombre de gestes différent du script");
  let k = 0;
  sc.beats.forEach((b, i) => {
    const last = ev[(k += b.length) - 1], end = tm.clicks[i] ?? tm.duration;
    if (last && last.t1 > end + 0.05) bad(`geste ${i} : déborde de ${(last.t1 - end).toFixed(1)} s`);
  });
  const dir = path.resolve(work, sc.project);
  const from = path.join(ROOT, PROJECTS[sc.project]);
  fs.cpSync(from, dir, { recursive: true, filter: f => !/(^|\/)(node_modules|elm-stuff|lib)(\/|$)|\.mjs$/.test(path.relative(from, f)) });
  if (!fs.existsSync(path.join(dir, "node_modules"))) spawnSync("npm", ["install", "--silent"], { cwd: dir });
  const write = files => { for (const [f, s] of Object.entries(files)) if (!f.startsWith("corrige/")) fs.writeFileSync(path.join(dir, place(f)), s); };
  if (/^elm/.test(sc.project)) { write(sc.files); run(dir, "npx elm make src/Main.elm --output=elm.js"); } // downloads the packages once
  if (/^res/.test(sc.project)) spawnSync("npx", ["rescript", "clean"], { cwd: dir });
  for (const e of ev.filter(x => x.a.run)) {
    const st = stateAt(sc, ev, e.t0);
    if (Object.keys(st.dirty).length) bad(`${e.key} : ${Object.keys(st.dirty)} non enregistré avant la compilation`);
    write(st.files);
    out[e.key] = run(dir, e.a.run);
    console.log(`── ${e.key} · ${e.a.run}\n${text(out[e.key]).replace(/^/gm, "   │ ")}`);
  }
  const fin = stateAt(sc, ev, 1e9);
  for (const [f, want] of Object.entries(sc.end || {})) {
    if (fin.files[f] === want) { console.log(`  ${f} : identique à l'arrivée`); continue; }
    const a = fin.files[f].split("\n"), b = want.split("\n"), i = a.findIndex((l, n) => l !== b[n]);
    bad(`${f} différent de l'arrivée, ligne ${i + 1}\n    obtenu : ${JSON.stringify(a[i])}\n    attendu : ${JSON.stringify(b[i])}`);
  }
  if (Object.keys(fin.dirty).length) bad(`non enregistré à la fin : ${Object.keys(fin.dirty)}`);
  const end = path.join(work, "fin", `${video}-${id}`);
  fs.mkdirSync(end, { recursive: true });
  for (const [f, s] of Object.entries(fin.files)) if (!f.startsWith("corrige/")) fs.writeFileSync(path.join(end, f), s);
}
// the row where the second error of 2.2's last screen starts: the screen scrolls to it (row 0 is the command)
if (video === "2.2") F.secondeErreur = 1 + text(out["5-1"]).split("\n").findLastIndex(l => l.startsWith("-- "));
// 6.1, screen 2: the whole `case` is quoted, the missing messages come far below; keep them in view
else F.manquants = text(out["2-1"]).split("\n").findIndex(l => l.startsWith("Missing possibilities")) - 12;
fs.writeFileSync(`src/data/${video}-fichiers.json`, JSON.stringify(F, null, 1));
fs.writeFileSync(`src/data/${video}-sorties.json`, JSON.stringify(out));
console.log(ok ? "\nTout est cohérent." : "\nÀ corriger (✗).");
process.exit(ok ? 0 : 1);
