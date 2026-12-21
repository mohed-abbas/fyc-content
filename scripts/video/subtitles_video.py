"""French subtitles (.vtt and .srt) for a video that is already rendered (one .mp4, voice included),
for example a video a member recorded and sent in finished.

Unlike subtitles.py (voices recorded by reading the script), the speaker may say things in their own
words. The subtitles therefore follow the VOICE: the text is what Whisper heard, corrected by FIXES
(names, code words, mishearings), written for each video after checking the transcript against the
script. Putting the script's spelling back automatically was tried and dropped: when the speaker
paraphrases, close words get swapped (« TypeScript » became « ReScript »).

Whisper's words are kept in <out>.words.json, so a second run (after editing FIXES) skips the
transcription. The report (<out>-alignement.md) says how closely the recording follows the script.

Usage: .venv/bin/python subtitles_video.py <video.mp4> <script.json from parse_script.py> <out base>
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

from subtitles import GAP, MIN_DUR, cues, script_tokens, stamp, two_lines
from sync import align, norm

MODEL = "large-v3-turbo"
PROMPTS = {"4.1": "TypeScript, Elm, ReScript, JavaScript, tsconfig.json, compilerOptions, strict, strictNullChecks, "
                  "noImplicitAny, undefined, null, Maybe, option, readonly, ReadonlyArray, as const, never, any, switch, "
                  "Statut, Tache, Archivee, TS2322, TS2366, TS18048."}
# what Whisper still mishears once the script spelling is back, per video: (regex, replacement) on the cue text
FIXES = {"4.1": [
    (r"\b[Jj]ava[Ss]cript\b", "JavaScript"), (r"\b(Tabscript|Timeskine|Typescript)\b", "TypeScript"), (r"\bRescript\b", "ReScript"),
    (r"\bULM\b|\belm\b", "Elm"), (r"\bde lm\b", "d'Elm"), (r"\bdu maybe\b", "du Maybe"), (r"comme Maybe et Option", "comme Maybe et option"),
    (r"pour acheter du type", "pour ajouter des types"), (r"Tous les types, comment", "TypeScript, comment"),
    (r"sert juste à valider,$", "sert juste à valider."), (r"^l'adopter fichier", "On peut l'adopter fichier"),
    (r"rien n'est imposé", "rien n'impose le style fonctionnel"), (r"Le style fonctionnel est peut-être choisi", "Il est peut-être choisi"),
    (r"Les mutations, les nuls,", "Les mutations, les null,"), (r"^j'oubliez, tout reste permis", "les branches oubliées : tout reste permis"),
    (r"au client de", "au compilateur de"), (r"un tsconfig ?\.json", "un tsconfig.json"), (r"compilers options", "compilerOptions"),
    (r"\bstrict à true", "strict à true"), (r"le nldefine et le nul", "le undefined et le null"), (r"\bUndefined\b", "undefined"),
    (r"s'appelle Trouver", "s'appelle trouvee"), (r"\bcopuler\b", "compiler"), (r"\bcompulateur\b", "compilateur"),
    (r"La faute de frappe et l'erreur\.", "La faute de frappe est une erreur."), (r"Dans le script, il n'y a pas de variant comme", "En TypeScript, il n'y a pas de variants comme"),
    (r"un type, somme", "un type somme"), (r"un statut active, faite ou archivée", "un statut vaut \"active\", \"faite\" ou \"archivee\","),
    (r"comme fait, sort le E", "comme \"fait\" sans e,"), (r"Même la bonne valeur\.", "Il propose même la bonne valeur."),
    (r"cette tâche serait un statut que personne ne s'est affichée", "cette tâche aurait un statut que personne ne sait afficher"),
    (r"^A l'exécution", "À l'exécution"), (r"l'une utilise une non-discriminée", "on utilise une union discriminée"),
    (r"un champ commun, type dit", "un champ commun, type, dit"), (r"supprimer porte un ID", "supprimer portent un id"),
    (r"qu'il avait un ID", "qu'il avait un id"), (r"le type MSG2LM, un variant ReScript", "le type Msg d'Elm, ou un variant ReScript"),
    (r"d'un reducteur react", "d'un reducer React"), (r"^qu'on l'utilise dans", "qu'on utilise dans"),
    (r"Read On Lee|Read Only|Redony", "readonly"), (r"Readably Array", "ReadonlyArray"), (r"On prend le tâche", "On prend la tâche"),
    (r"marqué readonly, champ statut", "marqué readonly le champ statut"), (r"les actions Push, Splice, Sort, Map et Filter restent",
     "les actions push, splice, sort… map et filter restent,"), (r"^Si on est ReadonlyArray,", "Si on met ReadonlyArray,"),
    (r"\basConst\b", "as const"), (r"pattern matché", "pattern matching"), (r"^Never est", "never est"),
    (r"si on ajoute archivé au type", "si on ajoute \"archivee\" au type"), (r"mettre des defaults", "mettre de default"),
    (r"sans rien envoyer est refusé\b", "sans rien renvoyer est refusée"), (r"la partie 4 ?\.2 du cours", "la vidéo 4.2 du cours"),
    (r"^et une conversion vers any, il suffit", "Et une conversion vers any suffit"), (r"Pour l'élève, aucune donnée", "En Elm, aucune donnée"),
    (r"Object ?\.Freeze", "Object.freeze"), (r"le json ?\.pars\b", "JSON.parse,"), (r"\basTache\b", "as Tache"),
    (r"une tache sans titre", "une tâche sans titre"), (r"Un élève, lui, impose", "Elm, lui, impose"),
    (r"Résumé ce qu'on vient de voir,", "Résumons ce qu'on vient de voir :"),
    (r"Discriminé, readonly et Never redonne les types SOM", "Unions discriminées, readonly et never redonnent les types somme"),
    (r"et Any les désactivent", "et any les désactive"), (r"suivante On va appliquer", "suivante, on va appliquer"),
    (r"une to-do list En TypeScript", "une Todo List en TypeScript"), (r"et en React A tout de suite", "et en React. À tout de suite !"),
]}


def transcribe(mp4, prompt):
    from faster_whisper import WhisperModel
    model = WhisperModel(MODEL, device="cpu", compute_type="int8")
    audio = np.frombuffer(subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-i", mp4, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                         capture_output=True, check=True).stdout, np.float32)
    segs, _ = model.transcribe(audio, language="fr", word_timestamps=True, beam_size=5,
                               condition_on_previous_text=False, initial_prompt=prompt)
    return [{"w": w.word.strip(), "s": round(w.start, 2), "e": round(w.end, 2)} for s in segs for w in s.words]



def glue(words):
    """join Whisper's pieces back into words: « c 'est » → « c'est », « peut -être » → « peut-être »"""
    res = []
    for t, s, e in words:
        if res and (t[:1] in "'’-" or re.match(r"^\.[a-z]", t) or res[-1][0].endswith(("'", "’"))):
            res[-1] = [res[-1][0] + t, res[-1][1], e]
        else:
            res.append([t, s, e])
    return res


def fix_spaces(text):
    """French typography: no-break space before « : ; ? ! »"""
    return re.sub(r"\s*([:;?!])(?=\s|$)", "\u00a0\\1", text)


def unmatched_runs(ws, pair_heard, min_run=3):
    runs, cur = [], []
    for j, w in enumerate(ws):
        if j in pair_heard or not norm(w["w"]):
            if len(cur) >= min_run:
                runs.append(cur)
            cur = []
        else:
            cur.append(w)
    if len(cur) >= min_run:
        runs.append(cur)
    return [(r[0]["s"], " ".join(x["w"] for x in r)) for r in runs]


def main(mp4, script_json, out_base):
    script = json.load(open(script_json, encoding="utf-8"))
    video = script.get("video", "")
    words_path = out_base + ".words.json"
    if os.path.exists(words_path):
        ws = json.load(open(words_path, encoding="utf-8"))
    else:
        ws = transcribe(mp4, PROMPTS.get(video, ""))
        json.dump(ws, open(words_path, "w", encoding="utf-8"), ensure_ascii=False)

    voice = [p for s in script["slides"] for p in s["voice"]]
    toks = script_tokens(voice)
    allc = cues(glue([[w["w"], w["s"], w["e"]] for w in ws]))
    for c in allc:
        for pat, rep in FIXES.get(video, []):
            c[2] = re.sub(pat, rep, c[2])
        c[2] = fix_spaces(c[2])
    for i, c in enumerate(allc):   # readable timing, as in subtitles.py
        nxt = allc[i + 1][0] - GAP if i + 1 < len(allc) else c[1] + 2
        c[1] = min(max(c[1] + 0.3, c[0] + MIN_DUR), nxt)

    vtt, srt = ["WEBVTT", "Language: fr", ""], []
    for i, (s, e, txt) in enumerate(allc, 1):
        vtt += [f"{stamp(s, '.')} --> {stamp(e, '.')}", two_lines(txt), ""]
        srt += [str(i), f"{stamp(s, ',')} --> {stamp(e, ',')}", two_lines(txt), ""]
    open(out_base + ".vtt", "w", encoding="utf-8").write("\n".join(vtt))
    open(out_base + ".srt", "w", encoding="utf-8").write("\n".join(srt))

    # report: how the recording follows the script
    pair = align([norm(t) for t in toks], [norm(w["w"]) for w in ws])
    missing, k = [], 0
    while k < len(toks):
        if k in pair:
            k += 1
            continue
        e = k
        while e < len(toks) and e not in pair:
            e += 1
        if e - k >= 3:
            missing.append(" ".join(toks[k:e]))
        k = e
    mmss = lambda t: f"{int(t // 60)}:{int(t % 60):02d}"
    found = len(pair)
    pct = 100 * found / max(len(toks), 1)
    rep = [f"# Vidéo {video} · la voix comparée au script", "",
           f"- Mots du script retrouvés dans la voix : **{found} / {len(toks)}** ({pct:.0f} %)",
           f"- Mots entendus : {len(ws)} (le script en compte {len(toks)}) ; voix de {mmss(ws[0]['s'])} à {mmss(ws[-1]['e'])}",
           f"- Sous-titres : {len(allc)}, écrits d'après la voix, corrigés (noms, code, mots mal entendus)", "",
           "## Passages du script non dits (au moins 3 mots)", ""]
    rep += [f"- « {d} »" for d in missing] or ["Aucun."]
    rep += ["", "## Dit mais absent du script (au moins 3 mots)", ""]
    rep += [f"- {mmss(t)} · « {x} »" for t, x in unmatched_runs(ws, set(pair.values()))] or ["Aucun."]
    open(out_base + "-alignement.md", "w", encoding="utf-8").write("\n".join(rep) + "\n")
    print(f"{len(allc)} sous-titres → {out_base}.vtt, {out_base}.srt ; script retrouvé à {pct:.0f} %")


if __name__ == "__main__":
    main(*sys.argv[1:4])
