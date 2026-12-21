// The course trailer (bande-annonce): seven scenes, music only, every word on screen.
// Storyboard: the "Course trailer storyboard" page. Scene lengths are props: whole bars of the music
// (see trailer_music.py), so every cut lands on a downbeat.
// Transition: on each cut the next scene slides in behind a curved edge that sweeps from right to left
// in two beats, with the poster's ribbon riding the edge; both scenes drift a little (parallax).
import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { loadFont as loadRoboto } from "@remotion/google-fonts/Roboto";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";
import { loadFont as loadSerif } from "@remotion/google-fonts/RobotoSerif";
import { C } from "./motif";
import { Scene1, Scene2, Scene3, Scene4, Scene5, Scene6, Scene7, SFX } from "./scenes";

loadRoboto("normal", { weights: ["400", "500", "700"], subsets: ["latin", "latin-ext"] });
loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin", "latin-ext"] });
loadSerif("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });

// min: shortest length the scene's animation needs
export const SCENES = [
  { C: Scene1, name: "1 · Le cas oublié", min: 7.5 },
  { C: Scene2, name: "2 · Trois compilateurs", min: 8.5 },
  { C: Scene3, name: "3 · Le titre", min: 5 },
  { C: Scene4, name: "4 · Quatre idées", min: 12 },
  { C: Scene5, name: "5 · Le parcours", min: 7 },
  { C: Scene6, name: "6 · Six critères", min: 5 },
  { C: Scene7, name: "7 · Commencez", min: 7 },
];
export const total = durs => durs.reduce((a, d) => a + d, 0);

const MUSIC_GAIN = 0.6, SFX_GAIN = 1;     // the bed sits about 4.5 dB under its full level
const bedDip = (t, u) => interpolate(t, [u - 0.08, u + 0.05, u + 1.6, u + 2.8], [1, 0.3, 0.3, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const W = 2.2216 / 2;                         // transition length: two beats of the music
const ease = p => (p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2);
const A = 170;                                // bulge of the curved edge, px
const edgeX = p => 2120 - p * 2340;           // from off the right edge to off the left edge
const curve = e => `M ${e + A} -40 C ${e - A} 360 ${e + A} 720 ${e} 1120`;

function Edge({ p }) {
  const e = edgeX(p);
  return (
    <svg viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 20, overflow: "visible" }}>
      <path d={curve(e)} fill="none" stroke={C.pale} strokeWidth={46} strokeLinecap="round" />
      <path d={curve(e + 26)} fill="none" stroke={C.peri} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
}

function SceneAt({ scene, dur, cue, first, last }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const pin = first ? 1 : ease(Math.min(1, t / W));                 // this scene coming in
  const pout = last ? 0 : ease(Math.max(0, Math.min(1, (t - dur) / W))); // the next one covering it
  const clip = pin < 1 ? `path('${curve(edgeX(pin))} L 2400 1120 L 2400 -40 Z')` : undefined;
  return (
    <AbsoluteFill style={{ clipPath: clip, zIndex: pin < 1 ? 2 : 1 }}>
      <AbsoluteFill style={{ transform: `translateX(${(1 - pin) * 90 - pout * 60}px)` }}>
        <scene.C t={t} dur={dur} cue={cue} />
      </AbsoluteFill>
      {pin < 1 ? <Edge p={pin} /> : null}
    </AbsoluteFill>
  );
}

// durs: the seven scene lengths in seconds; cue: per-scene timing from the music (ticks, undefined)
export const Trailer = ({ music, durs, cue = {} }) => {
  const { fps } = useVideoConfig();
  let t0 = 0;
  const parts = SCENES.map((s, i) => {
    if (durs[i] < s.min) throw new Error(`${s.name}: ${durs[i]} s is shorter than its animation (${s.min} s)`);
    const p = { s, i, t0, dur: durs[i] };
    t0 += durs[i];
    return p;
  });
  const n = parts.length;
  return (
    <AbsoluteFill style={{ background: C.char }}>
      {parts.map(({ s, i, t0, dur }) => (
        <Sequence key={i} name={s.name} from={Math.round(t0 * fps)} durationInFrames={Math.round((dur + (i < n - 1 ? W : 0)) * fps)}>
          <SceneAt scene={s} dur={dur} cue={cue[i + 1]} first={i === 0} last={i === n - 1} />
        </Sequence>
      ))}
      {/* sound effects: each scene's cues, plus a whoosh on every cut */}
      {parts.flatMap(({ i, t0, dur }) => [
        ...(i > 0 ? [[0, "whoosh", 0.5]] : []),
        ...(SFX[i + 1] ? SFX[i + 1](dur, cue[i + 1]) : []),
      ].map(([t, name, vol], k) => (
        <Sequence key={`sfx${i}-${k}`} name={`♪ ${name}`} from={Math.round((t0 + t) * fps)} durationInFrames={6 * fps}>
          <Audio src={staticFile(`audio/trailer/sfx/${name}.wav`)} volume={vol * SFX_GAIN} />
        </Sequence>
      )))}
      {/* the music, a quiet bed under the effects; it dips (never stops) on « undefined » */}
      {music ? <Audio src={staticFile(music)} volume={f => MUSIC_GAIN * bedDip(f / fps, cue[1]?.undef ?? 5)} /> : null}
    </AbsoluteFill>
  );
};
