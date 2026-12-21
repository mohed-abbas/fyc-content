// The seven scenes of the trailer, as validated in the storyboard. Each gets `t`, its own time in seconds.
// Scene lengths and a few cues (the ticks) come from the music, see Trailer.jsx. On-screen text is final French copy. Compiler lines are the real output captured
// for video 5.1 (src/ecrans/5.1.mjs), trimmed to their key lines.
import React from "react";
import { AbsoluteFill, Easing, Img, staticFile } from "remotion";
import { v, C, SANS, MONO, SERIF, ramp, rise, pop, slam, gone, typed, Ribbons, Star, Chip, Logo } from "./motif";

const Frame = ({ bg, children, style }) => (
  <AbsoluteFill style={{ background: bg, color: bg === C.char ? C.cream : C.char, fontFamily: SANS, lineHeight: 1.25, overflow: "hidden", ...style }}>
    {children}
  </AbsoluteFill>
);
const abs = (s) => ({ position: "absolute", margin: 0, ...s });
const K = "#9DB4FF"; // keywords in dark code panels

// ---------------------------------------------------------------- 1. Le cas oublié (8 s)
const ROWS = [["Réviser le chapitre 1", "Active"], ["Installer Elm", "Faite"]];
export function Scene1({ t, cue }) {
  const ticks = cue?.ticks || [1.5, 2, 2.5];
  const u = cue?.undef ?? 5; // the word undefined lands here, on a beat
  const cmd = "$ npm run build && npm run deploy";
  const p1 = gone(t, 2.9);
  // the app springs up, then the camera pushes in on the undefined badge
  const camIn = Math.min(1, ramp(t, 3, 3.35));
  const cs = 0.6 + 0.4 * easeOut(ramp(t, 3, 3.7));
  const z = easeZoom(ramp(t, 3.75, 4.8));
  const pulse = t < 4.1 ? 0 : tri((t - 4.1) / 0.4, 4);
  return (
    <Frame bg={C.char}>
      <p style={abs({ left: v(6), top: v(5), fontFamily: MONO, fontWeight: 500, fontSize: v(1.8), color: C.mute, opacity: p1 * ramp(t, 0, 0.3), whiteSpace: "pre" })}>
        {typed(cmd, t, 0.15)}<span style={{ opacity: t < 1.3 && Math.floor(t * 4) % 2 === 0 ? 1 : 0 }}>▍</span>
      </p>
      {[["Compilé.", ticks[0], 12], ["0 erreur.", ticks[1], 20.5], ["En ligne.", ticks[2], 29]].map(([w, d, y]) => (
        <p key={w} style={abs({ left: v(6), top: v(y), fontWeight: 700, fontSize: v(6.6), lineHeight: 1, transformOrigin: "left center", ...slam(t, d), opacity: slam(t, d).opacity * p1 })}>
          <span style={{ color: C.peri, marginRight: v(1.8) }}>✓</span>{w}
        </p>
      ))}
      {t >= 3 && t < u + 0.1 ? (
        <div style={abs({ left: v(27), top: v(8.5), width: v(46), opacity: camIn * gone(t, u - 0.05, 0.12), transform: `translateY(${(1 - cs) / 0.4 * v(8)}px) scale(${cs})` })}>
          <div style={{ transformOrigin: "86% 82%", transform: `translate(${-v(14) * z}px, ${v(4) * z}px) scale(${1 + 1.15 * z})` }}>
            <div style={{ background: C.white, color: C.char, borderRadius: v(1.2), padding: v(2.4) }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: v(1.4) }}>
                <span style={{ fontWeight: 700, fontSize: v(2), color: C.blue }}>Mes tâches</span>
                <span style={{ fontWeight: 500, fontSize: v(1.25), color: C.blue }}>● En ligne</span>
              </div>
              {ROWS.map(([task, st]) => (
                <Row key={task} task={task} style={{ opacity: 1 - 0.8 * ramp(t, 3.8, 4.3) }}>
                  <span style={badge}>{st}</span>
                </Row>
              ))}
              <Row task="Rendre le cas pratique">
                <span style={{ ...badge, background: C.char, color: C.cream, outline: `${v(0.2)}px dashed ${mix(C.peri, C.white, pulse)}`, outlineOffset: v(0.2 + 0.6 * pulse) }}>undefined</span>
              </Row>
            </div>
          </div>
        </div>
      ) : null}
      <p style={abs({ left: v(6), top: v(7), fontFamily: MONO, fontWeight: 700, fontSize: v(11.5), lineHeight: 1, color: C.cream, transformOrigin: "left center", ...slam(t, u, 0.36, 1.4) })}>undefined</p>
      <p style={abs({ left: v(6), top: v(25), fontWeight: 700, fontSize: v(4.4), lineHeight: 1.14, maxWidth: v(44), ...rise(t, u + 0.5) })}>Un cas oublié.<br />Aucune erreur.</p>
      <div style={abs({ right: v(6), top: v(23), width: v(40), background: C.panel, borderRadius: v(1.2), padding: `${v(2)}px ${v(2.4)}px`, border: `${v(0.1)}px solid #ffffff1a`, fontFamily: MONO, fontSize: v(2.05), lineHeight: 1.7, whiteSpace: "pre", ...rise(t, u + 1) })}>
        <div><span style={{ color: K }}>switch</span> (statut) {"{"}</div>
        <div>  <span style={{ color: K }}>case</span> <span style={{ color: C.elm }}>"active"</span>: …</div>
        <div>  <span style={{ color: K }}>case</span> <span style={{ color: C.elm }}>"faite"</span>:  …</div>
        <div style={{ margin: `${v(0.3)}px 0 ${v(0.3)}px 2ch`, padding: `0 ${v(0.9)}px`, borderRadius: v(0.6), color: C.peri,
          border: `${v(0.22)}px dashed rgba(128,154,239,${t < u + 1.4 ? 1 : 0.5 + 0.5 * Math.cos((t - u - 1.4) / 0.55 * Math.PI)})` }}>case "archivee" ?</div>
        <div>{"}"}</div>
      </div>
    </Frame>
  );
}
const Row = ({ task, children, style }) => (
  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: v(1), padding: `${v(1)}px 0`, borderTop: `${v(0.1)}px solid #E8DFD2`, fontSize: v(1.5), ...style }}>
    <span>{task}</span>{children}
  </div>
);
const badge = { fontFamily: MONO, fontWeight: 500, fontSize: v(1.25), borderRadius: v(0.5), padding: `${v(0.2)}px ${v(0.8)}px`, background: "#F0ECE6" };
const easeOut = p => 1 - (1 - p) ** 3;
const easeZoom = p => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2); // slow start, hard push, soft landing
const tri = (x, n) => (x >= n ? 0 : 1 - Math.abs((x % 2) - 1)); // 0 → 1 → 0 … for n half-cycles
const mix = (a, b, p) => {
  const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const [x, y] = [h(a), h(b)];
  return `rgb(${x.map((c, i) => Math.round(c + (y[i] - c) * p)).join(",")})`;
};

// ---------------------------------------------------------------- 2. Trois compilateurs (4 bars)
// Kinetic: the question lands word by word, shrinks to the top; the forgotten case is shown in Elm,
// then ReScript, then TypeScript, and each compiler's real verdict flies out of the gap onto a stack.
// On the last bar the gap is filled and it compiles: a callback to the cold open's « ✓ Compilé. ».
const cy = "#7FD3E6", ye = "#F3D27E", re = "#FF8F7A", dm = "#8E857A";
const VERDICT = [3.33, 4.44, 5.55];              // beats 6, 8 and 10 of the scene
const FIX = 6.66;                                 // bar 4
const CARD_Y = [11.5, 23.3, 35.1];               // top of each verdict card, in v
const KW = { color: K }, ST = { color: C.elm };
const CODE = {
  elm: { head: [[["case", KW], " statut ", ["of", KW]]],
    rows: [["    Active -> ", ['"Active"', ST]], ["    Faite -> ", ['"Faite"', ST]]],
    gap: "Archivee -> ?", indent: "    ", tail: [] },
  res: { head: [[["switch", KW], " statut {"]],
    rows: [["| Active => ", ['"Active"', ST]], ["| Faite => ", ['"Faite"', ST]]],
    gap: "| Archivee => ?", indent: "", tail: [["}"]] },
  ts: { head: [[["switch", KW], " (statut) {"]],
    rows: [["  ", ["case", KW], " ", ['"active"', ST], ": ", ["return", KW], " ", ['"Active"', ST], ";"],
      ["  ", ["case", KW], " ", ['"faite"', ST], ": ", ["return", KW], " ", ['"Faite"', ST], ";"]],
    gap: 'case "archivee": ?', fix: 'case "archivee": return "Archivée";', indent: "  ", tail: [["}"]] },
};
const CARDS = [
  ["elm", [[cy, "-- MISSING PATTERNS"]], [[null, "Missing possibilities include:"]], [[ye, "    Archivee"]]],
  ["res", [[ye, "Warning number 8"]], [[null, "You forgot to handle a possible case here, for example:"]], [[null, "  | Archivee"]]],
  ["ts", [[re, "error"], [dm, " TS2366:"]], [[null, "Function lacks ending return statement and return type does not include 'undefined'."]]],
];
const Line = ({ parts }) => (
  <div style={{ whiteSpace: "pre" }}>{parts.map((p, i) => (typeof p === "string" ? p : <span key={i} style={p[1]}>{p[0]}</span>))}</div>
);
const BACK = Easing.bezier(0.2, 1.35, 0.4, 1);

export function Scene2({ t, dur = 8.886 }) {
  // 1. the question, word groups on the beats, then it shrinks to the top on bar 2
  const shrink = ramp(t, 2.2, 2.85, Easing.bezier(0.6, 0, 0.2, 1));
  const groups = [["Et si", 0.45, 0], ["le compilateur", 1.11, 0], ["vous prévenait ?", 1.67, 1]];
  // 2. which language the code shows: Elm, then ReScript, then TypeScript, swapped on each verdict
  const li = t < VERDICT[1] ? 0 : t < VERDICT[2] ? 1 : 2;
  const lang = ["elm", "res", "ts"][li];
  const code = CODE[lang];
  const swap = li === 0 ? 1 : ramp(t, VERDICT[li], VERDICT[li] + 0.18);
  const hit = Math.max(...VERDICT.map(d => (t >= d ? Math.max(0, 1 - (t - d) / 0.45) : 0))); // flash of the gap
  const fixed = typed(code.fix || "", t, FIX, 0.03);
  const done = t >= FIX + 0.03 * (code.fix || "").length;
  const camera = 1 + 0.025 * ramp(t, 0, dur);
  return (
    <Frame bg={C.cream}>
      <Ribbons t={t} d={0.3} paths={[["M-180 940 C260 760 600 1010 960 860 S1460 700 1800 950", C.pale, 120]]} />
      <AbsoluteFill style={{ transform: `scale(${camera})`, transformOrigin: "30% 40%" }}>
        <div style={abs({ left: v(6), top: v(16 - 11.5 * shrink), transformOrigin: "left top", transform: `scale(${1 - 0.47 * shrink})`, fontWeight: 700, fontSize: v(7), lineHeight: 1.05, width: v(88) })}>
          {[0, 1].map(line => (
            <div key={line}>
              {groups.filter(g => g[2] === line).map(([w, d]) => (
                <span key={w} style={{ display: "inline-block", marginRight: v(1.6), transformOrigin: "left bottom", ...slam(t, d, 0.34, 1.5) }}>{w}</span>
              ))}
            </div>
          ))}
        </div>
        {/* the code with its gap, one language after the other */}
        <div style={abs({ left: v(6), top: v(15), width: v(43), background: C.char, color: "#E8E1D6", borderRadius: v(1.2), padding: v(2.2),
          fontFamily: MONO, fontSize: v(1.55), lineHeight: 1.65, ...rise(t, 2.6, 0.5) })}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: v(1.2) }}>
            <Chip lang={lang} style={{ transform: `scale(${1 + 0.25 * (1 - swap)})`, transformOrigin: "left center" }} />
            <span style={{ fontFamily: SANS, fontSize: v(1.3), color: C.mute }}>statut · Todo List</span>
          </div>
          <div style={{ opacity: 0.35 + 0.65 * swap }}>
            {code.head.map((l, i) => <Line key={`h${i}`} parts={l} />)}
            {code.rows.map((l, i) => <Line key={`r${i}`} parts={l} />)}
            <div style={{ margin: `${v(0.3)}px 0 ${v(0.3)}px ${code.indent.length}ch`, padding: `0 ${v(0.8)}px`, borderRadius: v(0.6),
              whiteSpace: "pre", color: done ? C.char : C.peri, background: done ? C.peri : `rgba(128,154,239,${0.18 * hit})`,
              border: `${v(0.22)}px ${t >= FIX ? "solid" : "dashed"} ${mix(C.peri, C.white, hit)}`, transform: `scale(${1 + 0.04 * hit})`, transformOrigin: "left center" }}>
              {t >= FIX ? fixed || " " : code.gap}
            </div>
            {code.tail.map((l, i) => <Line key={`t${i}`} parts={l} />)}
          </div>
        </div>
        {/* the three verdicts fly out of the gap and stack on the right */}
        {CARDS.map(([cl, ...lines], i) => {
          const d = VERDICT[i], p = ramp(t, d, d + 0.5, BACK), y = CARD_Y[i], rot = [-1.4, 1, -0.8][i];
          if (t < d) return null;
          return (
            <div key={cl} style={abs({ left: v(50.5), top: v(y), width: v(44), background: C.char, color: "#E8E1D6", borderRadius: v(1), padding: `${v(1.3)}px ${v(1.6)}px`,
              fontFamily: MONO, fontSize: v(1.2), lineHeight: 1.45, boxShadow: `0 ${v(0.6)}px ${v(1.6)}px #29252133`, opacity: ramp(t, d, d + 0.12),
              transform: `translate(${-v(30) * (1 - p)}px, ${v(30 - y) * (1 - p)}px) scale(${0.3 + 0.7 * p}) rotate(${rot * p}deg)`, transformOrigin: "left center" })}>
              <Chip lang={cl} size={1.2} style={{ marginBottom: v(0.7) }} />
              {lines.map((segs, j) => <div key={j} style={{ whiteSpace: "pre-wrap" }}>{segs.map(([c, s], k) => <span key={k} style={{ color: c || undefined }}>{s}</span>)}</div>)}
            </div>
          );
        })}
        {VERDICT.map((d, i) => <Star key={i} t={t} x={95} y={CARD_Y[i] / 0.5625 + 2} w={2.6} color={C.peri} d={d + 0.35} />)}
        {/* bar 4: the gap is filled and it compiles */}
        <p style={abs({ left: v(6), top: v(39), fontWeight: 700, fontSize: v(3.4), lineHeight: 1.1, ...slam(t, FIX + 1.1, 0.34, 1.3), transformOrigin: "left center" })}>
          <span style={{ color: C.peri, marginRight: v(1.2) }}>✓</span>Corrigé avant<br />la mise en ligne.
        </p>
        <Star t={t} x={49.5} y={26} w={4.2} color={C.peri} d={FIX + 1.1} />
      </AbsoluteFill>
    </Frame>
  );
}

// ---------------------------------------------------------------- 3. Le titre (4 bars)
// Kinetic: on the lift of the music, the title flashes one word per beat, full screen; the λ lands in
// the middle with a burst of stars and glides to its place; the title assembles beside it and the
// three language chips drop in, one per beat. Beats: 0.555 s.
const FLASH = [["Programmation", 0.55], ["fonctionnelle", 1.11], ["appliquée", 1.67], ["au Web.", 2.22]];
const LAMBDA = 2.78, GLIDE = 3.33, CHIPS = [3.89, 4.44, 5.0], KICK = 5.55;
export function Scene3({ t }) {
  const g = ramp(t, GLIDE, GLIDE + 0.65, Easing.bezier(0.65, 0, 0.2, 1));
  // λ: from the centre of the frame (bigger) to its place on the right
  const lx = 36 + (65 - 36) * g, ly = 14.1 + (13 - 14.1) * g, ls = 1.25 - 0.25 * g;
  return (
    <Frame bg={C.peri}>
      <Ribbons t={t} d={0.2} paths={[
        ["M940 1080 C1060 690 1240 760 1330 520 S1500 120 1780 -140", C.wave2, 130],
        ["M1160 1080 C1260 780 1420 820 1520 600 S1660 330 1840 240", C.wave, 95],
        ["M620 -140 C720 120 940 150 1080 -130", C.wave2, 80],
        ["M-160 830 C150 760 340 940 600 1060", C.wave, 90],
      ]} />
      {/* one word per beat, full screen */}
      {FLASH.map(([w, d], i) => {
        const end = i < FLASH.length - 1 ? FLASH[i + 1][1] : LAMBDA;
        if (t < d || t > end + 0.15) return null;
        const s = slam(t, d, 0.3, 1.6);
        return (
          <p key={w} style={abs({ left: 0, right: 0, top: v(20), textAlign: "center", fontWeight: 700, fontSize: v(11), lineHeight: 1,
            ...s, opacity: s.opacity * gone(t, end, 0.12) })}>{w}</p>
        );
      })}
      {/* the λ lands in the middle, then glides right */}
      <div style={abs({ left: v(lx), top: v(ly), width: v(28), height: v(28), borderRadius: "50%", background: C.char, color: C.cream, display: "grid", placeItems: "center",
        fontWeight: 700, fontSize: v(14), lineHeight: 1, opacity: ramp(t, LAMBDA, LAMBDA + 0.15),
        transform: `scale(${ls * (0.4 + 0.6 * ramp(t, LAMBDA, LAMBDA + 0.5, Easing.bezier(0.3, 1.5, 0.5, 1)))}) rotate(${-25 * (1 - ramp(t, LAMBDA, LAMBDA + 0.6, Easing.out(Easing.cubic)))}deg)` })}>λ</div>
      <Star t={t} x={33} y={22} w={3.4} color={C.cream} d={LAMBDA + 0.15} />
      <Star t={t} x={67} y={30} w={2.4} color={C.cream} d={LAMBDA + 0.25} />
      <Star t={t} x={40} y={80} w={2.8} color={C.cream} d={LAMBDA + 0.35} />
      {/* the title assembles on the left as the λ moves away */}
      <div style={abs({ left: v(6), top: v(5), width: v(56) })}>
        <Logo style={{ ...rise(t, KICK) }} />
        <p style={{ margin: `${v(3)}px 0 ${v(1.4)}px`, fontWeight: 700, fontSize: v(2.2), ...rise(t, KICK + 0.15) }}>Cours FYC · ESGI Paris</p>
        {["Programmation", "fonctionnelle", "appliquée au Web"].map((l, i) => (
          <p key={l} style={{ margin: 0, fontWeight: 700, fontSize: v(5.6), lineHeight: 1.06, ...rise(t, GLIDE + 0.4 + i * 0.1, 0.5) }}>{l}</p>
        ))}
        <div style={{ display: "flex", gap: v(1.2), marginTop: v(3) }}>
          {["elm", "res", "ts"].map((l, i) => {
            const p = ramp(t, CHIPS[i], CHIPS[i] + 0.45, Easing.bezier(0.3, 1.6, 0.5, 1));
            return <Chip key={l} lang={l} style={{ opacity: ramp(t, CHIPS[i], CHIPS[i] + 0.1), transform: `translateY(${-v(10) * (1 - p)}px) rotate(${(i - 1) * 6 * (1 - p)}deg)` }} />;
          })}
        </div>
      </div>
      <p style={abs({ left: v(6), bottom: v(4.5), fontSize: v(1.5), ...rise(t, 6.66) })}>Groupe 5IW2</p>
      <Star t={t} x={57} y={17} w={5} color={C.cream} d={CHIPS[2] + 0.2} />
      <Star t={t} x={95} y={82} w={3} color={C.cream} d={KICK} />
      <Star t={t} x={60} y={86} w={2.4} color={C.cream} d={6.66} />
    </Frame>
  );
}

// ---------------------------------------------------------------- 4. Quatre idées (8 bars)
// Each idea gets two bars: its name slams in on the downbeat and, on the right, a small machine shows
// the idea working, one step per beat (E). The ideas push in from the right, one after the other.
const IDEAS = [
  ["Fonctions pures", "Même entrée, même sortie, aucun effet de bord.", null],
  ["Immuabilité", "On copie, on ne modifie pas.", null],
  ["Types somme", "Tous les cas possibles, nommés.", "elm"],
  ["Pattern matching", "Le compilateur vérifie chaque cas.", "res"],
];
const E = [1.11, 1.67, 2.22, 2.78, 3.33];          // beats 2 to 6 of each idea
const OUTB = Easing.bezier(0.2, 1.4, 0.4, 1), SMOOTH = Easing.bezier(0.6, 0, 0.2, 1);
const Pill = ({ children, style }) => (
  <span style={{ position: "absolute", fontFamily: MONO, fontSize: v(1.55), lineHeight: 1, whiteSpace: "pre", padding: `${v(0.7)}px ${v(0.9)}px`,
    borderRadius: v(0.6), background: "#3A342E", color: "#E8E1D6", border: `${v(0.1)}px solid #ffffff22`, ...style }}>{children}</span>
);
const at = (x, y, extra) => ({ left: v(x), top: v(y), ...extra });
const tween = (a, b, p) => a + (b - a) * p;

// 1. a pure function: the same inputs go in twice, the same list comes out twice
function Pure({ k }) {
  const run = (d, y, show) => {
    const go = ramp(k, d, d + 0.4, SMOOTH), o = ramp(k, d + 0.56, d + 0.95, OUTB);
    const vis = ramp(k, show, show + 0.3) * (1 - ramp(k, d + 0.3, d + 0.4));
    return [
      <Pill key={`a${d}`} style={at(tween(1.5, 19, go), tween(13, 16.5, go), { opacity: vis, transform: `scale(${1 - 0.4 * go})` })}>["A","B"]</Pill>,
      <Pill key={`b${d}`} style={at(tween(4, 20, go), tween(19, 18.5, go), { opacity: vis, transform: `scale(${1 - 0.4 * go})` })}>"C"</Pill>,
      <Pill key={`o${d}`} style={at(tween(26, 31.5, o), y, { opacity: ramp(k, d + 0.56, d + 0.7), background: C.peri, color: C.char, border: "none", transform: `scale(${0.6 + 0.4 * o})` })}>["A","B","C"]</Pill>,
    ];
  };
  const box = 1 + 0.08 * Math.max(...[E[0], E[2]].map(d => (k >= d + 0.35 ? Math.max(0, 1 - (k - d - 0.35) / 0.3) : 0)));
  return (
    <>
      <div style={abs(at(2.4, 2.2, { fontFamily: MONO, fontSize: v(1.5), color: C.mute }))}>const ajouter = (taches, t) =&gt; [...taches, t];</div>
      <div style={abs(at(16.5, 13.5, { width: v(13), height: v(9), borderRadius: v(1.2), border: `${v(0.3)}px solid ${C.peri}`, display: "grid", placeItems: "center",
        fontFamily: MONO, fontSize: v(2), color: C.cream, transform: `scale(${box})` }))}>ajouter</div>
      {run(E[0], 12, 0.5)}{run(E[2], 21, E[1])}
      <p style={abs(at(31.5, 27, { fontFamily: SANS, fontWeight: 700, fontSize: v(1.7), color: C.peri, ...slam(k, E[4], 0.3, 1.4), transformOrigin: "left center" }))}>✓ même sortie</p>
    </>
  );
}

// 2. immutability: a copy slides out with its own status; the original stays as it was
function Immutable({ k }) {
  const go = ramp(k, E[0], E[0] + 0.5, SMOOTH), flip = ramp(k, E[1], E[1] + 0.25);
  const card = (label, statut, style, hl) => (
    <div style={abs({ width: v(25), background: "#3A342E", borderRadius: v(1), padding: v(1.4), fontFamily: MONO, fontSize: v(1.5), lineHeight: 1.6, border: `${v(0.1)}px solid #ffffff22`, ...style })}>
      <div style={{ fontFamily: SANS, fontSize: v(1.25), color: C.mute, marginBottom: v(0.5) }}>{label}</div>
      <div>{"{ titre: "}<span style={{ color: C.elm }}>"Cas pratique"</span>,</div>
      <div>{"  statut: "}<span style={{ color: hl ? C.char : C.elm, background: hl ? `rgba(128,154,239,${hl})` : "none", borderRadius: v(0.3), padding: `0 ${v(0.3)}px` }}>{statut}</span>{" }"}</div>
    </div>
  );
  return (
    <>
      <div style={abs(at(2.4, 2.2, { fontFamily: MONO, fontSize: v(1.5), color: C.mute }))}>const faite = {"{ ...tache, statut: "}"faite"{" };"}</div>
      {card("tache", '"active"', at(2.4, 8))}
      {k >= E[0] - 0.05 ? card("faite", flip > 0.5 ? '"faite"' : '"active"', at(tween(2.4, 20.5, go), tween(8, 20, go), { boxShadow: `0 ${v(0.8)}px ${v(2)}px #0006` }), flip > 0.5 ? 1 : 0) : null}
      <p style={abs(at(29, 9.6, { fontFamily: SANS, fontWeight: 700, fontSize: v(1.6), color: C.peri, ...slam(k, E[3], 0.3, 1.4), transformOrigin: "left center" }))}>✓ intacte</p>
    </>
  );
}

// 3. a sum type: its three cases land one per beat, the new one in the accent
function SumType({ k }) {
  const cases = [["= Active", 12.5], ["| Faite", 18.5], ["| Archivee", 24.5]];
  const brace = ramp(k, E[3], E[3] + 0.4, SMOOTH);
  return (
    <>
      <div style={abs(at(3, 5, { fontFamily: MONO, fontSize: v(2.4), color: C.cream }))}><span style={{ color: K }}>type</span> Statut</div>
      {cases.map(([c, y], i) => {
        const p = ramp(k, E[i], E[i] + 0.45, OUTB);
        return <Pill key={c} style={at(5 + 22 * (1 - p), y, { fontSize: v(2), opacity: ramp(k, E[i], E[i] + 0.12),
          ...(i === 2 ? { background: C.peri, color: C.char, border: "none" } : {}) })}>{c}</Pill>;
      })}
      <div style={abs(at(3, 12.5, { width: v(0.4), height: v(17 * brace), background: C.peri, borderRadius: v(0.2) }))} />
      <p style={abs(at(24, 18.6, { fontFamily: SANS, fontWeight: 700, fontSize: v(2), color: C.peri, ...slam(k, E[4], 0.3, 1.4), transformOrigin: "left center" }))}>3 cas, tous nommés</p>
    </>
  );
}

// 4. pattern matching: a value drops in, the match tries each branch on the beat and lands on its own
function Match({ k }) {
  const rows = ['| Active => "Active"', '| Faite => "Faite"', '| Archivee => "Archivée"'];
  const yOf = i => 10.5 + i * 5;
  const pos = k < E[1] ? -1 : k < E[2] ? 0 : k < E[3] ? 1 : 2;
  const slide = pos < 1 ? ramp(k, E[1], E[1] + 0.2) : ramp(k, E[pos + 1], E[pos + 1] + 0.22, SMOOTH);
  const barY = pos <= 0 ? yOf(0) : tween(yOf(pos - 1), yOf(pos), slide);
  const drop = ramp(k, E[0], E[0] + 0.45, OUTB);
  return (
    <>
      {pos >= 0 ? <div style={abs(at(2, barY - 1, { width: v(42), height: v(4.4), borderRadius: v(0.6), opacity: pos < 1 ? slide : 1,
        background: pos === 2 && slide > 0.9 ? "rgba(128,154,239,0.35)" : "rgba(255,255,255,0.08)" }))} /> : null}
      <div style={abs(at(3, 5, { fontFamily: MONO, fontSize: v(1.9), color: C.cream }))}><span style={{ color: K }}>switch</span> statut {"{"}</div>
      {rows.map((r, i) => (
        <div key={r} style={abs(at(3, yOf(i), { fontFamily: MONO, fontSize: v(1.9), color: C.cream, opacity: pos > i && i < 2 ? 0.4 : 1 }))}>{r}</div>
      ))}
      <div style={abs(at(3, 25.5, { fontFamily: MONO, fontSize: v(1.9), color: C.cream }))}>{"}"}</div>
      {[0, 1].map(i => <span key={i} style={abs(at(41.5, yOf(i), { fontFamily: SANS, fontSize: v(1.9), color: C.mute, opacity: pos > i ? 1 : 0 }))}>✗</span>)}
      <span style={abs(at(41.5, yOf(2), { fontFamily: SANS, fontWeight: 700, fontSize: v(1.9), color: C.peri, opacity: pos === 2 && slide > 0.9 ? 1 : 0 }))}>✓</span>
      <Pill style={at(30, tween(-6, 1.4, drop), { opacity: ramp(k, E[0], E[0] + 0.1), background: C.peri, color: C.char, border: "none" })}>Archivee</Pill>
      <p style={abs(at(3, 31, { fontFamily: MONO, fontSize: v(1.9), color: C.cream, ...slam(k, E[4], 0.3, 1.4), transformOrigin: "left center" }))}>→ <span style={{ color: C.elm }}>"Archivée"</span></p>
    </>
  );
}
const MACHINES = [Pure, Immutable, SumType, Match];

export function Scene4({ t, dur = 17.77 }) {
  const step = dur / 4;
  return (
    <Frame bg={C.cream}>
      <Ribbons t={t} paths={[["M1060 -170 C1230 190 1440 140 1780 420", C.pale, 110], ["M-170 860 C150 730 380 960 720 1070", C.pale, 95]]} />
      <div style={abs({ left: v(6), top: v(13.5), display: "flex", gap: v(0.8) })}>
        {IDEAS.map((_, j) => <span key={j} style={{ width: v(1.2), height: v(1.2), borderRadius: "50%", background: t >= j * step ? C.blue : "#29252133", transform: `scale(${1 + 0.4 * (t >= j * step ? Math.max(0, 1 - (t - j * step) / 0.4) : 0)})` }} />)}
      </div>
      {IDEAS.map(([title, line, lang], i) => {
        const d = i * step, k = t - d;
        if (k < -0.05 || (i < 3 && k > step + 0.05)) return null;
        const inn = ramp(k, 0, 0.55, Easing.bezier(0.2, 0.8, 0.2, 1)), out = i < 3 ? ramp(k, step - 0.45, step, Easing.bezier(0.6, 0, 0.8, 0.4)) : 0;
        const M = MACHINES[i];
        return (
          <AbsoluteFill key={title} style={{ opacity: (1 - out) * Math.min(1, inn * 2), transform: `translateX(${v(10) * (1 - inn) - v(10) * out}px)` }}>
            <div style={abs({ left: v(6), top: v(17), width: v(36) })}>
              <p style={{ margin: `0 0 ${v(1.6)}px`, fontWeight: 700, fontSize: v(5), lineHeight: 1.05, color: C.blue, transformOrigin: "left center", ...slam(k, 0.05, 0.34, 1.35) }}>{title}</p>
              <p style={{ margin: 0, fontFamily: SERIF, fontSize: v(2.2), lineHeight: 1.4, ...rise(k, 0.45) }}>{line}</p>
              {lang ? <Chip lang={lang} style={{ marginTop: v(2), ...rise(k, 0.6) }} /> : <div style={{ marginTop: v(2), fontWeight: 500, fontSize: v(1.4), color: "#5C544C", ...rise(k, 0.6) }}>JavaScript</div>}
            </div>
            <div style={abs({ left: v(46), top: v(9.5), width: v(48), height: v(37), background: C.char, color: "#E8E1D6", borderRadius: v(1.4), overflow: "hidden",
              boxShadow: `0 ${v(1)}px ${v(3)}px #29252130` })}>
              <M k={k} />
            </div>
          </AbsoluteFill>
        );
      })}
      <Star t={t} x={93} y={10} w={2.6} color={C.peri} d={0.8} />
      <Star t={t} x={5} y={90} w={2} color={C.peri} d={1.4} />
    </Frame>
  );
}

// ---------------------------------------------------------------- 5. Le parcours (4 bars)
// The Todo List itself travels the course: it hops from chapter to chapter on the beat, the blue
// thread drawing behind it; at Elm, ReScript and TypeScript it puts on that language's chip. Then the
// course's figures count up, one per beat.
const STOPS = [["1", "Les bases", null], ["2", "Elm", "elm"], ["3", "ReScript", "res"], ["4", "TypeScript", "ts"], ["5", "Comparaison", null], ["6", "Cas pratique", null], ["7", "Conclusion", null]];
const cx = i => 98.2 + 196.4 * i;
const PATH = (() => {
  let d = `M${cx(0)} 50`;
  for (let i = 1; i < 7; i++) {
    const a = cx(i - 1), b = cx(i), m = (b - a) / 3, o = i % 2 ? -38 : 38;
    d += ` C${(a + m).toFixed(1)} ${50 + o} ${(b - m).toFixed(1)} ${50 + o} ${b.toFixed(1)} 50`;
  }
  return d;
})();
const LAND = STOPS.map((_, i) => 1.11 + i * 0.555);          // the Todo List lands on stop i
const COUNT = [[14, "vidéos"], [108, "de cours"], [7, "quiz de chapitre"], [40, "questions à l'examen final"]];
const COUNT_AT = [5.55, 6.1, 6.66, 7.22];
const stopX = i => 6 + (i + 0.5) * 88 / 7;                     // centre of stop i, in v
const fmtMin = m => `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, "0")}`;
export function Scene5({ t }) {
  // the stop it last landed on, and how far it is into the hop to the next one
  const last = LAND.reduce((a, d, i) => (t >= d ? i : a), -1);
  const next = Math.min(6, last + 1);
  let x, hop, hp = 0;
  if (last < 0) {                                              // dropping in from above onto stop 1
    const p = ramp(t, 0.55, LAND[0], Easing.in(Easing.quad));
    x = stopX(0); hop = (1 - p) * 12;
  } else if (last < 6) {
    const p = ramp(t, LAND[last] + 0.12, LAND[next], Easing.inOut(Easing.quad));
    x = tween(stopX(last), stopX(next), p); hop = Math.sin(Math.PI * p) * 4.5; hp = p;
  } else { x = stopX(6); hop = 0; }
  const squash = last >= 0 ? Math.max(0, 1 - (t - LAND[last]) / 0.18) : 0;
  const lang = last >= 0 ? STOPS[last][2] : null;
  const threadNow = last < 0 ? 0 : (last + hp) / 6;           // the blue thread follows the Todo List
  return (
    <Frame bg={C.cream}>
      <Ribbons t={t} paths={[["M880 1070 C1100 820 1350 980 1780 740", C.pale, 90]]} />
      <p style={abs({ left: v(6), top: v(5), fontWeight: 700, fontSize: v(3.6), lineHeight: 1.1, margin: 0 })}>
        <span style={{ display: "inline-block", transformOrigin: "left bottom", ...slam(t, 0.1, 0.32, 1.4) }}>Sept chapitres,</span>{" "}
        <span style={{ display: "inline-block", transformOrigin: "left bottom", ...slam(t, 0.55, 0.32, 1.4) }}>un fil rouge : la Todo List.</span>
      </p>
      <div style={abs({ left: v(6), top: v(24), width: v(88), display: "grid", gridTemplateColumns: "repeat(7, minmax(0, 1fr))", textAlign: "center" })}>
        <svg viewBox="0 0 1375 100" preserveAspectRatio="none" style={abs({ left: 0, top: 0, width: "100%", height: v(6.4), overflow: "visible" })}>
          <path d={PATH} pathLength={1} fill="none" stroke={C.pale} strokeWidth={60} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - ramp(t, 0.3, 1.2)} />
          <path d={PATH} pathLength={1} fill="none" stroke={C.blue} strokeWidth={12} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - threadNow} />
        </svg>
        {STOPS.map(([n, label, l], i) => {
          const on = t >= LAND[i], p = ramp(t, LAND[i] - 0.05, LAND[i] + 0.35, Easing.bezier(0.3, 1.6, 0.5, 1));
          return (
            <div key={n} style={{ position: "relative", display: "grid", justifyItems: "center", gap: v(1.2), fontSize: v(1.55), fontWeight: 500 }}>
              <span style={{ width: v(6.4), height: v(6.4), boxSizing: "border-box", borderRadius: "50%", display: "grid", placeItems: "center", fontSize: v(2.4), fontWeight: 700,
                background: on && l ? C[l] : C.white, border: `${v(0.4)}px solid ${on ? C.blue : "#29252133"}`, color: on ? C.char : "#29252155",
                transform: `scale(${0.8 + 0.2 * p})` }}>{n}</span>
              <span style={{ opacity: 0.35 + 0.65 * ramp(t, LAND[i], LAND[i] + 0.2) }}>{label}</span>
            </div>
          );
        })}
        {[1, 2, 3].map(i => <Star key={i} t={t} x={(i + 0.5) / 7 * 100 + 3.6} y={-6} w={2.2} color={C.peri} d={LAND[i] + 0.05} />)}
      </div>
      {/* the traveller: the Todo List card */}
      <div style={abs({ left: v(x), top: v(19.4 - hop), transform: `translateX(-50%) scale(${1 + 0.12 * squash}, ${1 - 0.15 * squash})`, transformOrigin: "center bottom",
        opacity: ramp(t, 0.55, 0.75), display: "flex", alignItems: "center", gap: v(0.6), background: C.white, borderRadius: v(0.8), padding: `${v(0.6)}px ${v(1)}px`,
        boxShadow: `0 ${v(0.5)}px ${v(1.4)}px #29252133`, whiteSpace: "nowrap", fontWeight: 700, fontSize: v(1.4), color: C.blue })}>
        <span style={{ color: C.peri }}>✓</span>Todo List{lang ? <Chip lang={lang} size={1.1} style={{ marginLeft: v(0.3) }} /> : null}
      </div>
      <div style={abs({ left: v(6), top: v(39), display: "flex", gap: v(5) })}>
        {COUNT.map(([n, s], i) => {
          const c = Math.round(n * ramp(t, COUNT_AT[i], COUNT_AT[i] + 0.5, Easing.out(Easing.cubic)));
          return (
            <div key={s} style={{ fontSize: v(1.6), color: "#5C544C", ...rise(t, COUNT_AT[i] - 0.1, 0.4) }}>
              <b style={{ display: "block", fontSize: v(3.8), color: C.char, fontVariantNumeric: "tabular-nums" }}>{i === 1 ? fmtMin(c) : c}</b>{s}
            </div>
          );
        })}
      </div>
    </Frame>
  );
}

// ---------------------------------------------------------------- 6. Six critères (4 bars)
// A quick match: the six criteria flash one every two beats; three bars, one per language in its own
// colour, jump to that criterion's team score (video 5.1 and the poster); the best gets a star.
const CRIT = [["Typage", 5, 5, 4], ["Immuabilité", 5, 4, 2], ["Gestion des erreurs", 5, 4, 3], ["Apprentissage", 2, 3, 4], ["Écosystème", 2, 4, 5], ["Interop. JS / React", 2, 5, 5]];
const CRIT_AT = CRIT.map((_, i) => 1.11 + i * 1.11);
const LANGS = ["elm", "res", "ts"];
export function Scene6({ t }) {
  const ci = CRIT_AT.reduce((a, d, i) => (t >= d ? i : a), -1);
  const height = j => {                                   // bar j, in score points, springing to each new score
    if (ci < 0) return ramp(t, 0.5, 1.0) * 0.6;
    const prev = ci === 0 ? 0.6 : CRIT[ci - 1][j + 1], now = CRIT[ci][j + 1];
    return tween(prev, now, ramp(t, CRIT_AT[ci], CRIT_AT[ci] + 0.4, Easing.bezier(0.25, 1.5, 0.45, 1)));
  };
  const BASE = 46, MAX = 27, BW = 9, X0 = 55;             // in v
  return (
    <Frame bg={C.peri}>
      <Ribbons t={t} paths={[["M990 -170 C1120 160 1330 120 1790 330", C.wave2, 120], ["M-180 900 C200 700 420 980 720 1070", C.wave, 110]]} />
      <p style={abs({ left: v(6), top: v(5), fontWeight: 700, fontSize: v(3.6), transformOrigin: "left bottom", ...slam(t, 0.1, 0.32, 1.4) })}>Six critères pour choisir.</p>
      {/* the criterion, big, one every two beats */}
      {CRIT.map(([name], i) => {
        const d = CRIT_AT[i], end = i < 5 ? CRIT_AT[i + 1] : 99;
        if (t < d || t > end + 0.12) return null;
        const s = slam(t, d, 0.3, 1.35);
        return (
          <div key={name} style={abs({ left: v(6), top: v(19), width: v(42) })}>
            <p style={{ margin: 0, fontWeight: 500, fontSize: v(1.8), color: C.char, opacity: 0.7 }}>{i + 1} / 6</p>
            <p style={{ margin: 0, fontWeight: 700, fontSize: v(5.4), lineHeight: 1.05, transformOrigin: "left center", ...s, opacity: s.opacity * gone(t, end, 0.12) }}>{name}</p>
          </div>
        );
      })}
      {/* the six criteria as a row of marks: done ones filled */}
      <div style={abs({ left: v(6), top: v(36), display: "flex", gap: v(0.8) })}>
        {CRIT.map((_, i) => <span key={i} style={{ width: v(3.2), height: v(0.6), borderRadius: v(0.3), background: i <= ci ? C.char : "#29252133" }} />)}
      </div>
      {/* the three bars */}
      <div style={abs({ left: v(X0 - 2), top: v(BASE), width: v(3 * BW + 2 * 3.5 + 4), height: v(0.3), background: "#29252155" })} />
      {LANGS.map((l, j) => {
        const h = height(j), x = X0 + j * (BW + 3.5);
        const best = ci >= 0 && CRIT[ci][j + 1] === Math.max(...CRIT[ci].slice(1));
        return (
          <React.Fragment key={l}>
            <div style={abs({ left: v(x), top: v(BASE - MAX * h / 5), width: v(BW), height: v(MAX * h / 5), background: C[l], borderRadius: `${v(0.8)}px ${v(0.8)}px 0 0`,
              border: `${v(0.15)}px solid #29252140`, borderBottom: "none", opacity: ramp(t, 0.5, 0.8) })} />
            <p style={abs({ left: v(x), width: v(BW), top: v(BASE - MAX * h / 5 - 5), textAlign: "center", fontWeight: 700, fontSize: v(3.4), color: C.char, opacity: ci >= 0 ? 1 : 0 })}>
              {ci >= 0 ? CRIT[ci][j + 1] : ""}
            </p>
            <div style={abs({ left: v(x), width: v(BW), top: v(BASE + 1.2), textAlign: "center", ...rise(t, 0.5 + j * 0.1) })}><Chip lang={l} size={1.3} /></div>
            {best ? <Star key={`${l}${ci}`} t={t} x={x + BW / 2 + 3.2} y={(BASE - MAX * CRIT[ci][j + 1] / 5 - 4) / 0.5625} w={2.4} color={C.cream} d={CRIT_AT[ci] + 0.25} /> : null}
          </React.Fragment>
        );
      })}
      <p style={abs({ left: v(6), top: v(40), fontSize: v(1.6), color: C.char, ...rise(t, 7.22) })}>Notes d'équipe, pas une mesure.</p>
    </Frame>
  );
}

// ---------------------------------------------------------------- 7. Commencez (4 bars)
// The finale answers the cold open: three new ticks slam in on the beat, true ones this time; they
// clear for the call to action, the team arrives name by name, and the λ lands on the final chord.
const TICKS7 = [["Typé.", 0.55], ["Immuable.", 1.11], ["Vérifié.", 1.67]];
const CTA = [["Commencez", 2.33], ["par le chapitre 1.", 2.78]];
const NAMES = ["Ilia Choumitzky", "Wilson San", "Mohed Abbas", "Iles Asma"];
const PHOTO_KEY = ["ilia", "wilson", "mohed", "iles"];
// team version: one round portrait per member, all given the same duotone (grayscale tinted with
// periwinkle) and ring so four different photos read as one set; initials stand in for a missing photo
// photo: a path, or { src, face: [x %, y %] of the face centre, zoom } to frame the face in the circle
function Portrait({ name, photo, t, d }) {
  const src = typeof photo === "string" ? photo : photo?.src;
  const [fx, fy] = photo?.face || [50, 40], zoom = photo?.zoom || 1;
  const p = ramp(t, d, d + 0.45, Easing.bezier(0.3, 1.6, 0.5, 1));
  const initials = name.split(" ").map(w => w[0]).join("");
  return (
    <div style={{ display: "grid", justifyItems: "center", gap: v(0.9), width: v(11), opacity: ramp(t, d, d + 0.12), transform: `scale(${0.4 + 0.6 * p})` }}>
      <div style={{ position: "relative", width: v(9), height: v(9), borderRadius: "50%", overflow: "hidden", background: "#3A342E", boxShadow: `0 0 0 ${v(0.35)}px ${C.peri}` }}>
        {src ? (
          <>
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "grayscale(1) contrast(1.08) brightness(1.04)",
              transformOrigin: `${fx}% ${fy}%`, transform: `translate(${50 - fx}%, ${50 - fy}%) scale(${zoom})` }} />
            <AbsoluteFill style={{ background: C.peri, mixBlendMode: "multiply", opacity: 0.55 }} />
          </>
        ) : (
          <AbsoluteFill style={{ display: "grid", placeItems: "center", fontWeight: 700, fontSize: v(3), color: C.cream }}>{initials}</AbsoluteFill>
        )}
      </div>
      <span style={{ fontSize: v(1.55), color: "#E8E1D6", whiteSpace: "nowrap" }}>{name}</span>
    </div>
  );
}
const NAME_AT = NAMES.map((_, i) => 3.33 + i * 0.278);
const MENTOR = 4.44, LAMBDA7 = 4.44;
export function Scene7({ t, dur = 8.886, cue }) {
  const team = cue?.team, photos = cue?.photos || {};
  const clear = ramp(t, 2.1, 2.45, Easing.in(Easing.cubic));
  return (
    <Frame bg={C.char}>
      <Ribbons t={t} d={0.4} paths={[["M820 1080 C1050 800 1300 940 1780 610", C.deep, 120], ["M-170 990 C200 870 450 1040 780 1090", C.deep, 90]]} />
      {/* three ticks, like the cold open, that clear upward for the call to action */}
      {t < 2.5 ? TICKS7.map(([w, d], i) => {
        const s = slam(t, d, 0.32, 1.4);
        return (
          <p key={w} style={abs({ left: v(6), top: v(9 + i * 8.5), fontWeight: 700, fontSize: v(6), lineHeight: 1, transformOrigin: "left center",
            opacity: s.opacity * (1 - clear), transform: `${s.transform} translateY(${-v(6) * clear}px)` })}>
            <span style={{ color: C.peri, marginRight: v(1.8) }}>✓</span>{w}
          </p>
        );
      }) : null}
      <Logo style={{ position: "absolute", left: v(6), top: v(5), ...rise(t, 4.9) }} />
      <p style={abs({ left: v(6), top: v(15), fontWeight: 700, fontSize: v(6.4), lineHeight: 1.05, maxWidth: v(62) })}>
        {CTA.map(([w, d]) => <span key={w} style={{ display: "inline-block", marginRight: v(1.6), transformOrigin: "left bottom", ...slam(t, d, 0.34, 1.5) }}>{w}</span>)}
      </p>
      {team ? (
        <div style={abs({ left: v(5), top: v(30.5), display: "flex", gap: v(1.5) })}>
          {NAMES.map((n, i) => <Portrait key={n} name={n} photo={photos[PHOTO_KEY[i]]} t={t} d={NAME_AT[i]} />)}
        </div>
      ) : (
        <p style={abs({ left: v(6), top: v(32.5), fontSize: v(2.1), color: "#E8E1D6", whiteSpace: "nowrap" })}>
          {NAMES.map((n, i) => (
            <span key={n} style={{ display: "inline-block", ...rise(t, NAME_AT[i], 0.4) }}>{n}{i < 3 ? <span style={{ color: C.peri, margin: `0 ${v(0.9)}px` }}>·</span> : null}</span>
          ))}
        </p>
      )}
      <p style={abs({ left: v(6), top: v(team ? 45 : 36.5), fontSize: v(1.7), color: C.peri, ...rise(t, MENTOR + 0.15) })}>Mentor : Amin Nairi · Groupe 5IW2, ESGI Paris</p>
      <div style={abs({ right: v(7), bottom: v(6), width: v(13), height: v(13), borderRadius: "50%", background: C.peri, color: C.char, display: "grid", placeItems: "center",
        fontWeight: 700, fontSize: v(7), lineHeight: 1, opacity: ramp(t, LAMBDA7, LAMBDA7 + 0.12),
        transform: `scale(${0.3 + 0.7 * ramp(t, LAMBDA7, LAMBDA7 + 0.55, Easing.bezier(0.3, 1.6, 0.5, 1))}) rotate(${-30 * (1 - ramp(t, LAMBDA7, LAMBDA7 + 0.7, Easing.out(Easing.cubic)))}deg)` })}>λ</div>
      <Star t={t} x={77} y={60} w={3} color={C.peri} d={LAMBDA7 + 0.15} />
      <Star t={t} x={95} y={58} w={2} color={C.peri} d={LAMBDA7 + 0.3} />
      <Star t={t} x={79} y={95} w={1.8} color={C.peri} d={LAMBDA7 + 0.45} />
      <AbsoluteFill style={{ background: C.char, opacity: ramp(t, dur - 1.8, dur - 0.2), zIndex: 10 }} />
    </Frame>
  );
}

// ---------------------------------------------------------------- sound effects
// Per scene: [time in the scene, sound, volume]. Built from the same timing constants as the
// animations above, so a sound always lands on its own movement. Files: public/audio/trailer/sfx/
// (trailer_sfx.py). The transition whoosh is added by Trailer.jsx on every cut.
// typing: the text appears at `per` s a character, faster than hands, so a key sounds on every third
// character (about 10 a second), nudged a little off the grid and varied in level like real typing;
// a space gets the space bar.
const clicks = (text, d, per, vol) =>
  [...text].map((ch, k) => [k, ch]).filter(([k, ch]) => k % 3 === 0 || ch === " ").map(([k, ch]) =>
    [d + k * per + (((k * 37) % 7) - 3) * 0.006, ch === " " ? "espace" : `clic-${(k * 7) % 4 + 1}`, vol * (ch === " " ? 0.9 : 0.7 + 0.3 * ((k * 5) % 4) / 3)]);
export const SFX = {
  1: (dur, cue) => {
    const ticks = cue?.ticks || [1.5, 2, 2.5], u = cue?.undef ?? 5;
    return [
      ...clicks("$ npm run build && npm run deploy", 0.15, 0.032, 0.38),
      ...ticks.flatMap(d => [[d, "slam", 0.55], [d + 0.02, "tick", 0.35]]),
      [3.0, "pop", 0.45], [3.0, "swish", 0.3], [3.75, "swish", 0.45],
      [4.1, "tick", 0.22], [4.5, "tick", 0.18],
      [u, "thud", 1.0],
      [u + 1.0, "pop", 0.25],
    ];
  },
  2: () => [
    [0.45, "slam", 0.5], [1.11, "slam", 0.5], [1.67, "slam", 0.55],
    [2.2, "swish", 0.25], [2.6, "pop", 0.35],
    ...VERDICT.flatMap(d => [[d, "swish", 0.45], [d + 0.4, "tick", 0.4], [d + 0.35, "etincelle", 0.18]]),
    ...clicks(CODE.ts.fix, FIX, 0.03, 0.32),
    [FIX + 1.1, "slam", 0.45], [FIX + 1.1, "etincelle", 0.3],
  ],
  3: () => [
    ...FLASH.map(([, d]) => [d, "slam", 0.6]),
    [LAMBDA, "carillon", 0.75], [LAMBDA + 0.15, "etincelle", 0.25],
    [GLIDE, "swish", 0.3],
    ...CHIPS.map(d => [d + 0.3, "pop", 0.4]),
    [KICK, "tick", 0.25], [6.66, "etincelle", 0.15],
  ],
  4: dur => [0, 1, 2, 3].flatMap(i => {
    const d = i * (dur / 4);
    const steps = [
      [[E[0], "swish", 0.25], [E[0] + 0.4, "tick", 0.3], [E[0] + 0.6, "pop", 0.35], [E[2], "swish", 0.25], [E[2] + 0.4, "tick", 0.3], [E[2] + 0.6, "pop", 0.35], [E[4], "tick", 0.35]],
      [[E[0], "swish", 0.35], [E[1], "tick", 0.35], [E[3], "tick", 0.3]],
      [[E[0], "pop", 0.35], [E[1], "pop", 0.35], [E[2], "pop", 0.45], [E[3], "swish", 0.2], [E[4], "tick", 0.3]],
      [[E[0], "pop", 0.4], [E[1], "tick", 0.25], [E[2], "tick", 0.25], [E[3], "tick", 0.4], [E[3] + 0.05, "etincelle", 0.2], [E[4], "slam", 0.35]],
    ][i];
    return [[d, "swish", i ? 0.3 : 0], [d + 0.05, "slam", 0.4], ...steps.map(([x, n, vol]) => [d + x, n, vol])];
  }).filter(c => c[2] > 0),
  5: () => [
    [0.1, "slam", 0.4], [0.55, "slam", 0.45], [0.55, "swish", 0.2],
    ...LAND.map((d, i) => [d, i === 0 ? "slam" : "pop", i === 0 ? 0.35 : 0.3]),
    ...[1, 2, 3].map(i => [LAND[i] + 0.05, "etincelle", 0.15]),
    ...COUNT_AT.map(d => [d, "tick", 0.3]),
  ],
  6: () => [[0.1, "slam", 0.4], [0.5, "swish", 0.2], ...CRIT_AT.flatMap(d => [[d, "slam", 0.35], [d, "swish", 0.15], [d + 0.25, "etincelle", 0.12]]), [7.22, "tick", 0.25]],
  7: (dur, cue) => [
    ...TICKS7.flatMap(([, d]) => [[d, "slam", 0.5], [d + 0.02, "tick", 0.3]]),
    [2.1, "swish", 0.3], ...CTA.map(([, d]) => [d, "slam", 0.55]),
    ...NAME_AT.map(d => [d, "pop", cue?.team ? 0.3 : 0.18]),
    [LAMBDA7, "fin", 0.85], [LAMBDA7 + 0.15, "etincelle", 0.2],
  ],
};
