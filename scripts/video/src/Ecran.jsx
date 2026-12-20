// A live-coding screen: editor (left), the `rescript watch` terminal (below it) and the browser with the
// app (right). Everything is drawn from the replayed state at the current frame (ecrans/replay.mjs).
import React, { useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { schedule, stateAt } from "./ecrans/replay.mjs";

const C = { cream: "#F5EDE1", charbon: "#292521", pervenche: "#809AEF", bleu: "#017AA4", line: "#E3D9CA", muted: "#8A8178" };
const MONO = "Roboto Mono, monospace";
const SANS = "Roboto, sans-serif";

// ---------- layout (1920 × 1080) ----------
const M = 28, TOP = 92, BOTTOM = 1052;
const ED = { x: M, y: TOP, w: 1176, h: 650 };
const TERM = { x: M, y: ED.y + ED.h + 14, w: 1176, h: BOTTOM - (ED.y + ED.h + 14) };
const BR = { x: ED.x + ED.w + 18, y: TOP, w: 1920 - M - (ED.x + ED.w + 18), h: BOTTOM - TOP };
const TABS = 46, FONT = 19, LH = 28, GUTTER = 64;
const VIS = Math.floor((ED.h - TABS - 16) / LH);

// ---------- syntax colours ----------
const TOKENS = [
  ["com", /^\/\/.*/],
  ["str", /^"(?:[^"\\]|\\.)*"/],
  ["dec", /^@[\w.]+/],
  ["kw", /^\b(?:let|type|switch|module|external|open|if|else|export|default|function|return|import|from|true|false|as)\b/],
  ["tag", /^<\/?[A-Za-z][\w.]*|^\/?>/],
  ["con", /^\b[A-Z][\w]*\b/],
  ["num", /^\b\d+\b/],
  ["op", /^(?:=>|->|\.\.\.|==|!=|\|)/],
  ["id", /^[\w~]+/],
  ["sp", /^\s+/],
  ["ch", /^./],
];
const COLOR = { com: "#8A8178", str: "#2E7D4F", dec: "#B0611A", kw: "#8E3FA8", tag: "#C2185B", con: "#017AA4", num: "#B0611A", op: "#8E3FA8" };

function tokens(line) {
  const out = [];
  let s = line, inTag = false;
  while (s.length) {
    for (const [k0, re] of TOKENS) {
      const m = re.exec(s);
      let k = k0;
      if (m && k === "tag") {
        // a JSX tag, not a type parameter (array<tache>) or a comparison: "<" after a space or bracket,
        // and ">" only to close a tag that was opened
        const prev = out.length ? out[out.length - 1].t.slice(-1) : "";
        if (m[0][0] === "<") { if (/[\w)\]]/.test(prev)) k = "ch"; else inTag = true; }
        else if (inTag) inTag = false;
        else k = "ch";
      }
      if (m) {
        const last = out[out.length - 1];
        if (last && last.k === k && (k === "id" || k === "sp" || k === "ch")) last.t += m[0];
        else out.push({ k, t: m[0] });
        s = s.slice(m[0].length);
        break;
      }
    }
  }
  return out;
}

const Code = ({ text }) => (
  <>
    {tokens(text).map((tk, i) => (
      <span key={i} style={{ color: COLOR[tk.k] || C.charbon, fontStyle: tk.k === "com" ? "italic" : "normal" }}>{tk.t}</span>
    ))}
  </>
);

// ---------- editor ----------
function Editor({ st, t }) {
  const text = st.files[st.active] || "";
  const lines = text.split("\n");
  if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
  const f = st.focus[st.active];
  let focusLine = 0;
  if (f) {
    const k = Math.min(1, Math.max(0, (t - f.t) / 0.45));
    const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    focusLine = f.from + (f.line - f.from) * e;
  }
  const maxTop = Math.max(0, lines.length - VIS + 1);
  const top = Math.min(maxTop, Math.max(0, focusLine - VIS * 0.42));
  const cur = st.cursor && st.cursor.file === st.active ? st.cursor : null;
  let curLine = -1, curCol = 0;
  if (cur) {
    const before = text.slice(0, cur.index).split("\n");
    curLine = before.length - 1;
    curCol = before[before.length - 1].length;
  }
  const blink = cur && (t - cur.t < 0.6 || Math.floor(t * 2) % 2 === 0);
  const marks = st.marks.filter(m => m.file === st.active);
  const markAlpha = l => {
    let a = 0;
    for (const m of marks) {
      if (l < m.l0 || l > m.l1) continue;
      const age = t - m.t;
      const life = m.soft ? 2.6 : 1.8;
      a = Math.max(a, age < 0 ? 0.6 : interpolate(age, [0, 0.25, life - 0.6, life], [0.25, m.soft ? 0.55 : 0.45, m.soft ? 0.55 : 0.45, 0], { extrapolateRight: "clamp" }));
    }
    return a;
  };
  const generated = st.active.endsWith(".mjs");
  return (
    <div style={{ position: "absolute", left: ED.x, top: ED.y, width: ED.w, height: ED.h, background: "#FFFDF9", borderRadius: 16, overflow: "hidden", boxShadow: "0 2px 0 rgba(41,37,33,.06)" }}>
      <div style={{ height: TABS, background: "#EFE6D8", display: "flex", alignItems: "flex-end", paddingLeft: 12, gap: 4 }}>
        {st.tabs.map(name => {
          const on = name === st.active;
          return (
            <div key={name} style={{ height: 38, padding: "0 18px", display: "flex", alignItems: "center", gap: 10, borderRadius: "10px 10px 0 0",
              background: on ? "#FFFDF9" : "transparent", font: `500 17px ${SANS}`, color: on ? C.charbon : "#7A7166" }}>
              {name}
              {st.dirty[name] ? <span style={{ width: 9, height: 9, borderRadius: 5, background: C.charbon, display: "inline-block" }} /> : null}
            </div>
          );
        })}
        {generated ? <div style={{ marginLeft: "auto", marginRight: 16, marginBottom: 9, font: `400 15px ${SANS}`, color: C.muted }}>produit par le compilateur</div> : null}
      </div>
      <div style={{ position: "absolute", top: TABS + 8, left: 0, right: 0, bottom: 0, overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: -top * LH }}>
          {lines.map((ln, i) => (
            <div key={i} style={{ position: "absolute", top: i * LH, left: 0, right: 0, height: LH, whiteSpace: "pre",
              font: `400 ${FONT}px/${LH}px ${MONO}`, background: `rgba(128,154,239,${markAlpha(i)})` }}>
              <span style={{ display: "inline-block", width: GUTTER - 16, textAlign: "right", marginRight: 16, color: "#B7AEA2" }}>{i + 1}</span>
              <Code text={ln} />
              {i === curLine && blink ? (
                <span style={{ position: "absolute", left: GUTTER + curCol * FONT * 0.6, top: 3, width: 2.5, height: LH - 6, background: C.charbon }} />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ---------- terminal ----------
const TCOL = { dim: "#A39A8E", ok: "#7FB38F", warn: "#E8B04B", err: "#F07A6A", path: "#A39A8E", text: "#EDE6DC", code: "#9DB2F5", hint: "#9DB2F5" };
function Terminal({ st, t, out }) {
  const lines = st.terminal.busy ? [] : out[st.terminal.key] || [];
  const age = t - st.terminal.t;
  const fresh = interpolate(age, [0, 0.25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const focus = t - st.termFocus;
  const ring = focus >= 0 && focus < 2.8 ? interpolate(focus, [0, 0.3, 2.2, 2.8], [0, 1, 1, 0]) : 0;
  return (
    <div style={{ position: "absolute", left: TERM.x, top: TERM.y, width: TERM.w, height: TERM.h, background: "#2B2723", borderRadius: 16, overflow: "hidden",
      boxShadow: ring ? `0 0 0 ${4 * ring}px rgba(128,154,239,${ring})` : "none" }}>
      <div style={{ height: 36, display: "flex", alignItems: "center", padding: "0 18px", gap: 12, font: `500 15px ${SANS}`, color: "#A39A8E", borderBottom: "1px solid #3A3530" }}>
        Terminal <span style={{ font: `400 15px ${MONO}`, color: "#D8D0C4" }}>$ npm run res:watch</span>
        {st.terminal.busy ? <span style={{ marginLeft: "auto", color: "#E8B04B" }}>compilation…</span> : null}
      </div>
      {/* the newest lines stay in view, like a real terminal that scrolls; the oldest go under the header */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 37, bottom: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 22, right: 22, bottom: 12, opacity: fresh }}>
        {lines.map(([k, txt], i) =>
          k === "gap" ? <div key={i} style={{ height: 8 }} /> : (
            <div key={i} style={{ font: `${k === "warn" || k === "err" ? 700 : 400} 16px/22px ${MONO}`, color: TCOL[k], whiteSpace: "pre",
              paddingLeft: k === "code" || k === "text" || k === "path" || k === "hint" ? 18 : 0 }}>{txt}</div>
          ))}
      </div>
      </div>
    </div>
  );
}

// ---------- the app in the browser (drawn from fixed geometry, so the pointer knows where to click) ----------
const PAGE_W = 744, SCALE = BR.w / PAGE_W, BAR = 52;
const APP = { x: 20, y: 48, w: 704, padX: 32, padY: 28 };
const FILTRES = [["Toutes", 88], ["Actives", 92], ["Faites", 84]];
const PASTILLE = { Active: "#DCE3FB", Faite: "#D8EEDF", Archivee: "#E9E2D6" };
const LIBELLE = { Active: "À faire", Faite: "Terminée", Archivee: "Archivée" };

function geometry(app) {
  const x0 = APP.x + APP.padX, w = APP.w - 2 * APP.padX;
  let y = APP.y + APP.padY;
  const g = { h1: y };
  y += 54 + 18;
  g.form = y;
  y += 53;
  if (app.filtres) {
    y += 18;
    g.filtres = y;
    let x = x0;
    g.fbtn = {};
    for (const [n, bw] of FILTRES) { g.fbtn[n] = { x, y, w: bw, h: 39 }; x += bw + 8; }
    y += 39 + 6;
  }
  y += 10;
  g.list = y;
  const shown = app.taches.filter(tk => app.filtre === "Toutes" || (app.filtre === "Actives" ? tk.statut === "Active" : tk.statut === "Faite"));
  g.rows = shown.map((tk, i) => ({ tk, y: y + i * 57 }));
  g.end = y + shown.length * 57 + APP.padY;
  g.x0 = x0; g.w = w;
  return g;
}

function target(app, tg) {
  const g = geometry(app);
  if (tg.filtre) { const b = g.fbtn[tg.filtre]; return [b.x + b.w / 2, b.y + b.h / 2]; }
  const row = g.rows.find(r => r.tk.id === (tg.titre ?? tg.suppr));
  if (!row) return [g.x0 + 100, g.list];
  return tg.titre ? [g.x0 + 70, row.y + 29] : [g.x0 + g.w - 15, row.y + 29];
}

function AppPage({ app }) {
  const g = geometry(app);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: PAGE_W, height: BR.h / SCALE, background: C.cream, font: `400 22px/1.5 ${SANS}`, color: C.charbon }}>
      {app.blank ? null : (
        <div style={{ position: "absolute", left: APP.x, top: APP.y, width: APP.w, height: g.end - APP.y, background: "#fff", borderRadius: 18 }}>
          <div style={{ position: "absolute", left: APP.padX, top: g.h1 - APP.y, font: `700 36px/54px ${SANS}`, color: C.bleu }}>Mes tâches</div>
          <div style={{ position: "absolute", left: APP.padX, top: g.form - APP.y, width: g.w, height: 53, display: "flex", gap: 10 }}>
            <div style={{ flex: 1, border: `2px solid ${C.line}`, borderRadius: 10, padding: "8px 14px", color: "#A39A8E" }}>Nouvelle tâche</div>
            <div style={{ background: C.pervenche, borderRadius: 10, padding: "0 14px", font: `400 18px/53px ${SANS}` }}>Ajouter</div>
          </div>
          {app.filtres ? FILTRES.map(([n, bw]) => {
            const b = g.fbtn[n], on = app.filtre === n;
            return <div key={n} style={{ position: "absolute", left: b.x - APP.x, top: b.y - APP.y, width: bw, height: 39, borderRadius: 10, textAlign: "center",
              font: `400 18px/39px ${SANS}`, background: on ? C.charbon : C.cream, color: on ? C.cream : C.charbon }}>{n}</div>;
          }) : null}
          {g.rows.map(({ tk, y }) => (
            <div key={tk.id} style={{ position: "absolute", left: APP.padX, top: y - APP.y, width: g.w, height: 57, borderTop: `1px solid ${C.line}`,
              display: "flex", alignItems: "center", gap: 12, boxSizing: "border-box" }}>
              <span style={{ flex: 1, textDecoration: tk.statut === "Faite" ? "line-through" : "none", color: tk.statut === "Faite" ? "#A39A8E" : C.charbon }}>{tk.titre}</span>
              <span style={{ font: `400 16px/24px ${SANS}`, background: app.pastilles ? PASTILLE[tk.statut] : "#DCE3FB", borderRadius: 999, padding: "2px 10px" }}>{LIBELLE[tk.statut]}</span>
              {app.suppr ? <span style={{ font: `400 24px/36px ${SANS}`, padding: "0 8px" }}>×</span> : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const CCOL = { err: "#C62828", warn: "#8A6100" };
function Browser({ st, t, consoleLines }) {
  const reload = t - st.reloadT;
  const spin = reload >= 0 && reload < 0.45;
  const fade = interpolate(t - st.appT, [0, 0.2], [0.35, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  // pointer
  let ptr = null;
  if (st.pointer) {
    const to = target(st.app, st.pointer.target);
    const from = st.pointer.from ? target(st.app, st.pointer.from) : [PAGE_W * 0.8, 700];
    const k = interpolate(t - st.pointer.t0, [0, 0.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    const e = 1 - Math.pow(1 - k, 3);
    ptr = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
  }
  const press = t - st.press;
  const ripple = press >= 0 && press < 0.5 ? press / 0.5 : -1;
  return (
    <div style={{ position: "absolute", left: BR.x, top: BR.y, width: BR.w, height: BR.h, background: "#fff", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ height: BAR, background: "#EFE6D8", display: "flex", alignItems: "center", gap: 12, padding: "0 16px" }}>
        {["#E8786A", "#E8B04B", "#7FB38F"].map(c => <span key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c }} />)}
        <span style={{ marginLeft: 8, font: `400 22px ${SANS}`, color: "#7A7166", display: "inline-block", transform: `rotate(${spin ? reload * 800 : 0}deg)` }}>↻</span>
        <div style={{ flex: 1, height: 32, borderRadius: 16, background: "#FFFDF9", font: `400 16px/32px ${SANS}`, color: "#5E574F", paddingLeft: 16 }}>localhost:5173</div>
      </div>
      <div style={{ position: "absolute", top: BAR, left: 0, width: PAGE_W, height: (BR.h - BAR) / SCALE, transform: `scale(${SCALE})`, transformOrigin: "0 0", opacity: fade }}>
        <AppPage app={st.app} />
        {ptr ? (
          <div style={{ position: "absolute", left: ptr[0], top: ptr[1] }}>
            {ripple >= 0 ? <div style={{ position: "absolute", left: -22, top: -22, width: 44, height: 44, borderRadius: 22,
              border: `3px solid ${C.pervenche}`, opacity: 1 - ripple, transform: `scale(${0.4 + ripple})` }} /> : null}
            <svg width="26" height="32" viewBox="0 0 26 32" style={{ position: "absolute", left: -3, top: -2 }}>
              <path d="M3 2 L3 26 L9.5 20 L14 30 L18 28 L13.5 18.5 L22 18.5 Z" fill={C.charbon} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </div>
        ) : null}
      </div>
      {st.console ? (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 300, background: "#FBF8F3", borderTop: `1px solid ${C.line}` }}>
          <div style={{ height: 38, display: "flex", alignItems: "center", gap: 22, padding: "0 16px", font: `500 15px ${SANS}`, color: "#7A7166", borderBottom: `1px solid ${C.line}` }}>
            <span>Éléments</span><span style={{ color: C.charbon, borderBottom: `2px solid ${C.bleu}`, paddingBottom: 6, marginTop: 8 }}>Console</span><span>Réseau</span>
          </div>
          {consoleLines.map(([k, txt], i) => (
            <div key={i} style={{ font: `400 15px/22px ${MONO}`, color: CCOL[k], background: k === "err" ? "#FDECEA" : "#FFF6DD", padding: "6px 16px",
              borderBottom: `1px solid ${C.line}`, whiteSpace: "pre-wrap" }}>{(i === 0 ? "✖ " : i === 2 ? "⚠ " : "") + txt}</div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ---------- the screen ----------
export function Ecran({ screen, beats, duration, video, number, terminal, consoleLines }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const events = useMemo(() => schedule(screen, beats, duration), [screen, beats, duration]);
  const st = stateAt(screen, events, t);
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <div style={{ position: "absolute", left: M, top: 26, height: 44, display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ background: C.pervenche, borderRadius: 22, padding: "0 18px", font: `700 18px/40px ${SANS}`, color: C.charbon }}>{video} · écran {number}</span>
        <span style={{ font: `700 26px ${SANS}`, color: C.charbon }}>{screen.title}</span>
      </div>
      <Editor st={st} t={t} />
      <Terminal st={st} t={t} out={terminal} />
      <Browser st={st} t={t} consoleLines={consoleLines} />
    </AbsoluteFill>
  );
}
