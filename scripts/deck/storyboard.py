"""Build a self-contained storyboard page from a parsed script and the rendered slides.

python3 storyboard.py <script.json> <png prefix> <out.html> --who NAME --chap "Chapitre 1" \
    --script REL_PATH --deck REL_PATH [--insert JSON]
<png prefix>-N.png are the slides exported by PowerPoint (visible slides only, in order), N from 1.
Slide images are embedded as JPEG, so the page works offline and can be sent as one file.
"""
import argparse, base64, html, io, json, re
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("data"); ap.add_argument("png"); ap.add_argument("out")
ap.add_argument("--who", required=True); ap.add_argument("--chap", required=True)
ap.add_argument("--script", required=True); ap.add_argument("--deck", required=True)
ap.add_argument("--insert", help='{"after": 4, "title": "...", "dur": 20, "steps": [...], "note": "..."}')
ap.add_argument("--shots", help='{"2": "browser-at-end-of-screen-2.png", ...} for live-coding screens (Écran k)')
a = ap.parse_args()
SHOTS = json.loads(a.shots) if a.shots else {}
D = json.load(open(a.data, encoding="utf-8"))
INS = json.loads(a.insert) if a.insert else None

def jpeg(im):
    buf = io.BytesIO(); im.save(buf, "JPEG", quality=84, optimize=True)
    return "data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()

def img(i):
    import glob
    f = f"{a.png}-{i}.png"
    if not __import__("os").path.exists(f): f = f"{a.png}-{i:02d}.png"
    return jpeg(Image.open(f).convert("RGB").resize((1280, 720), Image.LANCZOS))

def shot(path):
    """Browser screenshot centred on a cream 16:9 frame."""
    im = Image.open(path).convert("RGB")
    k = min(1180 / im.width, 640 / im.height)
    im = im.resize((int(im.width * k), int(im.height * k)), Image.LANCZOS)
    bg = Image.new("RGB", (1280, 720), (245, 237, 225))
    bg.paste(im, ((1280 - im.width) // 2, (720 - im.height) // 2))
    return jpeg(bg)

def first_code(md, n=13):
    m = re.search(r'```\w*\n(.*?)\n```', md, flags=re.S)
    if not m: return ""
    lines = m.group(1).split("\n")
    return "\n".join(lines[:n] + (["…"] if len(lines) > n else []))

def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`([^`]+)`', r'<code>\1</code>', t)
    return re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)

def screen_html(md):
    out, para, lst = [], [], []
    def flush():
        if para: out.append(f"<p>{inline(' '.join(para))}</p>"); para.clear()
        if lst: out.append("<ul>" + "".join(f"<li>{inline(x)}</li>" for x in lst) + "</ul>"); lst.clear()
    blocks = re.split(r'(```\w*\n.*?\n```)', md, flags=re.S)
    for b in blocks:
        m = re.match(r'```\w*\n(.*?)\n```', b, flags=re.S)
        if m:
            flush(); out.append(f"<pre>{html.escape(m.group(1))}</pre>"); continue
        for line in b.split("\n"):
            s = line.strip()
            if not s or s.startswith("|---"): flush(); continue
            if s.startswith("| "):   # small markdown table → one line per row
                cells = [c.strip() for c in s.strip("|").split("|")]
                flush(); out.append(f"<p class='tr'>{' → '.join(inline(c) for c in cells)}</p>"); continue
            if re.match(r'^(- |\d+\. )', s):
                if para: flush()
                lst.append(re.sub(r'^(- |\d+\. )', '', s)); continue
            if lst: flush()
            para.append(s)
    flush()
    return "".join(out)

def voice_html(paras):
    if not paras: return "<p><i>Pas de voix.</i></p>"
    def badge(m):
        x = m.group(1)
        return '<span class="clk">clic</span>' if x == "clic" else '<span class="clk">diapo</span>'
    pat = re.compile(r'\[(clic|diapositive \d+)\]')
    def geste(m):
        return f'<span class="clk ge">geste</span><i class="gt">{m.group(1)}</i> '
    def one(p):
        p = html.escape(p, quote=False)
        p = re.sub(r'\[écran \d+\]\s*', '<span class="clk ec">écran</span>', p)
        p = re.sub(r'\[geste : ([^\]]+)\]\s*', geste, p)
        return "<p>" + pat.sub(badge, p) + "</p>"
    return "".join(one(p) for p in paras)

mm = lambda t: f"{t // 60}:{t % 60:02d}"
SEQC = ["#FFFFFF", "#E6EBFB", "#C9D4F8", "#A9DCC4", "#F6B8A6", "#F3D27E", "#E3D9CA", "#D9EDE3", "#EEF1FD", "#FBEFCB"]
seqname = {s["n"]: s["title"] for s in D["seqs"]}
slides = D["slides"]
total = D["total"] + (INS["dur"] if INS else 0)

rows, bar, items = [], [], []
t = 0; vis = 0
for i, s in enumerate(slides):
    s["t0"] = t; t += s["d"]
    if s.get("kind") == "ecran":
        items.append({"kind": "slide", "s": s, "img": shot(SHOTS[str(s["id"])]) if str(s["id"]) in SHOTS else None})
    else:
        vis += 1
        items.append({"kind": "slide", "s": s, "img": img(vis)})
    if INS and s["id"] == INS["after"]:
        items.append({"kind": "insert", "t0": t}); t += INS["dur"]

for k, it in enumerate(items):
    if it["kind"] == "insert":
        bar.append(f'<a href="#ins" class="lv" style="flex:0 0 {INS["dur"] / total * 100}%" title="Insert facultatif">▶</a>')
        steps = "".join(f"<li>{inline(x)}</li>" for x in INS["steps"])
        rows.append(f'''<div class="row live" id="ins"><div class="thumb ins"><div><span class="dot"></span>INSERT FACULTATIF · ÉCRAN RÉEL<br><b>{html.escape(INS["title"])}</b><br><small>~{INS["dur"]} s · diapositive masquée dans le PowerPoint</small></div></div>
<div><div class="meta"><span class="tc">{mm(it["t0"])} – {mm(it["t0"] + INS["dur"])}</span><span class="livep">▶ INSERT FACULTATIF</span></div>
<h3>{html.escape(INS["title"])}</h3><div class="lab">À filmer</div><ol class="steps">{steps}</ol><p class="note">{inline(INS["note"])}</p></div></div>''')
        continue
    s = it["s"]
    col = SEQC[s["seq"]]
    ec = s.get("kind") == "ecran"
    bar.append(f'<a href="#s{s["id"]}" class="{"ecb" if ec else ""}" style="flex:0 0 {s["d"] / total * 100}%;background:{col}" title="{mm(s["t0"])} · {html.escape(s["title"])}">{("▶ " if ec else "") + str(s["id"] or "")}</a>')
    if ec:
        thumb = (f'<div class="thumb" data-k="{k}"><img src="{it["img"]}" alt="Le navigateur à la fin de l\'écran {s["id"]}"></div>' if it["img"] else
                 f'<div class="thumb ecr"><div class="eh"><span class="dot"></span>ÉCRAN DE CODE {s["id"]}</div><b>{html.escape(s["title"])}</b><pre>{html.escape(first_code(s["screen"]))}</pre></div>')
        cap = "<p class='cap'>Le navigateur à la fin de l'écran.</p>" if it["img"] else ""
        rows.append(f'''<div class="row live" id="s{s["id"]}"><div>{thumb}{cap}</div>
<div><div class="meta"><span class="tc">{mm(s["t0"])} – {mm(s["t0"] + s["d"])}</span><span class="livep">▶ ÉCRAN DE CODE</span><span class="seqn" style="background:{col}">Séquence {s["seq"]} · {html.escape(seqname[s["seq"]])}</span><span class="small">Écran {s["id"]} · {len(s["gestes"])} gestes · {s["words"]} mots</span></div>
<h3>{html.escape(s["title"])}</h3><div class="lab">À l'écran</div><div class="scr">{screen_html(s["screen"])}</div><div class="lab">Voix et gestes</div><div class="voice">{voice_html(s["voice"])}</div></div></div>''')
        continue
    seq = f'Séquence {s["seq"]} · {html.escape(seqname[s["seq"]])}' if s["seq"] else "Ouverture"
    clicks = f'{s["clicks"]} clic{"s" if s["clicks"] > 1 else ""}' if s["clicks"] else "aucun clic"
    screen = screen_html(s["screen"]) if s["id"] else "<p>Fond pervenche, vagues et étoiles, logo ESGI, chips des trois langages. Carton fixe de 5 secondes, sans voix.</p>"
    rows.append(f'''<div class="row" id="s{s["id"]}"><div class="thumb" data-k="{k}"><img src="{it["img"]}" alt="Diapositive {s["id"]}"></div>
<div><div class="meta"><span class="tc">{mm(s["t0"])} – {mm(s["t0"] + s["d"])}</span><span class="seqn" style="background:{col}">{seq}</span><span class="small">{"Carton de titre" if not s["id"] else f"Diapositive {s['id']}"} · {clicks} · {s["words"]} mots</span></div>
<h3>{html.escape(s["title"])}</h3><div class="lab">À l'écran</div><div class="scr">{screen}</div><div class="lab">Voix</div><div class="voice">{voice_html(s["voice"])}</div></div></div>''')

ticks = "".join(f'<span style="left:{x / total * 100}%">{mm(x)}</span>' for x in range(0, total - 30, 60)) + f'<span style="left:100%;transform:translateX(-100%)">{mm(total)}</span>'
legend = "".join(f'<span><i style="background:{SEQC[q["n"]]}"></i>{q["n"]} · {html.escape(q["title"])}</span>' for q in D["seqs"])
if INS: legend += '<span><i style="background:var(--charbon)"></i>Insert facultatif</span>'
words = sum(s["words"] for s in slides); nclicks = sum(s["clicks"] for s in slides)
NE = sum(1 for s in slides if s.get("kind") == "ecran"); NS = len(slides) - NE
if NE: legend += '<span><i style="background:var(--charbon)"></i>▶ Écran de code, enregistré à part</span>'
TITLES = json.dumps([f'{it["s"]["id"] or "Titre"} · {it["s"]["title"]}' for it in items if it["kind"] == "slide" and it["img"]], ensure_ascii=False)
NSTAT = f"{NS} diapositives + {NE} écrans de code" if NE else "diapositives, carton compris"
INTRO = ("Le déroulé complet, environ {t} : chaque diapositive telle qu'elle sort de PowerPoint (état final, tous les clics joués), "
         "chaque écran de code avec les gestes à faire, ce qui apparaît à l'écran et le texte lu." if NE else
         "Le déroulé complet, environ {t} : chaque diapositive telle qu'elle sort de PowerPoint (état final, tous les clics joués), ce qui apparaît à l'écran et le texte lu.").format(t=mm(total))

page = f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Storyboard · Vidéo {D["video"]} {html.escape(D["title"])}</title>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{{--charbon:#292521;--creme:#F5EDE1;--perv:#809AEF;--perv-m:#BCCBF3;--perv-l:#DCE3FB;--esgi:#017AA4;--gris:#6B645B;--trait:#E3D9CA}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--creme);color:var(--charbon);font:16px/1.55 Roboto,system-ui,sans-serif}}
code,pre{{font-family:"Roboto Mono",monospace;font-size:.88em}}
.wrap{{max-width:1240px;margin:0 auto;padding:0 28px}}
.ph{{background:var(--perv);padding:34px 0 30px;position:relative;overflow:hidden}}.ph svg{{position:absolute;inset:0;width:100%;height:100%}}.ph .wrap{{position:relative}}
.ph .kick{{font:700 13px/1 Roboto;letter-spacing:.12em;text-transform:uppercase;margin:0 0 8px}}.ph h1{{font:700 36px/1.15 Roboto;margin:0 0 8px}}.ph p{{margin:0;max-width:780px}}
h2{{font:700 26px/1.2 Roboto;color:var(--esgi);margin:38px 0 6px}}.sub{{color:var(--gris);margin:0 0 14px}}
.stats{{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:24px}}.stat{{background:#fff;border-radius:14px;padding:16px 20px}}.stat b{{display:block;font:700 28px Roboto}}.stat span{{color:var(--gris);font-size:14px}}
.files{{background:#fff;border-radius:14px;padding:14px 20px;margin-top:14px;font-size:15px}}
.tlbar{{display:flex;height:46px;border-radius:10px;overflow:hidden;background:#fff}}
.tlbar a{{display:flex;align-items:center;justify-content:center;font:700 12px Roboto;color:var(--charbon);text-decoration:none;border-right:2px solid var(--creme)}}.tlbar a.lv{{background:var(--charbon);color:var(--creme)}}
.tlticks{{position:relative;height:18px;font:12px "Roboto Mono",monospace;color:var(--gris);margin-top:4px}}.tlticks span{{position:absolute;transform:translateX(-50%)}}.tlticks span:first-child{{transform:none}}
.seqleg{{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;color:var(--gris);margin-top:10px}}.seqleg i{{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:5px;vertical-align:-1px;box-shadow:inset 0 0 0 1px var(--charbon)}}
.row>div{{min-width:0}}.row{{display:grid;grid-template-columns:576px minmax(0,1fr);gap:24px;background:#fff;border-radius:16px;padding:18px;margin-top:14px;scroll-margin-top:16px}}
@media(max-width:1100px){{.row{{grid-template-columns:1fr}}.stats{{grid-template-columns:1fr 1fr}}}}
.thumb{{width:100%;max-width:576px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;cursor:zoom-in;box-shadow:0 0 0 1px var(--trait)}}.thumb img{{width:100%;display:block}}
.thumb.ins{{background:var(--charbon);color:var(--creme);display:flex;align-items:center;padding:30px;cursor:default;font:700 15px/1.6 Roboto;letter-spacing:.04em}}.thumb.ins b{{font-size:30px;letter-spacing:0}}.thumb.ins small{{font-weight:400;color:#BDB1A0;letter-spacing:0}}
.dot{{display:inline-block;width:12px;height:12px;border-radius:50%;background:#E5533D;margin-right:10px}}
.meta{{display:flex;align-items:center;gap:10px;flex-wrap:wrap}}.tc{{font:700 14px "Roboto Mono",monospace;background:var(--charbon);color:var(--creme);padding:5px 9px;border-radius:6px}}
.seqn{{font:500 13px Roboto;padding:5px 9px;border-radius:6px;box-shadow:inset 0 0 0 1px var(--charbon)}}.small{{color:var(--gris);font-size:14px}}
.row h3{{font:700 20px/1.25 Roboto;margin:10px 0 6px}}
.lab{{font:700 12px Roboto;letter-spacing:.06em;text-transform:uppercase;color:var(--gris);margin:10px 0 4px}}
.scr{{font-size:14.5px}}.scr p{{margin:0 0 6px}}.scr ul{{margin:0 0 6px;padding-left:20px}}.scr .tr{{font-size:13.5px;color:#3b3530}}
.scr pre{{background:var(--charbon);color:var(--creme);border-radius:8px;padding:10px 12px;margin:4px 0 8px;font-size:12.5px;line-height:1.5;overflow:auto}}
.voice{{border-left:3px solid var(--perv);padding:2px 0 2px 14px;font-size:14.5px;color:#3b3530}}.voice p{{margin:0 0 7px}}
.clk{{display:inline-block;font:700 10.5px/1 Roboto;background:var(--perv-l);color:var(--charbon);padding:3px 6px;border-radius:4px;margin-right:4px;vertical-align:1px}}
.row.live{{background:#FBF8F3;box-shadow:inset 0 0 0 2px var(--charbon)}}.livep{{font:700 12px/1 Roboto;background:var(--charbon);color:var(--creme);padding:6px 9px;border-radius:6px}}
.thumb.ecr{{background:var(--charbon);color:var(--creme);padding:22px 26px;cursor:default;display:flex;flex-direction:column;gap:6px}}.thumb.ecr .eh{{font:700 13px Roboto;letter-spacing:.08em}}.thumb.ecr b{{font:700 22px/1.2 Roboto}}
.thumb.ecr pre{{margin:6px 0 0;font-size:11.5px;line-height:1.45;color:#E8DFD2;overflow:hidden;white-space:pre}}.cap{{color:var(--gris);font-size:13px;margin:6px 0 0}}
.clk.ec{{background:var(--charbon);color:var(--creme)}}.clk.ge{{background:#FBEFCB}}.gt{{color:var(--gris)}}.tlbar a.ecb{{background:var(--charbon)!important;color:var(--creme)}}
.steps{{margin:0;padding-left:20px;font-size:14.5px}}.note{{color:var(--gris);font-size:13.5px}}
footer{{color:var(--gris);font-size:13px;padding:30px 0 40px}}
#ov{{position:fixed;inset:0;background:rgba(41,37,33,.92);display:none;z-index:20;align-items:center;justify-content:center;flex-direction:column;gap:12px}}#ov.on{{display:flex}}
#ov img{{max-width:calc(100vw - 60px);max-height:calc(100vh - 110px);border-radius:10px}}
#ovbar{{display:flex;gap:10px;align-items:center;color:var(--creme);font:14px Roboto}}#ovbar button{{font:500 14px Roboto;background:var(--creme);color:var(--charbon);border:0;border-radius:8px;padding:8px 14px;cursor:pointer}}
</style></head><body>
<div class="ph"><svg viewBox="0 0 1200 220" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M780 -20 C 880 70, 800 140, 930 190 S 1130 180, 1240 260" fill="none" stroke="#BCCBF3" stroke-width="30" stroke-linecap="round"/><path d="M1080 50 Q1086 76 1110 82 Q1086 88 1080 114 Q1074 88 1050 82 Q1074 76 1080 50Z" fill="#F5EDE1"/></svg>
<div class="wrap"><p class="kick">Storyboard · {html.escape(a.chap)} · {html.escape(a.who)}</p><h1>Vidéo {D["video"]} · {html.escape(D["title"])}</h1>
<p>{INTRO} Cliquez sur une vignette pour l'agrandir, puis utilisez les flèches.</p></div></div>
<main class="wrap">
<div class="stats"><div class="stat"><b>≈ {mm(total)}</b><span>durée estimée à 130 mots par minute</span></div><div class="stat"><b>{NS + NE if NE else len(slides)}</b><span>{NSTAT}</span></div><div class="stat"><b>{nclicks}</b><span>clics pendant la lecture</span></div><div class="stat"><b>{words}</b><span>mots de voix</span></div></div>
<div class="files"><b>Fichiers.</b> Script : <code>{html.escape(a.script)}</code> · Diapositives : <code>{html.escape(a.deck)}</code> (texte à lire dans les notes de chaque diapositive). Les deux viennent du même script : on corrige le script, puis on reconstruit.</div>
<h2>Le déroulé en un coup d'œil</h2><p class="sub">Chaque bloc a la largeur de sa durée. Cliquez sur un bloc pour aller à la diapositive.</p>
<div class="tlbar">{"".join(bar)}</div><div class="tlticks">{ticks}</div><div class="seqleg">{legend}</div>
<h2>Diapositive par diapositive</h2><p class="sub">Les durées sont des estimations à partir du nombre de mots ; le montage fera foi.</p>
{"".join(rows)}
</main>
<footer><div class="wrap">Projet FYC · 5IW2 · Gabarit : crème, pervenche, charbon, bleu ESGI, Roboto. Généré depuis le script par <code>scripts/deck/storyboard.py</code>.</div></footer>
<div id="ov" role="dialog" aria-label="Diapositive en grand"><img id="ovi" alt=""><div id="ovbar"><button id="ovp">← Précédente</button><span id="ovn"></span><button id="ovx">Fermer</button><button id="ovnx">Suivante →</button></div></div>
<script>
const IMGS=[...document.querySelectorAll(".thumb[data-k] img")].map(i=>i.src), TITLES={TITLES}; const ov=document.getElementById("ov"); let cur=0;
const slideIdx=[...document.querySelectorAll(".thumb[data-k]")];
function show(i){{cur=(i+IMGS.length)%IMGS.length;document.getElementById("ovi").src=IMGS[cur];document.getElementById("ovn").textContent=`${{cur+1}} / ${{IMGS.length}} · ${{TITLES[cur]}}`;ov.classList.add("on");}}
slideIdx.forEach((t,i)=>t.onclick=()=>show(i));
document.getElementById("ovx").onclick=()=>ov.classList.remove("on");document.getElementById("ovp").onclick=()=>show(cur-1);document.getElementById("ovnx").onclick=()=>show(cur+1);
addEventListener("keydown",e=>{{if(!ov.classList.contains("on"))return;if(e.key==="Escape")ov.classList.remove("on");if(e.key==="ArrowRight")show(cur+1);if(e.key==="ArrowLeft")show(cur-1);}});
</script></body></html>'''
open(a.out, "w", encoding="utf-8").write(page)
print(a.out, mm(total), f"{len(page) // 1024} Ko")
