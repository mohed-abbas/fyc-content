"""French subtitles (.vtt and .srt) for a synced video.

The words come from the script (right spelling, names, code words); their timing comes from what
Whisper heard, aligned on the script by sync.align. A run of script words with nothing heard in its
place was not said (a skipped phrase) and is left out, so the subtitles follow the recording.

Run after sync.py:
  .venv/bin/python subtitles.py 3.1 ../../membres/C-mohed/build/3.1.json ../../membres/C-mohed/videos/3.1-rescript
"""
import json
import os
import re
import sys

from sync import align, norm

MAX_LINE, MAX_CHARS, MAX_DUR, MIN_DUR, GAP = 42, 84, 6.0, 1.0, 0.08


def script_tokens(voice):
    """display words of the slide's script, punctuation kept on the word before it"""
    out = []
    for p in voice:
        for t in re.sub(r"`?\[[^\]]*\]`?", " ", p).split():
            if norm(t):
                out.append(t)
            elif out:                      # « : », « ; », « ? » written with a space before them
                out[-1] += "\u00a0" + t
    return out


def timed_words(voice, ws, dropped):
    toks = script_tokens(voice)
    pair = align([norm(t) for t in toks], [norm(w["w"]) for w in ws])
    out, k = [], 0
    while k < len(toks):
        if k in pair:
            w = ws[pair[k]]
            out.append([toks[k], w["s"], w["e"]])
            k += 1
            continue
        # a run of script words Whisper did not match: give it the time of the heard words in between
        e = k
        while e < len(toks) and e not in pair:
            e += 1
        lo = pair[k - 1] + 1 if k else 0
        hi = pair[e] if e < len(toks) else len(ws)
        if hi > lo:                         # something was said there, misheard: spread the run over it
            s0, s1 = ws[lo]["s"], ws[hi - 1]["e"]
            step = (s1 - s0) / (e - k)
            out += [[toks[i], s0 + (i - k) * step, s0 + (i - k + 1) * step] for i in range(k, e)]
        elif e - k >= 2:   # nothing said there: the phrase was skipped
            nxt = toks[e] if e < len(toks) else ""
            if out and out[-1][0].endswith(",") and nxt[:1].isupper() and nxt.lower() in LOWER_OK:
                toks[e] = nxt.lower()                  # « ligne, | c'est le pipe. | Elle passe » → « ligne, elle passe »
            dropped.append(" ".join(toks[k:e]))
        else:                               # a word or two Whisper merged into its neighbours: squeeze them in
            s0 = out[-1][2] if out else (ws[0]["s"] if ws else 0)
            s1 = ws[pair[e]]["s"] if e < len(toks) else s0 + 0.3 * (e - k)
            step = max(s1 - s0, 0.01) / (e - k)
            out += [[toks[i], s0 + (i - k) * step, s0 + (i - k + 1) * step] for i in range(k, e)]
        k = e
    return out


LOWER_OK = {"elle", "il", "on", "le", "la", "les", "et", "ce", "c'est", "un", "une"}
WEAK = {"le", "la", "les", "l'", "un", "une", "de", "du", "des", "d'", "en", "et", "à", "au", "aux", "ce", "qui",
        "que", "qu'", "on", "il", "elle", "son", "sa", "ses", "leur", "leurs", "pour", "avec", "dans", "par", "sur",
        "plus", "pas", "ne", "n'", "se", "s'", "est"}



def weak(word):
    return word.lower().strip(",.;:!?\u00a0") in WEAK


def cues(words):
    """group words into cues of at most two lines: a cue ends at the end of a sentence, at a pause,
    or, when it gets too long, after a comma or before a small word (never « … lisible. La | même année »)"""
    res, cur = [], []

    def flush(n=None):
        n = len(cur) if n is None else n
        if n:
            part = cur[:n]
            res.append([part[0][1], part[-1][2], " ".join(w[0] for w in part)])
            del cur[:n]

    def cut_point():
        """where to end the cue that is getting too long: after the last comma or sentence end in its
        second half, else before the trailing small words"""
        for i in range(len(cur) - 1, len(cur) // 2 - 1, -1):
            if cur[i][0].endswith((",", ";", ".", ":", "?", "!")):
                return i + 1
        n = len(cur)
        while n > 1 and weak(cur[n - 1][0]):
            n -= 1
        return n

    for i, w in enumerate(words):
        if cur:
            text = " ".join(x[0] for x in cur + [w])
            if w[1] - cur[-1][2] > 0.7:
                flush()
            elif len(text) > MAX_CHARS or w[2] - cur[0][1] > MAX_DUR:
                flush(cut_point())
        cur.append(w)
        text = " ".join(x[0] for x in cur)
        if w[0].endswith((".", "?", "!")) and len(text) >= 12:
            flush()
    flush()
    return res


def two_lines(text):
    """split a cue into two balanced lines, preferably after a comma, never ending a line on a small word"""
    if len(text) <= MAX_LINE:
        return text
    words = text.split(" ")

    def cost(i):
        a, b = " ".join(words[:i]), " ".join(words[i:])
        c = abs(len(a) - len(b)) + (60 if max(len(a), len(b)) > MAX_LINE + 4 else 0)
        c -= 8 if a.endswith((",", ";", ":", ".")) else 0
        c += 10 if weak(words[i - 1]) else 0
        return c
    best = min(range(1, len(words)), key=cost)
    return " ".join(words[:best]) + "\n" + " ".join(words[best:])


def stamp(t, sep):
    h, m, s = int(t // 3600), int(t % 3600 // 60), t % 60
    return f"{h:02d}:{m:02d}:{int(s):02d}{sep}{int(round((s - int(s)) * 1000)):03d}"


def main(video, script_json, out_base):
    here = os.path.dirname(os.path.abspath(__file__))
    script = json.load(open(script_json, encoding="utf-8"))
    tl = json.load(open(os.path.join(here, "src", "data", f"{video}-timeline.json"), encoding="utf-8"))
    audio_dir = os.path.join(here, "public", "audio", video)
    allc, dropped = [], []
    for slide, tm in zip(script["slides"], tl["slides"]):
        if not tm.get("audio"):
            continue
        ws = json.load(open(os.path.join(audio_dir, tm["audio"].replace(".wav", ".words.json")), encoding="utf-8"))
        for s, e, txt in cues(timed_words(slide["voice"], ws, dropped)):
            allc.append([tm["start"] + s, tm["start"] + e, txt])
    # readable timing: at least MIN_DUR on screen, never overlapping the next cue
    for i, c in enumerate(allc):
        nxt = allc[i + 1][0] - GAP if i + 1 < len(allc) else c[1] + 2
        c[1] = min(max(c[1] + 0.3, c[0] + MIN_DUR), nxt)
    vtt = ["WEBVTT", "Language: fr", ""]
    srt = []
    for i, (s, e, txt) in enumerate(allc, 1):
        vtt += [f"{stamp(s, '.')} --> {stamp(e, '.')}", two_lines(txt), ""]
        srt += [str(i), f"{stamp(s, ',')} --> {stamp(e, ',')}", two_lines(txt), ""]
    open(out_base + ".vtt", "w", encoding="utf-8").write("\n".join(vtt))
    open(out_base + ".srt", "w", encoding="utf-8").write("\n".join(srt))
    print(f"{len(allc)} sous-titres → {out_base}.vtt, {out_base}.srt")
    for d in dropped:
        print(f"  non dit, retiré des sous-titres : « {d} »")


if __name__ == "__main__":
    main(*sys.argv[1:4])
