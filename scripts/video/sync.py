"""Fit a video to the recorded voice: clean audio, click times, report of hesitations.

For each slide NN that has a recording public/audio/<video>/<video>-NN.* (m4a, aifc, wav…):
  1. clean   high-pass 80 Hz, light denoise, loudness -16 LUFS (web video), silence trimmed to
             0.4 s at the start and 0.6 s at the end → public/audio/<video>/prep/<video>-NN.wav
  2. words   faster-whisper (local, model "small") gives each word with its time. Its spelling of
             names is often wrong (OCaml → "Okamal"): it is only used to find where things are said.
  3. clicks  each [clic] of the script fires where its first words are said: the word is found
             by fuzzy match, then snapped to the end of the silence just before it (more precise
             than Whisper's word start), minus 0.25 s so the element is there as the word begins.
  4. report  voiced stretches with no recognised word (often "euh", a restart) and long pauses
             inside a sentence, with their times, so the reader knows what to redo.
Slides without a recording keep their estimated timing. Output: src/data/<video>-timeline.json
(same format as timeline.py estimate) and build/<video>-rapport-voix.md.

Usage: .venv/bin/python sync.py <video> <script.json from parse_script.py>
"""
import difflib, glob, json, os, re, subprocess, sys, unicodedata
import numpy as np

import timeline as est

HERE = os.path.dirname(os.path.abspath(__file__))
LEAD, TAIL, CLICK_EARLY = 0.4, 0.6, 0.25


def run(*cmd):
    return subprocess.run(cmd, capture_output=True, text=True, check=True)


def noise_floor(path):
    """level of the quietest 20 ms frames (the room noise between words), in dB"""
    err = subprocess.run(["ffmpeg", "-nostdin", "-i", path, "-af", "highpass=f=80,astats=metadata=1:reset=1,"
                          "ametadata=print:key=lavfi.astats.Overall.RMS_level", "-f", "null", "-"], capture_output=True, text=True).stderr
    lv = sorted(float(x) for x in re.findall(r"RMS_level=(-?[\d.]+)", err))
    return lv[len(lv) // 20] if lv else -80.0   # 5th percentile


# videos recorded with a low hum (fan, under 300 Hz) as loud as a soft vowel: the ordinary gate takes it for voice
HUM = {"2.1", "2.2", "6.1"}


def hum_gate(src):
    """gate that listens only above 400 Hz, where there is voice but no hum: the pauses drop by 24 dB.
    The sound is delayed by 30 ms behind the signal that opens the gate, so no first consonant is clipped."""
    key = subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", src, "-af", "highpass=f=400,highpass=f=400", "-ac", "1", "-ar", "16000",
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(key, np.float32)
    n = len(x) // 800
    db = 20 * np.log10(np.sqrt(np.mean(x[:n * 800].reshape(n, 800) ** 2, axis=1)) + 1e-7)
    quiet, voice = np.percentile(db, 15), np.percentile(db, 80)
    level = 10 ** ((quiet + 0.35 * (voice - quiet)) / 20)
    return (f"asplit[s][k];[k]highpass=f=400,highpass=f=400[k];[s]adelay=30[s];"
            f"[s][k]sidechaingate=threshold={level:.6f}:ratio=6:range=0.06:attack=4:release=280:knee=2:detection=rms,")


def tighten(path, before=0.5, after=0.9):
    """keep 0.5 s before the first sustained sound and 0.9 s after the last one (a breath or a mouse click,
    under 0.15 s or 17 dB below the voice, does not count: silenceremove stops at them)"""
    x = load16k(path)
    n = len(x) // 800
    loud = np.where(20 * np.log10(np.sqrt(np.mean(x[:n * 800].reshape(n, 800) ** 2, axis=1)) + 1e-9) > -32)[0]
    runs = [r for r in np.split(loud, np.where(np.diff(loud) > 6)[0] + 1) if len(r) >= 3]
    a, b = max(0.0, runs[0][0] * 0.05 - before), min(len(x) / 16000, (runs[-1][-1] + 1) * 0.05 + after)
    tmp = path + ".tmp.wav"
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", path, "-af", f"atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS", tmp)
    os.replace(tmp, path)


def clean(src, dst):
    """denoise, lower the pauses, trim, then a fixed gain to -16 LUFS (no dynamic levelling:
    it would lift the room noise in every pause)"""
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    floor = noise_floor(src)
    nf = max(-70, min(-25, round(floor + 11)))                 # afftdn works best with nf a bit above the real floor
    gate = 10 ** ((floor + 14) / 20)                            # pauses: below about 14 dB over the room noise
    trim = f"silenceremove=start_periods=1:start_threshold={max(-60, round(floor + 10))}dB:start_silence=0.05"
    pre = (f"highpass=f=80,afftdn=nr=25:nf={nf},"
           f"{hum_gate(src) if os.path.basename(dst)[:3] in HUM else ''}"
           f"agate=threshold={gate:.6f}:ratio=3:range=0.12:attack=8:release=250:knee=3,"
           f"{trim},areverse,{trim},areverse")
    tmp = dst + ".tmp.wav"
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", src, "-af", pre, "-ar", "48000", "-ac", "1", "-c:a", "pcm_f32le", tmp)
    gain = -16.0 - loudness(tmp)
    post = f"volume={gain:.2f}dB,alimiter=limit=0.84:level=false,adelay={int(LEAD * 1000)},apad=pad_dur={TAIL}"
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-i", tmp, "-af", post, "-ar", "48000", "-ac", "1", dst)
    os.remove(tmp)
    if os.path.basename(dst)[:3] in HUM:
        tighten(dst)
    return float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst).stdout)


def loudness(path):
    err = subprocess.run(["ffmpeg", "-nostdin", "-i", path, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", err)
    return float(m[-1]) if m else 0.0


def silences(path, db=-42, d=0.35):
    err = subprocess.run(["ffmpeg", "-nostdin", "-i", path, "-af", f"silencedetect=n={db}dB:d={d}", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    en = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    return list(zip(st, en))


_model = None
# words whisper should expect (names it would otherwise misspell)
PROMPT = "Euh, alors... ReScript, OCaml, BuckleScript, Reason, Inria, JavaScript."
PROMPTS = {"3.2": PROMPT + " Taches.res, App.res, reducteur, useReducer, useState, Basculer, Supprimer, Archivee, "
           "Array.map, Array.filter, Match_failure, rescript.json, Pastille.jsx, binding, Vite.",
           "5.1": PROMPT + " Elm, ReScript, TypeScript, Maybe, option, Result, null, any, NaN, parseInt, String.toInt, "
           "Int.fromString, Playground, TypeError, Archivée, elm make, npx rescript, npx tsc, TS2366, strict, "
           "immuabilité, interopérabilité, écosystème, React, npm, bindings, OCaml, JSX.",
           "2.1": "Euh, alors... Elm, The Elm Architecture, Model, Msg, update, view, Html Msg, SaisieModifiee, Ajouter, "
           "runtime, Browser.sandbox, Browser.element, Cmd, DOM, onInput, onSubmit, Redux, store, reducer, React, MISSING PATTERNS.",
           "2.2": "Euh, alors... Elm, Main.elm, Model, Msg, update, view, elm make, Basculer, Supprimer, ChangerFiltre, Filtre, "
           "Archivee, basculerSi, visible, libelle, List.map, List.filter, onClick, case, MISSING PATTERNS.",
           "6.1": "Euh, alors... Elm, ReScript, Main.elm, Taches.res, App.res, outils.js, Archiver, Restaurer, modifierStatut, "
           "peutAjouter, String.trim, resume, pluraliser, binding, external, rescript.json, npx rescript, Vite, reducteur, Array.push."}
def words(path):
    global _model
    from faster_whisper import WhisperModel
    _model = _model or WhisperModel("small", device="cpu", compute_type="int8")
    audio = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                         capture_output=True, check=True).stdout, np.float32)
    segs, _ = _model.transcribe(audio, language="fr", word_timestamps=True, beam_size=5, condition_on_previous_text=False,
                                initial_prompt=PROMPT)
    return [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]


def best_words(path, toks):
    """two passes, with and without the expected names: keep the one that matches the script best
    (now and then a pass loses a few words, and the click after them lands too early). A word that
    seems to last over 1.2 s hides a pause, so its timing is not reliable either."""
    global PROMPT
    full, best = PROMPT, None
    for prompt in (full, None):
        PROMPT = prompt
        ws = words(path)
        score = len(align(toks, [norm(w["w"]) for w in ws])) / max(1, len(toks)) - 0.02 * sum(w["e"] - w["s"] > 1.2 for w in ws)
        if best is None or score > best[0]:
            best = (score, ws)
    PROMPT = full
    return best[1]


def norm(w):
    w = unicodedata.normalize("NFD", w.lower())
    return re.sub(r"[^a-z0-9]", "", "".join(c for c in w if unicodedata.category(c) != "Mn"))


def script_words(voice):
    """the slide's script as normalised words, and the index of the first word after each [clic]"""
    toks, clicks = [], []
    for p in voice:
        for k, part in enumerate(re.split(est.ACTION, p)):
            if k:
                clicks.append(len(toks))
            toks += [t for t in (norm(w) for w in re.sub(r"\[[^\]]*\]", " ", part).split()) if t]
    return toks, clicks


def sim(a, b):
    return difflib.SequenceMatcher(None, a, b).ratio()


def align(script, heard):
    """global alignment (Needleman-Wunsch) of the script with what Whisper heard: script word -> heard word.
    Each click is then placed by its position in the whole text, not by its first words alone,
    which can look like an earlier passage (« type Msg en Elm » / « Comme en Elm »)."""
    n, m, GAP = len(script), len(heard), -0.6
    S = np.zeros((n + 1, m + 1)); S[:, 0] = np.arange(n + 1) * GAP; S[0, :] = np.arange(m + 1) * GAP
    R = np.array([[sim(a, b) for b in heard] for a in script]) if n and m else np.zeros((n, m))
    W = np.where(R >= 0.5, 2 * R, -1.0)
    for x in range(1, n + 1):
        for y in range(1, m + 1):
            S[x, y] = max(S[x - 1, y - 1] + W[x - 1, y - 1], S[x - 1, y] + GAP, S[x, y - 1] + GAP)
    pair, x, y = {}, n, m
    while x and y:
        if S[x, y] == S[x - 1, y - 1] + W[x - 1, y - 1]:
            if R[x - 1, y - 1] >= 0.5:
                pair[x - 1] = y - 1
            x, y = x - 1, y - 1
        elif S[x, y] == S[x - 1, y] + GAP:
            x -= 1
        else:
            y -= 1
    return pair


def click_words(voice, ws):
    """index in ws of the first word said after each [clic] (None when the passage was not found)"""
    toks, clicks = script_words(voice)
    pair = align(toks, [norm(w["w"]) for w in ws])
    out = []
    for c in clicks:
        hit = next(((k, pair[k]) for k in range(c, min(c + 6, len(toks))) if k in pair), None)
        if hit is None:
            out.append(None)
            continue
        # first matched word a little after the click: step back over the words before it,
        # but never past the end of a sentence (« … comme en Elm. | Une nuance »)
        j = hit[1]
        for _ in range(hit[0] - c):
            if j == 0 or ws[j - 1]["w"].rstrip().endswith((".", "!", "?", ":", ";")):
                break
            j -= 1
        out.append(j)
    return out


def snap(t, sil):
    """end of the silence just before a word said at t (Whisper starts words late after a pause)"""
    ends = [e for s, e in sil if t - 0.6 <= e <= t + 1.6]
    return min(ends, key=lambda e: abs(e - t) if e <= t + 0.2 else e - t) if ends else t


def load16k(path):
    return np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                        capture_output=True, check=True).stdout, np.float32)


def sound_in(x, s, e, floor_db):
    """seconds of audible sound in [s, e], and how much of it is voiced (a vowel: periodic, 80–400 Hz)"""
    seg, loud, voiced = x[int(s * 16000):int(e * 16000)], 0, 0
    for k in range(0, len(seg) - 480, 160):          # 30 ms frames, 10 ms hop
        f = seg[k:k + 480] * np.hanning(480)
        if 20 * np.log10(np.sqrt(np.mean(f ** 2)) + 1e-9) < floor_db + 12:
            continue
        loud += 1
        ac = np.correlate(f, f, "full")[479:]
        if ac[0] > 0 and (ac[40:200] / ac[0]).max() > 0.5:
            voiced += 1
    return loud / 100, voiced / 100


def hesitations(ws, x, floor_db):
    """between two recognised words, the middle of the gap (Whisper's word edges are loose, so 0.15 s
    is left out at each side): a vowel there is a probable « euh », noise-like sound a loud breath,
    nothing at all a pause (reported when long and inside a sentence)"""
    notes = []
    for a, b in zip(ws, ws[1:]):
        s, e = a["e"] + 0.15, b["s"] - 0.15
        if e - s < 0.2:
            continue
        loud, voiced = sound_in(x, s, e, floor_db)
        between = f"entre « {a['w']} » et « {b['w']} »"
        if voiced >= 0.12:
            notes.append((s, e, f"**« euh » probable** ({voiced:.1f} s de voyelle) {between}"))
        elif loud - voiced >= 0.25:
            notes.append((s, e, f"respiration audible ({loud:.1f} s) {between}"))
        elif e - s > 1.0 and not a["w"].endswith((".", ":", "?", "!")):
            notes.append((s, e, f"pause de {e - s + 0.3:.1f} s au milieu d'une phrase, {between}"))
    return notes


def mmss(t):
    return f"{int(t // 60)}:{t % 60:04.1f}"


def label(n):
    """File label of a unit: slide 3 → 03, its second half after an insert (3b) → 03bis, insert A → A."""
    if isinstance(n, int):
        return f"{n:02d}"
    m = re.fullmatch(r"(\d+)b", n)
    return f"{int(m.group(1)):02d}bis" if m else n


def main(video, script_path):
    global PROMPT
    PROMPT = PROMPTS.get(video, PROMPT)
    script = json.load(open(script_path, encoding="utf-8"))
    tl = est.estimate(script)
    audio_dir = os.path.join(HERE, "public", "audio", video)
    report = [f"# Voix de la vidéo {video} : rapport de synchronisation", ""]
    for slide, tm in zip(script["slides"], tl["slides"]):
        n = slide["id"]
        lab = label(n)
        # the latest take wins: 3.1-01.aifc, 3.1-01-f.aifc, 3.1-01-bis.m4a … (re-recordings can keep the old file)
        src = sorted((p for p in glob.glob(os.path.join(audio_dir, f"{video}-{lab}*"))
                      if re.fullmatch(rf"{re.escape(video)}-{lab}([-_ .].*)?\.[A-Za-z0-9]+", os.path.basename(p))),
                     key=os.path.getmtime)
        # a long passage can come in parts: 3.2-04a, 3.2-04b … (latest take of each letter), joined in order
        parts = {}
        for p in sorted(glob.glob(os.path.join(audio_dir, f"{video}-{lab}[a-z]*")), key=os.path.getmtime):
            m = re.fullmatch(rf"{re.escape(video)}-{lab}([a-z])([-_ .].*)?\.[A-Za-z0-9]+", os.path.basename(p))
            if m:
                parts[m.group(1)] = p
        if parts and (not src or max(map(os.path.getmtime, parts.values())) > os.path.getmtime(src[-1])):
            src = [parts[k] for k in sorted(parts)]
        else:
            src = src[-1:]
        if not n or not src:
            continue
        dst = os.path.join(audio_dir, "prep", f"{video}-{lab}.wav")
        floor = noise_floor(src[0])
        if len(src) == 1:
            dur = clean(src[0], dst)
        else:  # each part cleaned on its own (its own noise and level), then joined: about 1 s between parts
            pieces = [clean(p, dst.replace(".wav", f"-{k}.wav")) and dst.replace(".wav", f"-{k}.wav") for k, p in zip(sorted(parts), src)]
            run("ffmpeg", "-nostdin", "-v", "error", "-y", *sum((["-i", q] for q in pieces), []), "-filter_complex",
                "".join(f"[{i}:a]" for i in range(len(pieces))) + f"concat=n={len(pieces)}:v=0:a=1", "-ar", "48000", "-ac", "1", dst)
            dur = float(run("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst).stdout)
        ws = best_words(dst, script_words(slide["voice"])[0])
        sil = silences(dst, db=min(-30, round(noise_floor(dst) + 10)))
        json.dump(ws, open(dst.replace(".wav", ".words.json"), "w", encoding="utf-8"), ensure_ascii=False)
        clicks = [None if j is None else round(max(0.0, snap(ws[j]["s"], sil) - CLICK_EARLY), 2)
                  for j in click_words(slide["voice"], ws)]
        tm.update({"duration": round(dur, 2), "clicks": clicks, "audio": f"prep/{video}-{lab}.wav"})
        heard = " ".join(w["w"] for w in ws)
        report += [f"## {'Écran' if slide.get('kind') == 'ecran' else 'Diapositive'} {n} · {slide['title']} ({mmss(dur)})", "",
                   f"Prise utilisée : {' + '.join(f'`{os.path.basename(q)}`' for q in src)} · bruit de fond {floor:.0f} dB · niveau d'origine {loudness(src[0]):.0f} LUFS", "",
                   "Clics : " + ", ".join(f"{k + 1} à {mmss(c)}" if c is not None else f"{k + 1} non trouvé" for k, c in enumerate(clicks)), "",
                   "À réécouter (temps dans l'enregistrement nettoyé, qui commence 0,4 s avant le premier mot) :", ""]
        report += [f"- {mmss(s)} – {mmss(e)} : {txt}" for s, e, txt in hesitations(ws, load16k(dst), noise_floor(dst))] or ["- rien à signaler"]
        report += ["", f"Transcription automatique (approximative, sert seulement à placer les clics) : {heard}", ""]
    t = 0.0
    for tm in tl["slides"]:
        tm["start"] = round(t, 2)
        t += tm["duration"]
    tl["total"], tl["source"] = round(t, 2), "audio"
    json.dump(tl, open(os.path.join(HERE, "src", "data", f"{video}-timeline.json"), "w", encoding="utf-8"), indent=1)
    os.makedirs(os.path.join(HERE, "build"), exist_ok=True)
    rp = os.path.join(HERE, "build", f"{video}-rapport-voix.md")
    open(rp, "w", encoding="utf-8").write("\n".join(report))
    print("\n".join(report))


if __name__ == "__main__":
    main(*sys.argv[1:3])
