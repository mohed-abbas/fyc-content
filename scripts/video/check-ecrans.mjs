// Checks the live-coding screens of a video: every edit finds its place, and each screen ends exactly
// on the files of the next step. Usage: node check-ecrans.mjs 3.2
import fs from "node:fs";
import { schedule, stateAt } from "./src/ecrans/replay.mjs";

const video = process.argv[2];
const { screens } = await import(`./src/ecrans/${video}.mjs`);
const F = JSON.parse(fs.readFileSync(`src/data/${video}-fichiers.json`, "utf8"));
let ok = true;
for (const [id, sc] of Object.entries(screens(F))) {
  const times = sc.beats.map((_, b) => b * 12);
  const ev = schedule(sc, times, sc.beats.length * 12);
  const st = stateAt(sc, ev, 1e9);
  for (const [f, want] of Object.entries(sc.end)) {
    const same = st.files[f] === want;
    ok &&= same;
    console.log(`écran ${id} · ${f} : ${same ? "identique à l'étape" : "DIFFÉRENT"}`);
    if (!same) {
      const a = st.files[f].split("\n"), b = want.split("\n");
      const i = a.findIndex((l, k) => l !== b[k]);
      console.log(`  ligne ${i + 1}\n  obtenu : ${JSON.stringify(a[i])}\n  attendu : ${JSON.stringify(b[i])}`);
    }
  }
  const dirty = Object.keys(st.dirty);
  if (dirty.length) console.log(`  non enregistrés à la fin : ${dirty.join(", ")}`);
}
process.exit(ok ? 0 : 1);
