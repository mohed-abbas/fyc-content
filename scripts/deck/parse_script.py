"""Read a video script (Markdown) and print its slides as JSON.

Used by the chapter decks (speaker notes) and by storyboard.py. Expected script layout:
  ## N · Sequence title (m:ss – m:ss)
  **Diapositive k · Slide title**   followed by what is on screen (text, lists, code)
  **Écran k · Title**               a live-coding screen (recorded apart; a hidden marker slide in the deck)
  **Voix**                          followed by quoted paragraphs; `[diapositive k]` / `[écran k]` switches unit,
                                    `[clic]` is a click, `[geste : …]` an action on screen (live coding)
Timing per slide = words / 2.2 s (about 130 words a minute) + 1.5 s per click/slide cue + 3 s per code block.
Timing per screen = words / 2.2 s + 9 s per geste (typing, compiling, reloading).
Usage: python3 parse_script.py script.md > script.json
"""
import json, re, sys

src = open(sys.argv[1], encoding="utf-8").read()
meta = dict(re.findall(r'^\| \*\*(.+?)\*\* \| (.+?) \|$', src, flags=re.M))
title = re.search(r'^# Vidéo ([\d.]+) · (.+)$', src, flags=re.M)
video, vtitle = title.group(1), title.group(2).strip()

parts = re.split(r'\n## (\d) · ([^\n]+?) \((\d+:\d\d) – (\d+:\d\d)\)\n', src)
seqs, slides = [], [{"id": 0, "seq": 0, "kind": "slide", "title": "Carton de titre", "screen": "", "voice": [], "words": 0, "clicks": 0, "gestes": [], "codes": 0, "d": 5}]
for i in range(1, len(parts), 5):
    seq, stitle, body = int(parts[i]), parts[i + 1].strip(), parts[i + 4]
    body = body.split("\n## ")[0].split("\n---")[0]
    if seq == 0:
        continue
    seqs.append({"n": seq, "title": stitle})
    screen_part, _, voice_part = body.partition("**Voix**")
    for m in re.finditer(r'\*\*(Diapositive|Écran) (\d+) · (.+?)\*\*\n(.*?)(?=\n\*\*(?:Diapositive|Écran) \d+ · |\Z)', screen_part, flags=re.S):
        slides.append({"id": int(m.group(2)), "seq": seq, "kind": "ecran" if m.group(1) == "Écran" else "slide",
                       "title": m.group(3).strip(), "screen": m.group(4).strip(),
                       "voice": [], "words": 0, "clicks": 0, "gestes": [], "codes": m.group(4).count("```") // 2})
    paras = re.split(r'\n>\s*\n', "\n".join(l for l in voice_part.split("\n") if l.startswith(">")))
    paras = [re.sub(r'^>\s?', '', p, flags=re.M).replace("\n", " ").strip() for p in paras]
    by_id = {s["id"]: s for s in slides}
    cur = None
    for p in filter(None, paras):
        m = re.search(r'`\[(?:diapositive|écran) (\d+)\]`', p)
        if m:
            cur = int(m.group(1))
        s = by_id[cur]
        s["voice"].append(p.replace("`", ""))
        s["words"] += len(re.sub(r'`\[[^\]]*\]`', '', p).split())
        s["clicks"] += len(re.findall(r'`\[clic\]`', p))
        s["gestes"] += re.findall(r'`\[geste : ([^\]]+)\]`', p)

t = 0
for s in slides:
    if s["id"] and s.get("kind") == "ecran":
        s["d"] = int(round((s["words"] / 2.2 + len(s["gestes"]) * 9) / 5) * 5)
    elif s["id"]:
        s["d"] = int(round((s["words"] / 2.2 + (s["clicks"] + 1) * 1.5 + s["codes"] * 3) / 5) * 5)
    s["start"] = t
    t += s["d"]
print(json.dumps({"video": video, "title": vtitle, "meta": meta, "seqs": seqs, "slides": slides, "total": t}, ensure_ascii=False, indent=1))
