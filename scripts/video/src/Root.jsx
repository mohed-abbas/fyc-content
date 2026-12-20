import React from "react";
import { Composition } from "remotion";
import { FycVideo } from "./Video";
import scenes31 from "./data/3.1.json";
import timeline31 from "./data/3.1-timeline.json";
import scenes32 from "./data/3.2.json";
import timeline32 from "./data/3.2-timeline.json";
import fichiers32 from "./data/3.2-fichiers.json";
import { screens as screens32, TERMINAL as terminal32, CONSOLE as console32 } from "./ecrans/3.2.mjs";
import scenes51 from "./data/5.1.json";
import timeline51 from "./data/5.1-timeline.json";
import { INSERTS as inserts51 } from "./ecrans/5.1.mjs";

const FPS = 30;
const videos = [
  { id: "FYC-3-1-rescript", scenes: scenes31, timeline: timeline31, audioDir: "audio/3.1" },
  { id: "FYC-3-2-todo-rescript", scenes: scenes32, timeline: timeline32, audioDir: "audio/3.2",
    live: { video: "3.2", screens: screens32(fichiers32), terminal: terminal32, consoleLines: console32 } },
  { id: "FYC-5-1-comparaison", scenes: scenes51, timeline: timeline51, audioDir: "audio/5.1",
    live: { video: "5.1", inserts: inserts51 } },
];

export const Root = () => (
  <>
    {videos.map(v => (
      <Composition key={v.id} id={v.id} component={FycVideo} fps={FPS} width={1920} height={1080}
        durationInFrames={Math.ceil(v.timeline.total * FPS)}
        defaultProps={{ scenes: v.scenes, timeline: v.timeline, audioDir: v.audioDir, live: v.live }} />
    ))}
  </>
);
