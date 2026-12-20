// A screen insert of video 5.1 (data: src/ecrans/5.1.mjs), in place of a screen recording:
//  - "playground": the TypeScript Playground, code on the left, Errors / Logs on the right, a Run button;
//  - "takes": one take per language, editor on the left and terminal on the right.
// Events are timed on the insert's beats: beat 0 is its start, beat k its k-th [geste : …] in the voice.
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, interpolate } from "remotion";

const C = { cream: "#F5EDE1", charbon: "#292521", pervenche: "#809AEF", bleu: "#017AA4", line: "#E3D9CA", muted: "#8A8178",
  elm: "#A9DCC4", res: "#F6B8A6", ts: "#F3D27E", red: "#D2452F" };
const MONO = "Roboto Mono, monospace";
const SANS = "Roboto, sans-serif";
const M = 28, TOP = 92, BOTTOM = 1052;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };

// ---------- syntax colours, per language ----------
const KW = {
  elm: /^\b(?:module|exposing|type|alias|case|of|let|in|if|then|else|import)\b/,
  res: /^\b(?:type|let|switch|module|open|if|else|external)\b/,
  ts: /^\b(?:type|const|let|function|return|switch|case|interface|if|else|true|false)\b/,
  json: /^(?!)/,
};
const COM = { elm: /^--.*/, res: /^\/\/.*/, ts: /^\/\/.*/, json: /^(?!)/ };
const COLOR = { com: "#8A8178", str: "#2E7D4F", kw: "#8E3FA8", con: "#017AA4", num: "#B0611A", op: "#8E3FA8", key: "#B0611A" };
function tokens(line, lang) {
  const rules = [["com", COM[lang]], ["key", lang === "json" ? /^"[\w]+"(?=:)/ : /^(?!)/], ["str", /^"(?:[^"\\]|\\.)*"/], ["kw", KW[lang]],
    ["con", /^\b[A-Z]\w*\b/], ["num", /^\b\d+\b/], ["op", /^(?:->|=>|\|)/], ["id", /^\w+/], ["sp", /^\s+/], ["ch", /^./]];
  const out = [];
  let s = line, col = 0;
  while (s.length) {
    for (const [k, rx] of rules) {
      const m = rx.exec(s);
      if (!m) continue;
      out.push({ k, t: m[0], col });
      col += m[0].length;
      s = s.slice(m[0].length);
      break;
    }
  }
  return out;
}
// one line of code; `wavy` = [col, len] gets a red wavy underline (a compiler error in the editor)
function Line({ text, lang, wavy }) {
  const parts = [];
  for (const tk of tokens(text, lang)) {
    const style = { color: COLOR[tk.k] || C.charbon, fontStyle: tk.k === "com" ? "italic" : "normal" };
    if (wavy && tk.col < wavy[0] + wavy[1] && tk.col + tk.t.length > wavy[0]) {
      const a = Math.max(0, wavy[0] - tk.col), b = Math.min(tk.t.length, wavy[0] + wavy[1] - tk.col);
      if (a) parts.push(<span style={style}>{tk.t.slice(0, a)}</span>);
      parts.push(<span style={{ ...style, textDecoration: `underline wavy ${C.red}`, textDecorationThickness: 2, textUnderlineOffset: 6 }}>{tk.t.slice(a, b)}</span>);
      if (b < tk.t.length) parts.push(<span style={style}>{tk.t.slice(b)}</span>);
    } else parts.push(<span style={style}>{tk.t}</span>);
  }
  return <>{parts.map((p, i) => React.cloneElement(p, { key: i }))}</>;
}

const langOf = f => (f.endsWith(".elm") ? "elm" : f.endsWith(".res") ? "res" : f.endsWith(".json") ? "json" : "ts");
const Chip = ({ lang, children }) => (
  <span style={{ background: C[lang], borderRadius: 22, padding: "0 18px", font: `700 18px/40px ${SANS}`, color: C.charbon }}>{children}</span>
);

// ---------- editor card ----------
const FONT = 22, LH = 34, GUTTER = 70;
function Editor({ box, tabs, active, text, flash, wavy, t, note }) {
  const lines = text.replace(/\n$/, "").split("\n");
  const lang = langOf(active);
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, background: "#FFFDF9", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ height: 50, background: "#EFE6D8", display: "flex", alignItems: "flex-end", paddingLeft: 12, gap: 4 }}>
        {tabs.map(name => (
          <div key={name} style={{ height: 42, padding: "0 20px", display: "flex", alignItems: "center", borderRadius: "10px 10px 0 0",
            background: name === active ? "#FFFDF9" : "transparent", font: `500 18px ${SANS}`, color: name === active ? C.charbon : "#7A7166" }}>{name}</div>
        ))}
        {note ? <div style={{ marginLeft: "auto", marginRight: 18, marginBottom: 12, font: `500 16px ${SANS}`, color: C.muted }}>{note}</div> : null}
      </div>
      <div style={{ position: "absolute", top: 66, left: 0, right: 0 }}>
        {lines.map((ln, i) => {
          const a = flash && flash.line === i ? interpolate(t - flash.t, [0, 0.2, 2.2, 3], [0.6, 0.5, 0.5, 0], clamp) : 0;
          return (
            <div key={i} style={{ height: LH, whiteSpace: "pre", font: `400 ${FONT}px/${LH}px ${MONO}`, background: `rgba(128,154,239,${a})` }}>
              <span style={{ display: "inline-block", width: GUTTER - 18, textAlign: "right", marginRight: 18, color: "#B7AEA2" }}>{i + 1}</span>
              <Line text={ln} lang={lang} wavy={wavy && wavy.line === i ? [wavy.col, wavy.len] : null} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- terminal card ----------
const TCOL = { text: "#EDE6DC", dim: "#8F867A", dimb: "#8F867A", cyan: "#7FC8D9", cyan2: "#7FC8D9", yel: "#E8B04B", yelb: "#E8B04B", red: "#F07A6A", bold: "#EDE6DC", under: "#EDE6DC" };
function Terminal({ box, dir, runs, t }) {
  const rows = [];
  for (const r of runs) {
    const k = interpolate(t - r.t, [0, 0.55], [0, 1], clamp);
    rows.push({ prompt: true, text: r.cmd.slice(0, Math.round(r.cmd.length * k)), caret: k < 1 });
    if (t >= r.t + 0.55 && t < r.t + 0.55 + r.wait && r.busy) rows.push({ segs: [["dim", r.busy]] });
    if (t >= r.t + 0.55 + r.wait) r.out.forEach(segs => rows.push({ segs, fresh: interpolate(t - r.t - 0.55 - r.wait, [0, 0.25], [0, 1], clamp) }));
  }
  const last = runs[runs.length - 1];
  if (!last || t >= last.t + 0.55 + last.wait) rows.push({ prompt: true, text: "", caret: Math.floor(t * 2) % 2 === 0 });
  return (
    <div style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, background: "#2B2723", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ height: 50, display: "flex", alignItems: "center", padding: "0 22px", font: `500 17px ${SANS}`, color: "#A39A8E", borderBottom: "1px solid #3A3530" }}>Terminal</div>
      <div style={{ position: "absolute", left: 24, right: 24, top: 66 }}>
        {rows.map((r, i) => (
          <div key={i} style={{ minHeight: 24, font: `400 17px/24px ${MONO}`, whiteSpace: "pre-wrap", opacity: r.fresh ?? 1 }}>
            {r.prompt ? (
              <>
                <span style={{ color: "#9DB2F5" }}>{dir} $ </span>
                <span style={{ color: TCOL.text }}>{r.text}</span>
                {r.caret ? <span style={{ display: "inline-block", width: 10, height: 20, marginLeft: 1, verticalAlign: -3, background: "#EDE6DC" }} /> : null}
              </>
            ) : (r.segs || []).map(([k, s], j) => (
              <span key={j} style={{ color: TCOL[k], fontWeight: k === "yelb" || k === "bold" ? 700 : 400, textDecoration: k === "under" ? "underline" : "none",
                ...(k === "inv" ? { background: "#EDE6DC", color: "#2B2723" } : {}) }}>{s}</span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// ---------- B · one take per language ----------
function Takes({ ins, at, t }) {
  const st = { take: null, files: {}, active: null, flash: null, wavy: null, runs: [] };
  for (const e of ins.events) {
    const et = at(e);
    if (et > t) break;
    if (e.type === "take") Object.assign(st, { take: e, files: { ...e.files }, active: e.active, flash: null, wavy: null, runs: [] });
    if (e.type === "edit") { st.files[e.file] = e.text; st.active = e.file; st.flash = { line: e.line, t: et }; }
    if (e.type === "show") { st.active = e.file; st.flash = null; st.wavy = e.squiggle ? { ...e.squiggle } : null; }
    if (e.type === "run") st.runs.push({ ...e, t: et });
  }
  const tk = st.take;
  const since = t - at(ins.events.find(e => e === tk));
  const fade = interpolate(since, [0, 0.3], [0, 1], clamp);
  const ED = { x: M, y: TOP, w: 860, h: BOTTOM - TOP }, TE = { x: M + 860 + 18, y: TOP, w: 1920 - 2 * M - 860 - 18, h: BOTTOM - TOP };
  return (
    <>
      <div style={{ position: "absolute", left: M + 158, top: 26, height: 44, display: "flex", alignItems: "center", gap: 14, opacity: fade }}>
        <Chip lang={tk.lang}>{tk.label}</Chip>
        <span style={{ font: `400 20px ${MONO}`, color: C.muted }}>5.1-demos/{tk.dir}</span>
      </div>
      <div style={{ opacity: fade }}>
        <Editor box={ED} tabs={Object.keys(tk.files)} active={st.active} text={st.files[st.active]} flash={st.flash} wavy={st.wavy} t={t} />
        <Terminal box={TE} dir={tk.dir.split("/").pop()} runs={st.runs} t={t} />
      </div>
    </>
  );
}

// ---------- A · the Playground ----------
function Playground({ ins, at, t }) {
  const runT = at({ beat: ins.run[0], d: ins.run[1] });
  const hov = ins.hover, h0 = at({ beat: hov.from[0], d: hov.from[1] }), h1 = at({ beat: hov.to[0], d: hov.to[1] });
  const W = { x: M, y: TOP, w: 1920 - 2 * M, h: BOTTOM - TOP };
  const BAR = 70, EDW = 1080;
  const codeX = 26 + GUTTER, codeY = BAR + 28;
  const hx = codeX + hov.col * FONT * 0.6, hy = codeY + hov.line * LH;
  const runBtn = { x: 26, y: 15, w: 104, h: 42 };
  // pointer: rests low, goes to the word, then to Run
  const P0 = [EDW * 0.62, 760], P1 = [hx + hov.len * FONT * 0.3, hy + 22], P2 = [runBtn.x + 52, runBtn.y + 26];
  const ease = k => 1 - Math.pow(1 - k, 3);
  const k1 = ease(interpolate(t, [h0 - 0.7, h0], [0, 1], clamp)), k2 = ease(interpolate(t, [runT - 0.75, runT - 0.1], [0, 1], clamp));
  const px = P0[0] + (P1[0] - P0[0]) * k1 + (P2[0] - P1[0]) * k2, py = P0[1] + (P1[1] - P0[1]) * k1 + (P2[1] - P1[1]) * k2;
  const tip = interpolate(t, [h0, h0 + 0.25, h1, h1 + 0.2], [0, 1, 1, 0], clamp);
  const press = t - runT, ripple = press >= 0 && press < 0.5 ? press / 0.5 : -1;
  const ran = t >= runT + 0.45;
  const logs = interpolate(t - runT - 0.45, [0, 0.25], [0, 1], clamp);
  const lines = ins.code.replace(/\n$/, "").split("\n");
  const TABS = [".JS", ".D.TS", "Errors", "Logs", "Plugins"];
  const on = ran ? "Logs" : "Errors";
  return (
    <>
      <div style={{ position: "absolute", left: M + 158, top: 26, height: 44, display: "flex", alignItems: "center", gap: 14 }}>
        <Chip lang="ts">{ins.label}</Chip>
        <span style={{ font: `400 20px ${MONO}`, color: C.muted }}>typescriptlang.org/play · strict</span>
      </div>
      <div style={{ position: "absolute", left: W.x, top: W.y, width: W.w, height: W.h, background: "#FFFDF9", borderRadius: 16, overflow: "hidden" }}>
        <div style={{ height: BAR, background: "#EFE6D8", position: "relative" }}>
          <div style={{ position: "absolute", left: runBtn.x, top: runBtn.y, width: runBtn.w, height: runBtn.h, borderRadius: 10, background: press >= 0 && press < 0.25 ? "#6A84DA" : C.pervenche,
            font: `700 19px/42px ${SANS}`, textAlign: "center", color: C.charbon }}>▶ Run</div>
          <div style={{ position: "absolute", left: 150, top: 15, height: 42, display: "flex", gap: 10 }}>
            {["Export", "Share"].map(s => <div key={s} style={{ padding: "0 18px", borderRadius: 10, border: `1.5px solid ${C.line}`, background: "#FFFDF9", font: `500 17px/39px ${SANS}`, color: "#5E574F" }}>{s}</div>)}
          </div>
          <div style={{ position: "absolute", right: 22, top: 15, height: 42, display: "flex", gap: 10, alignItems: "center", font: `500 17px ${SANS}`, color: "#5E574F" }}>
            TS Config
            <span style={{ padding: "0 14px", borderRadius: 21, background: "#FFFDF9", font: `500 16px/36px ${MONO}`, color: C.charbon }}>strict ✓</span>
          </div>
        </div>
        {/* code */}
        <div style={{ position: "absolute", left: 0, top: BAR, width: EDW, bottom: 0, borderRight: `1px solid ${C.line}` }}>
          {lines.map((ln, i) => (
            <div key={i} style={{ position: "absolute", left: 26, top: 28 + i * LH, height: LH, whiteSpace: "pre", font: `400 ${FONT}px/${LH}px ${MONO}` }}>
              <span style={{ display: "inline-block", width: GUTTER - 18, textAlign: "right", marginRight: 18, color: "#B7AEA2" }}>{i + 1}</span>
              <Line text={ln} lang="ts" />
            </div>
          ))}
        </div>
        {/* right panel */}
        <div style={{ position: "absolute", left: EDW, top: BAR, right: 0, bottom: 0, background: "#FBF8F3" }}>
          <div style={{ height: 52, display: "flex", alignItems: "flex-end", gap: 26, padding: "0 24px", borderBottom: `1px solid ${C.line}`, font: `500 17px ${SANS}`, color: "#7A7166" }}>
            {TABS.map(s => <span key={s} style={{ paddingBottom: 12, color: s === on ? C.charbon : "#7A7166", borderBottom: s === on ? `3px solid ${C.bleu}` : "3px solid transparent" }}>{s}</span>)}
          </div>
          {ran ? (
            <div style={{ opacity: logs, padding: "18px 0" }}>
              {ins.logs.map((s, i) => (
                <div key={i} style={{ font: `400 18px/26px ${MONO}`, color: "#C62828", background: "#FDECEA", padding: "10px 24px", borderBottom: `1px solid ${C.line}`, whiteSpace: "pre-wrap" }}>{s}</div>
              ))}
            </div>
          ) : (
            <div style={{ padding: "26px 24px", font: `400 19px ${SANS}`, color: "#2E7D4F" }}>No errors</div>
          )}
        </div>
        {/* hover tooltip */}
        {tip > 0 ? (
          <div style={{ position: "absolute", left: hx - 8, top: BAR + hy + LH + 6 - BAR, opacity: tip, background: "#fff", border: `1.5px solid ${C.line}`, borderRadius: 8,
            boxShadow: "0 6px 18px rgba(41,37,33,.14)", padding: "8px 14px", font: `400 20px ${MONO}`, whiteSpace: "pre" }}>
            <Line text={hov.text} lang="ts" />
          </div>
        ) : null}
        {/* pointer */}
        <div style={{ position: "absolute", left: px, top: py }}>
          {ripple >= 0 ? <div style={{ position: "absolute", left: -24, top: -24, width: 48, height: 48, borderRadius: 24, border: `3px solid ${C.pervenche}`, opacity: 1 - ripple, transform: `scale(${0.4 + ripple})` }} /> : null}
          <svg width="28" height="34" viewBox="0 0 26 32" style={{ position: "absolute", left: -3, top: -2 }}>
            <path d="M3 2 L3 26 L9.5 20 L14 30 L18 28 L13.5 18.5 L22 18.5 Z" fill={C.charbon} stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
    </>
  );
}

export function Insert({ ins, beats, duration, video, id }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const at = e => Math.min(duration, (beats[e.beat] ?? duration) + e.d);
  return (
    <AbsoluteFill style={{ background: C.cream }}>
      <div style={{ position: "absolute", left: M, top: 26, height: 44, display: "flex", alignItems: "center" }}>
        <span style={{ background: C.pervenche, borderRadius: 22, padding: "0 18px", font: `700 18px/40px ${SANS}`, color: C.charbon }}>{video} · écran {id}</span>
      </div>
      {ins.kind === "playground" ? <Playground ins={ins} at={at} t={t} /> : <Takes ins={ins} at={at} t={t} />}
    </AbsoluteFill>
  );
}
