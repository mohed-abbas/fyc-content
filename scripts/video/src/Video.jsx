// A whole video: the slides one after the other, timed by the timeline (estimate or recorded voice).
import React from "react";
import { AbsoluteFill, Sequence, Audio, staticFile, useCurrentFrame, useVideoConfig, interpolate } from "remotion";
import { loadFont as loadRoboto } from "@remotion/google-fonts/Roboto";
import { loadFont as loadMono } from "@remotion/google-fonts/RobotoMono";
import { Slide } from "./Slide";
import { Ecran } from "./Ecran";
import { Insert } from "./Insert";

loadRoboto("normal", { weights: ["400", "700"], subsets: ["latin", "latin-ext"] });
loadMono("normal", { weights: ["400"], subsets: ["latin", "latin-ext"] });

const OVER = 8; // frames: each slide fades in over the end of the previous one

// title card: its elements arrive from top to bottom during the first second
const titleIntro = it => (it.type === "image" && it.y === 0 ? null : 0.15 + (it.y / 720) * 0.9);

function SlideAt({ slide, timing, first }) {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const opacity = first ? 1 : interpolate(frame, [0, OVER], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity }}>
      <Slide slide={slide} t={frame / fps} clicks={timing.clicks} intro={timing.id === 0 ? titleIntro : null} scale={width / 1280} />
    </AbsoluteFill>
  );
}

// a live-coding screen of the script ("écran") takes the place of its hidden placeholder slide
function EcranAt({ tm, live, first }) {
  const frame = useCurrentFrame();
  const opacity = first ? 1 : interpolate(frame, [0, OVER], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity }}>
      {live.inserts ? (
        <Insert ins={live.inserts[tm.id]} beats={[0, ...tm.clicks]} duration={tm.duration} video={live.video} id={tm.id} />
      ) : (
        <Ecran screen={live.screens[tm.id]} beats={[0, ...tm.clicks]} duration={tm.duration} video={live.video} number={tm.id}
          terminal={live.terminal} consoleLines={live.consoleLines} />
      )}
    </AbsoluteFill>
  );
}

export const FycVideo = ({ scenes, timeline, audioDir, live }) => {
  const { fps } = useVideoConfig();
  const shown = scenes.slides.filter(s => !s.hidden);
  let k = 0; // index among the shown slides
  return (
    <AbsoluteFill style={{ background: "#F5EDE1" }}>
      {timeline.slides.map((tm, i) => {
        const from = Math.round(tm.start * fps);
        const len = Math.round(tm.duration * fps);
        return (
          <Sequence key={tm.id} from={from} durationInFrames={len + (i < timeline.slides.length - 1 ? OVER : 0)} name={`Diapositive ${tm.id}`}>
            {tm.kind === "ecran" ? <EcranAt tm={tm} live={live} first={i === 0} /> : <SlideAt slide={shown[k++]} timing={tm} first={i === 0} />}
            {tm.audio ? <Audio src={staticFile(`${audioDir}/${tm.audio}`)} /> : null}
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
