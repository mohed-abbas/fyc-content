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
import { Trailer, total as trailerTotal } from "./trailer/Trailer";

// The trailer. Music: "Soft Ambient Background Music" by HitsLab (Pixabay), one continuous take;
// trailer_music.py builds it and prints these scene lengths (whole bars of the track) and beats.
const BAR = 2.2216;
const TRAILER = {
  music: "audio/trailer/musique-bande-annonce.wav",
  durs: [8, 4 * BAR, 4 * BAR, 8 * BAR, 4 * BAR, 4 * BAR, 4 * BAR],
  cue: { 1: { ticks: [1.335, 1.891, 2.446], undef: 5.223 } },
};
// Same trailer with the team's portraits in the finale. Put the photos in public/equipe/ and name them
// here, with the face centre (% of the image) and a zoom to frame it; without a photo, the initials show.
const TRAILER_EQUIPE = {
  ...TRAILER,
  cue: { ...TRAILER.cue, 7: { team: true, photos: {
    ilia: { src: "equipe/ilia.png", face: [49.5, 25], zoom: 2.25 },
    wilson: { src: "equipe/wilson.png", face: [41, 28], zoom: 1.75 },
    mohed: { src: "equipe/mohed.png", face: [51, 39], zoom: 1.45 },
    iles: { src: "equipe/iles.png", face: [50.5, 41], zoom: 1.9 },
  } } },
};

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
    {[["FYC-0-bande-annonce", TRAILER], ["FYC-0-bande-annonce-equipe", TRAILER_EQUIPE]].map(([id, props]) => (
      <Composition key={id} id={id} component={Trailer} fps={FPS} width={1920} height={1080}
        durationInFrames={Math.round(trailerTotal(props.durs) * FPS)} defaultProps={props} />
    ))}
  </>
);
