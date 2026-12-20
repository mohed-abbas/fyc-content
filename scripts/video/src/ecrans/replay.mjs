// Replays a live-coding screen: from a list of actions grouped by gesture ("beats") to the state of
// the editor, terminal and browser at any time. Pure functions, so Remotion can draw any frame alone.
//
// A screen: { files, tabs, active, terminal, app, beats: [[action, …], …] }. Beat 0 starts with the
// screen, beat k with the k-th [geste] of the script (its time comes from the voice, like a [clic]).
// Inside a beat the actions run one after the other; `at: 0.4` starts one no earlier than 40 % of the
// beat. When a beat is too short for its typing, the typing speeds up (never the voice).
//
// Actions:
//   {open: "App.res"}                         bring a file to the front (opens its tab)
//   {show: "App.res", find: "let reducteur", lines: 8}   scroll to a passage and highlight it
//   {edit: "App.res", old: "…", new: "…"}     type the change (common start and end kept); paste: true
//   {save: "App.res", out: "warn8"}           save; the compiler answers with terminal[out] (null: clean)
//   {term: true}                              draw the eye to the terminal
//   {reload: patch}                           the browser reloads, the app takes the patch
//   {click: target, then: patch}              the pointer clicks in the app, the app takes the patch
//   {console: true|false}                     open or close the browser console
//   {wait: 1.2}

export const TYPE_CPS = 17; // characters per second when typing
const D = { open: 0.5, show: 0.2, paste: 0.45, save: 0.6, term: 0.1, reload: 0.6, click: 1.1, console: 0.4 };

const lineOf = (text, i) => text.slice(0, i).split("\n").length - 1;

function editOp(text, a) {
  const i = text.indexOf(a.old);
  if (i < 0 || text.indexOf(a.old, i + 1) >= 0)
    throw new Error(`${a.edit}: « ${a.old.slice(0, 40)} » ${i < 0 ? "absent" : "pas unique"}`);
  let p = 0;
  while (p < a.old.length && p < a.new.length && a.old[p] === a.new[p]) p++;
  // new lines are typed as whole lines: an edit that would start inside an indentation starts at the line
  const ls = a.old.lastIndexOf("\n", p - 1) + 1;
  if (a.new.slice(p).includes("\n") && /^ *$/.test(a.old.slice(ls, p))) p = ls;
  let s = 0;
  while (s < a.old.length - p && s < a.new.length - p && a.old[a.old.length - 1 - s] === a.new[a.new.length - 1 - s]) s++;
  return { pos: i + p, del: a.old.length - p - s, ins: a.new.slice(p, a.new.length - s) };
}

// typing cost of each inserted character: the indentation after a newline comes for free (editor)
function typeCosts(ins) {
  const cost = [];
  let indent = false;
  for (const ch of ins) {
    if (ch === "\n") { indent = true; cost.push(1); continue; }
    if (indent && ch === " ") { cost.push(0); continue; }
    indent = false;
    cost.push(1);
  }
  return cost;
}

function nominal(a, op) {
  if (a.wait != null) return a.wait;
  if (a.edit) return a.paste ? D.paste : 0.25 + typeCosts(op.ins).reduce((x, y) => x + y, 0) / TYPE_CPS;
  for (const k of Object.keys(D)) if (a[k] !== undefined) return D[k];
  return 0;
}

// absolute schedule of every action: [{a, t0, t1, op}]
export function schedule(screen, beatTimes, duration) {
  const files = { ...screen.files };
  const events = [];
  screen.beats.forEach((beat, b) => {
    const T0 = beatTimes[b] ?? (b ? beatTimes[b - 1] + 4 : 0);
    const T1 = (b + 1 < screen.beats.length ? beatTimes[b + 1] : duration) ?? T0 + 8;
    const room = Math.max(0.5, T1 - T0 - 0.35);
    const ops = [];
    for (const a of beat) {
      const op = a.edit ? editOp(files[a.edit], a) : null;
      if (op) files[a.edit] = files[a.edit].slice(0, op.pos) + op.ins + files[a.edit].slice(op.pos + op.del);
      ops.push(op);
    }
    const place = speed => {
      let t = T0;
      return beat.map((a, k) => {
        const start = Math.max(t, a.at != null ? T0 + a.at * room : t);
        let d = nominal(a, ops[k]);
        if (a.edit && !a.paste) d /= speed;
        t = start + d;
        return { a, t0: start, t1: t, op: ops[k] };
      });
    };
    let speed = 1, ev = place(speed);
    for (let i = 0; i < 12 && ev.length && ev[ev.length - 1].t1 > T0 + room; i++) ev = place((speed *= 1.25));
    events.push(...ev);
  });
  let from = null; // the pointer comes from the previous click
  for (const e of events) if (e.a.click) { e.from = from; from = e.a.click; }
  return events;
}

// state of the screen at time t
export function stateAt(screen, events, t) {
  const st = {
    files: { ...screen.files }, tabs: [...screen.tabs], active: screen.active, dirty: {},
    cursor: null, marks: [], focus: {}, terminal: { key: screen.terminal, t: -9, busy: false },
    termFocus: -9, app: { ...screen.app }, appT: -9, reloadT: -9, pointer: null, press: -9, console: false,
  };
  const focus = (file, line, at) => {
    const f = (st.focus[file] = st.focus[file] || { line: 0, from: 0, t: -9 });
    const now = f.t + 0.45 <= at ? f.line : f.from + (f.line - f.from) * Math.min(1, (at - f.t) / 0.45);
    f.from = now; f.line = line; f.t = at;
  };
  for (const ev of events) {
    if (ev.t0 > t) break;
    const { a, t0, t1, op } = ev;
    const p = t1 > t0 ? Math.min(1, (t - t0) / (t1 - t0)) : 1;
    const open = f => { if (!st.tabs.includes(f)) st.tabs.push(f); st.active = f; };
    if (a.open) open(a.open);
    if (a.show) {
      open(a.show);
      const text = st.files[a.show];
      const l0 = lineOf(text, text.indexOf(a.find));
      st.marks.push({ file: a.show, l0, l1: l0 + (a.lines || 1) - 1, t: t0, soft: true });
      focus(a.show, l0 + (a.lines || 1) / 2, t0);
    }
    if (a.edit) {
      open(a.edit);
      const text = st.files[a.edit];
      const cost = typeCosts(op.ins);
      const total = cost.reduce((x, y) => x + y, 0) || 1;
      let n = op.ins.length;
      if (!a.paste && p < 1) {
        const want = p * total;
        let acc = 0;
        n = 0;
        while (n < cost.length && acc + cost[n] <= want + 1e-9) acc += cost[n++];
      } else if (a.paste && p < 1) n = 0;
      // a whole new line: the editor opens the line first (Enter), then the text is typed into it
      const lineFirst = n < op.ins.length && op.ins.endsWith("\n") && (op.pos === 0 || text[op.pos - 1] === "\n");
      const typed = op.ins.slice(0, n) + (lineFirst && n > 0 ? "\n" : "");
      st.files[a.edit] = text.slice(0, op.pos) + typed + text.slice(op.pos + op.del);
      st.dirty[a.edit] = true;
      const cur = op.pos + typed.length - (lineFirst && n > 0 ? 1 : 0);
      st.cursor = { file: a.edit, index: cur, t: t };
      const l0 = lineOf(st.files[a.edit], op.pos), l1 = lineOf(st.files[a.edit], cur);
      if (p >= 1 || a.paste) st.marks = st.marks.filter(m => !(m.file === a.edit && m.edit === ev));
      st.marks.push({ file: a.edit, l0, l1, t: p >= 1 ? t1 : t, edit: ev });
      if (!st.focus[a.edit] || Math.abs(st.focus[a.edit].line - l1) > 6 || st.focus[a.edit].t < t0) focus(a.edit, (l0 + l1) / 2, t0);
    }
    if (a.save) {
      delete st.dirty[a.save];
      const ready = t0 + 0.35;
      st.terminal = t < ready ? { ...st.terminal, busy: true } : { key: a.out ?? null, t: ready, busy: false };
    }
    if (a.term) st.termFocus = t0;
    if (a.console !== undefined && t >= t0 + 0.2) st.console = a.console;
    if (a.reload) {
      st.reloadT = t0;
      if (t >= t0 + 0.3) { st.app = { ...st.app, ...a.reload }; st.appT = t0 + 0.3; st.console = st.app.blank ? st.console : false; }
    }
    if (a.click) {
      st.pointer = { target: a.click, t0, from: ev.from };
      if (t >= t0 + 0.7) st.press = t0 + 0.7;
      if (t >= t0 + 0.75 && a.then) { st.app = { ...st.app, ...a.then }; st.appT = t0 + 0.75; }
    }
  }
  // pointer: where it comes from (the previous click target) is kept on the event list
  return st;
}
