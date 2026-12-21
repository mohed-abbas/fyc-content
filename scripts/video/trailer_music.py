"""Soundtrack of the trailer (bande-annonce): one continuous take of a Pixabay track, set on its bar grid.

Track: "Soft Ambient Background Music" by HitsLab, Pixabay Content License (no attribution required),
https://pixabay.com/music/ambient-soft-ambient-background-music-454933/
Measured (spectral-flux onsets): 108.0 BPM, one bar = 2.2216 s, downbeats at 1.35 + 2.2216 m s,
8-bar phrases at m = 0, 8, 16, 24, 32 (19.12 s: the pads open up).

The trailer plays the track from START, so trailer time T = track time - START: every scene lasts a
whole number of bars (BARS), each cut lands on a downbeat, and the title lands on the phrase start at
19.12 s. No edit inside: the music never stops. A short fade-in at the start, a fade-out under the
fade to charcoal. The scene lengths printed here are copied into src/Root.jsx.

    .venv/bin/python trailer_music.py      # writes public/audio/trailer/musique-bande-annonce.wav
"""
import json, subprocess
from pathlib import Path

DIR = Path(__file__).parent / "public" / "audio" / "trailer"
SRC = DIR / "hitslab-soft-ambient-background-music-454933.mp3"
OUT = DIR / "musique-bande-annonce.wav"
BAR, BEAT, DOWN0 = 2.2216, 2.2216 / 4, 1.35
START = DOWN0 + 4 * BAR - 8.0      # the cut into scene 2 (T = 8 s) falls on bar 4
FIRST = 8.0                        # the cold open: 8 s, from bar 0.4 to bar 4
BARS = [4, 4, 8, 4, 4, 4]          # scenes 2 to 7, in bars
FADE_IN, FADE_OUT = 0.3, 2.0

durs = [FIRST] + [b * BAR for b in BARS]
total = sum(durs)
graph = (f"atrim={START}:{START + total},asetpts=PTS-STARTPTS,afade=t=in:d={FADE_IN},"
         f"afade=t=out:st={total - FADE_OUT}:d={FADE_OUT}")
meas = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(SRC), "-af",
                       graph + ",loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                      capture_output=True, text=True).stderr
m = json.loads(meas[meas.rindex("{"):meas.rindex("}") + 1])
norm = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
        f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(SRC), "-af", graph + "," + norm + ",aresample=48000",
                "-ac", "2", str(OUT)], check=True)

beats = [round(DOWN0 + k * BEAT - START, 3) for k in range(40) if 0 < DOWN0 + k * BEAT - START < 8]
print(f"{OUT.name}: {total:.3f} s from track {START:.3f} s")
print("scene lengths:", [round(d, 4) for d in durs])
print("beats in the cold open:", beats)
