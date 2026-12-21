// Building blocks of the trailer (bande-annonce): units, entrances, ribbons and stars.
// Everything is driven by `t`, the seconds since the scene started, so every frame renders the same way.
// The look follows the style guide (charte/) and the poster's ribbons and four-point stars (poster/final/).
import React from "react";
import { interpolate, Easing, Img, staticFile } from "remotion";

// 1 v = 1 % of the 1920 px frame width (the storyboard's cqw)
export const v = n => n * 19.2;

export const C = {
  char: "#292521", cream: "#F5EDE1", peri: "#809AEF", blue: "#017AA4", white: "#FFFFFF",
  elm: "#A9DCC4", res: "#F6B8A6", ts: "#F3D27E",
  pale: "#DCE3FB", wave: "#BCCBF3", wave2: "#9DB2F5", deep: "#3A342E", panel: "#1B1816", mute: "#CFC5B8",
};
export const SANS = "Roboto, sans-serif";
export const MONO = "'Roboto Mono', monospace";
export const SERIF = "'Roboto Serif', Georgia, serif";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" };
export const ramp = (t, a, b, ease = Easing.linear) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: ease });

const OUT = Easing.bezier(0.2, 0.7, 0.2, 1);
const POP = Easing.bezier(0.3, 1.5, 0.5, 1);
const SLAM = Easing.bezier(0.2, 1.5, 0.4, 1);

// fade in while rising 1.4 v (the course decks' entrance)
export const rise = (t, d, dur = 0.6) => {
  const p = ramp(t, d, d + dur, OUT);
  return { opacity: p, transform: `translateY(${(1 - p) * v(1.4)}px)` };
};
// grow from small with a little overshoot
export const pop = (t, d, dur = 0.5) => {
  const p = ramp(t, d, d + dur, POP);
  return { opacity: Math.min(1, ramp(t, d, d + dur * 0.4)), transform: `scale(${0.4 + 0.6 * p})` };
};
// land from big, fast (the cold open's ticks and the word undefined)
export const slam = (t, d, dur = 0.32, from = 1.4) => {
  const p = ramp(t, d, d + dur, SLAM);
  return { opacity: Math.min(1, ramp(t, d, d + dur * 0.5)), transform: `scale(${from - (from - 1) * p})` };
};
// fade out from d over dur
export const gone = (t, d, dur = 0.3) => 1 - ramp(t, d, d + dur, Easing.inOut(Easing.ease));

// a code line typed at a steady speed: the visible characters at time t
export const typed = (text, t, d, perChar = 0.032) => text.slice(0, Math.max(0, Math.floor((t - d) / perChar)));

// ---------- ribbons ----------
// paths in a 1600 × 900 box stretched over the frame; each one starts and ends outside the frame and
// stays behind panels, never behind a title. They draw in, then drift slowly for the rest of the scene.
export function Ribbons({ t, paths, d = 0, z = 0 }) {
  const drift = Math.sin(Math.max(0, t - 1.5) / 9 * Math.PI);
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: z }}>
      <g transform={`translate(${-46 * drift} ${26 * drift})`}>
        {paths.map(([p, color, w], i) => (
          <path key={i} d={p} pathLength={1} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round"
            strokeDasharray="1 1" strokeDashoffset={1 - ramp(t, d + i * 0.3, d + i * 0.3 + 2, Easing.bezier(0.5, 0, 0.25, 1))} />
        ))}
      </g>
    </svg>
  );
}

// ---------- stars (the poster's four-point star) ----------
const STAR = "M0,-1 C.26,-.26 .26,-.26 1,0 C.26,.26 .26,.26 0,1 C-.26,.26 -.26,.26 -1,0 C-.26,-.26 -.26,-.26 0,-1Z";
export function Star({ t, x, y, w, color, d }) {
  const p = ramp(t, d, d + 0.7, POP);
  const tw = t > d + 0.7 ? (1 - Math.cos((t - d - 0.7) / 2.8 * Math.PI)) / 2 : 0; // 0 → 1 → 0 every 5.6 s
  const s = p * (1 - 0.28 * tw);
  const r = -90 * (1 - p) + 15 * tw;
  return (
    <svg viewBox="-1.25 -1.25 2.5 2.5" style={{
      position: "absolute", left: `${x}%`, top: `${y}%`, width: v(w), height: v(w), zIndex: 3,
      opacity: ramp(t, d, d + 0.25), transform: `translate(-50%, -50%) scale(${s}) rotate(${r}deg)`,
    }}>
      <path d={STAR} fill={color} stroke={color} strokeWidth={0.14} strokeLinejoin="round" />
    </svg>
  );
}

// ---------- small pieces ----------
const LANG = { elm: "Elm", res: "ReScript", ts: "TypeScript" };
export const Chip = ({ lang, size = 1.5, style }) => (
  <span style={{
    display: "inline-block", borderRadius: v(0.6), padding: `${v(0.35)}px ${v(1)}px`, fontFamily: SANS, fontWeight: 700,
    fontSize: v(size), color: C.char, background: C[lang], border: `${v(0.12)}px solid #29252155`, lineHeight: 1.25, ...style,
  }}>{LANG[lang]}</span>
);

export const Logo = ({ style }) => (
  <Img src={staticFile("esgi-logo.png")} style={{ background: C.white, borderRadius: v(0.9), padding: `${v(0.6)}px ${v(1)}px`, height: v(6.4), ...style }} />
);
