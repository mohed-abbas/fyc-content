"""Timeline of a video: how long each slide lasts and when each click fires.

Two sources, one output format (src/data/<video>-timeline.json):
  estimate  from the script alone (parse_script.py JSON): about 130 words a minute, as in the storyboards.
            Used for the silent preview.
  audio     from the recorded voice, one file per slide (audio/<video>/<video>-NN.m4a). Each click fires on
            the first words that follow its [clic] in the script, found with Whisper word timestamps.
            (Written in the next step, once the first recording arrives.)

Output: {"fps": 30, "slides": [{"id", "start", "duration", "clicks": [s, …], "audio": file|null}], "total"}
Times are in seconds from the start of the slide (clicks) or of the video (start).
Usage: python3 timeline.py estimate <script.json> <out.json>
"""
import json, re, sys

WPS = 2.2          # words per second when reading (≈ 130 words a minute)
LEAD = 0.8         # silence before the first word of a slide
CLICK_PAUSE = 1.0  # short pause the reader leaves at a click
GESTE_PAUSE = 2.0  # an action on screen (typing a command, compiling) takes a little longer
TAIL = 1.2         # silence after the last word, before the next slide
# a [clic] on a slide, or a [geste : …] on a live-coding screen: both fire where their words are said
ACTION = r'\[(?:clic|geste\b[^\]]*)\]'


def words(p):
    return len(re.sub(r'\[[^\]]*\]', ' ', p).split())


def estimate(script):
    out, t = [], 0.0
    for s in script["slides"]:
        if s["id"] == 0:
            dur, clicks = float(s["d"]), []
        else:
            pos, clicks = LEAD, []
            for p in s["voice"]:
                # a paragraph can hold several [clic]; each one fires where it stands in the text
                parts = re.split(f"({ACTION})", p)
                pos += words(parts[0]) / WPS
                for mark, part in zip(parts[1::2], parts[2::2]):
                    clicks.append(round(pos, 2))
                    pos += (CLICK_PAUSE if mark == "[clic]" else GESTE_PAUSE) + words(part) / WPS
            dur = round(pos + TAIL, 2)
        out.append({"id": s["id"], "kind": s.get("kind", "slide"), "start": round(t, 2), "duration": dur, "clicks": clicks, "audio": None})
        t += dur
    return {"fps": 30, "source": "estimate", "slides": out, "total": round(t, 2)}


if __name__ == "__main__":
    mode, src, dst = sys.argv[1:4]
    script = json.load(open(src, encoding="utf-8"))
    if mode != "estimate":
        sys.exit("only 'estimate' for now: the audio mode comes with the first recording")
    tl = estimate(script)
    json.dump(tl, open(dst, "w", encoding="utf-8"), indent=1)
    m, s = divmod(round(tl["total"]), 60)
    print(f"{dst}: {len(tl['slides'])} slides, {m}:{s:02d}")
