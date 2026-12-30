// One slide, drawn from the scene data that export-scenes.js recorded from the deck.
// Everything is laid out in the deck's own 1280 × 720 frame, then scaled to the video size.
import React from "react";
import { Img, staticFile, interpolate, Easing } from "remotion";

const FADE = 0.35;      // seconds, same fade as the PowerPoint builds (animate.py)
const STEP = 1.1;       // seconds between the steps of one click (animate.py STEP_MS)
const RISE = 6;         // px the element rises while it fades in
const PT = 0.75;        // pptxgenjs sizes are in points: px = pt / 0.75
const LINE = 1.2;       // line pitch of Roboto in PowerPoint, in em (before lineSpacingMultiple)

const hex = c => (c ? `#${c}` : "transparent");
// PowerPoint: radius = rectRadius inches, capped at half the shorter side
const radius = it => (it.radius ? Math.min(it.radius * 96, Math.min(it.w, it.h) / 2) : 0);

// visibility of an element revealed on click `it.click`, step `it.step`
export function reveal(it, t, clicks, intro) {
  let at;
  if (it.click === 0) at = intro ? intro(it) : null;
  else at = clicks[it.click - 1] == null ? Infinity : clicks[it.click - 1] + (it.step - 1) * STEP;
  if (at == null) return { opacity: 1, dy: 0 };
  const p = interpolate(t, [at, at + FADE], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  return { opacity: p, dy: (1 - p) * RISE };
}

function Runs({ it }) {
  const out = [];
  it.runs.forEach((r, i) => {
    const style = {};
    if (r.bold != null) style.fontWeight = r.bold ? 700 : 400;
    if (r.color) style.color = hex(r.color);
    if (r.font) style.fontFamily = font(r.font);
    if (r.size) style.fontSize = r.size / PT;
    out.push(<span key={i} style={style}>{r.text}</span>);
    if (r.breakLine) out.push(<br key={`b${i}`} />);
  });
  return out;
}

const font = f => (f === "Roboto Mono" ? "'Roboto Mono', monospace" : "Roboto, sans-serif");

function Text({ it }) {
  const filled = it.shape === "roundRect" && it.fill;
  return (
    <div style={{
      position: "absolute", left: it.x, top: it.y, width: it.w, height: it.h,
      display: "flex", flexDirection: "column",
      justifyContent: it.valign === "middle" ? "center" : it.valign === "bottom" ? "flex-end" : "flex-start",
      background: filled ? hex(it.fill) : undefined, borderRadius: radius(it),
      border: it.line ? `${(it.lineWidth || 1) / PT}px solid ${hex(it.line)}` : undefined, boxSizing: "border-box",
    }}>
      <div style={{
        fontFamily: font(it.font), fontSize: (it.size || 15) / PT, fontWeight: it.bold ? 700 : 400,
        color: hex(it.color || "292521"), textAlign: it.align, lineHeight: LINE * it.lineSpacing,
        letterSpacing: it.charSpacing ? it.charSpacing / PT : undefined,
        whiteSpace: "pre-wrap", overflowWrap: "break-word",
      }}>
        <Runs it={it} />
      </div>
    </div>
  );
}

function Shape({ it }) {
  const common = { position: "absolute", left: it.x, top: it.y, width: it.w, height: it.h, boxSizing: "border-box" };
  const border = it.line ? `${(it.lineWidth || 1) / PT}px ${it.dash === "dash" ? "dashed" : "solid"} ${hex(it.line)}` : undefined;
  if (it.type === "ellipse") return <div style={{ ...common, borderRadius: "50%", background: hex(it.fill), border }} />;
  if (it.type === "rect" || it.type === "roundRect")
    return <div style={{ ...common, borderRadius: it.type === "roundRect" ? radius(it) : 0, background: hex(it.fill), opacity: it.alpha ? 1 - it.alpha / 100 : 1, border }} />;
  if (it.type === "line") {
    const x1 = it.flipH ? it.w : 0, y1 = it.flipV ? it.h : 0, x2 = it.flipH ? 0 : it.w, y2 = it.flipV ? 0 : it.h;
    const lw = (it.lineWidth || 1) / PT;
    // arrow head as PowerPoint draws it (medium triangle, about 3 line widths), its tip on the end point
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
    const head = it.arrow ? Math.min(Math.max(3 * lw, 11), len / 2) : 0, bx = x2 - ux * head, by = y2 - uy * head, hw = head / 2;
    const tip = [[x2, y2], [bx - uy * hw, by + ux * hw], [bx + uy * hw, by - ux * hw]].map(([x, y]) => `${x + 10},${y + 10}`).join(" ");
    return (
      <svg style={{ position: "absolute", left: it.x - 10, top: it.y - 10, overflow: "visible" }} width={it.w + 20} height={it.h + 20}>
        <line x1={x1 + 10} y1={y1 + 10} x2={(head ? bx : x2) + 10} y2={(head ? by : y2) + 10} stroke={hex(it.line)} strokeWidth={lw} strokeLinecap={head ? "butt" : "round"} />
        {head ? <polygon points={tip} fill={hex(it.line)} /> : null}
      </svg>
    );
  }
  return null;
}

export function Item({ it }) {
  if (it.type === "text") return <Text it={it} />;
  if (it.type === "image")
    return <Img src={staticFile(it.src)} style={{ position: "absolute", left: it.x, top: it.y, width: it.w, height: it.h }} />;
  return <Shape it={it} />;
}

// t: seconds since the slide started; clicks: click times in seconds; intro: optional entrance for click-0 items
export function Slide({ slide, t, clicks, intro, scale }) {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", background: hex(slide.background) }}>
      <div style={{ position: "absolute", width: 1280, height: 720, transform: `scale(${scale})`, transformOrigin: "0 0" }}>
        {slide.items.map((it, i) => {
          const { opacity, dy } = reveal(it, t, clicks, intro);
          if (opacity <= 0) return null;
          return (
            <div key={i} style={{ position: "absolute", inset: 0, opacity, transform: dy ? `translateY(${dy}px)` : undefined }}>
              <Item it={it} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
