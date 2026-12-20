"""Trois propositions d'image de cours Moodle (1200 × 600), dans le style rubans + étoiles du poster et de la fiche.

python3 build-options.py  → options.html (page de choix). options.html?solo=A affiche une seule image à 1200 × 600,
pour la capture : voir render.sh.
"""
import os

CHARBON, CREME, PERV, BLEU = "#292521", "#F5EDE1", "#809AEF", "#017AA4"
ELM, RES, TS = "#A9DCC4", "#F6B8A6", "#F3D27E"
RUBAN_CLAIR, RUBAN_PALE = "#BCCBF3", "#C9D4F8"   # rubans du poster (en-tête, corps)


def star(cx, cy, r, fill, sw=None):
    """L'étoile à quatre branches du poster : chaque côté est une courbe dont les deux points de contrôle coïncident."""
    k = 0.257 * r
    d = (f"M{cx},{cy-r} C{cx+k},{cy-k} {cx+k},{cy-k} {cx+r},{cy} C{cx+k},{cy+k} {cx+k},{cy+k} {cx},{cy+r} "
         f"C{cx-k},{cy+k} {cx-k},{cy+k} {cx-r},{cy} C{cx-k},{cy-k} {cx-k},{cy-k} {cx},{cy-r}Z")
    sw = sw if sw is not None else max(1, r / 5)
    return f'<path d="{d}" fill="{fill}" stroke="{fill}" stroke-width="{sw:.1f}" stroke-linejoin="round"/>'


def ribbons(paths, color, width, opacity=1):
    return (f'<g fill="none" stroke="{color}" stroke-width="{width}" stroke-linecap="round" opacity="{opacity}">'
            + "".join(f'<path d="{p}"/>' for p in paths) + "</g>")


def pill(name, color, size=26, outline=True):
    border = f"border:2.5px solid {CHARBON};" if outline else ""
    return (f'<span class="pill" style="background:{color};{border}font-size:{size}px">{name}</span>')


# ---------------------------------------------------------------- A · En-tête du poster
A_SVG = "".join([
    ribbons(["M640 720 C720 540 860 580 950 430 S1090 170 1290 120",
             "M860 740 C930 610 1040 630 1120 510 S1240 380 1330 370",
             "M560 -70 C610 30 730 60 820 -10",
             "M-80 560 C40 470 150 520 250 660"], RUBAN_CLAIR, 62),
    star(790, 175, 38, CREME), star(870, 268, 15, CREME), star(1120, 470, 24, CREME),
    star(70, 110, 14, CREME), star(1060, 560, 10, CREME), star(780, 90, 9, CREME),
])
A_HTML = f"""
<div class="label" style="color:{CHARBON}">COURS FYC · ESGI PARIS · 5IW2</div>
<div class="titre" style="color:{CHARBON}">Programmation<br>fonctionnelle<br>appliquée au Web</div>
<div class="pills">{pill("Elm", ELM)}{pill("ReScript", RES)}{pill("TypeScript", TS)}</div>
<div class="logo"><img src="../esgi-logo.png" alt="ESGI"></div>
"""

# ---------------------------------------------------------------- B · Crème et rubans
B_SVG = "".join([
    ribbons(["M-90 520 C140 650 330 400 540 500 S850 640 1290 430"], RUBAN_PALE, 92),
    ribbons(["M760 -80 C820 40 980 20 1070 110 S1200 210 1300 170",
             "M-80 70 C30 10 130 30 200 -60"], PERV, 54),
    star(1110, 330, 30, PERV), star(1040, 430, 13, PERV), star(110, 300, 22, PERV),
    star(190, 400, 10, PERV), star(600, 520, 14, PERV), star(330, 120, 11, PERV),
])
B_HTML = f"""
<div class="centre">
  <div class="label" style="color:{BLEU}">PROGRAMMATION FONCTIONNELLE APPLIQUÉE AU WEB</div>
  <div class="titre-mots">
    <span class="mot"><i style="background:{ELM}"></i>Elm</span><span class="sep">·</span><span class="mot"><i style="background:{RES}"></i>ReScript</span><span class="sep">·</span><span class="mot"><i style="background:{TS}"></i>TypeScript</span>
  </div>
  <div class="sous" style="color:{CHARBON}">Cours FYC · ESGI Paris · 5IW2</div>
</div>
"""

# ---------------------------------------------------------------- C · Nuit étoilée
C_PATHS = {
    "elm": "M-60 470 C220 330 430 560 690 430 S1040 170 1280 230",
    "res": "M-60 540 C240 430 460 500 720 480 S1030 290 1280 330",
    "ts":  "M-60 400 C250 520 450 400 700 370 S1060 380 1280 440",
}
def ruban_nomme(key, color, label, offset):
    return (f'<path id="r-{key}" d="{C_PATHS[key]}" fill="none" stroke="{color}" stroke-width="40" stroke-linecap="round"/>'
            f'<text class="rtxt"><textPath href="#r-{key}" startOffset="{offset}">{label}</textPath></text>')
C_SVG = "".join([
    ruban_nomme("ts", TS, "TypeScript", "44%"),
    ruban_nomme("res", RES, "ReScript", "60%"),
    ruban_nomme("elm", ELM, "Elm", "79%"),
    star(1040, 120, 34, CREME), star(950, 200, 14, PERV), star(1150, 230, 11, CREME),
    star(760, 110, 9, CREME), star(860, 70, 6, PERV), star(1110, 60, 7, CREME),
    star(640, 230, 7, CREME), star(60, 560, 9, PERV), star(1170, 540, 15, CREME),
])
C_HTML = f"""
<div class="label" style="color:{PERV}">COURS FYC · ESGI PARIS · 5IW2</div>
<div class="titre" style="color:{CREME}">Programmation<br>fonctionnelle<br>appliquée au Web</div>
"""

OPTIONS = [
    ("A", "En-tête du poster", PERV,
     "Le fond pervenche et les rubans clairs de l'en-tête du poster et de la fiche, les étoiles crème, le titre en charbon, "
     "les trois langages en pastilles et le logo ESGI.", A_SVG, A_HTML, "a"),
    ("B", "Crème et rubans", CREME,
     "Le fond crème du corps du poster, un large ruban bleu pâle et deux rubans pervenche, des étoiles pervenche ; "
     "les trois noms surlignés chacun de sa couleur.", B_SVG, B_HTML, "b"),
    ("C", "Nuit étoilée", CHARBON,
     "Le fond charbon des titres de vidéos ; trois rubans aux couleurs des langages qui se croisent, chacun portant son nom, "
     "et un ciel d'étoiles crème et pervenche.", C_SVG, C_HTML, "c"),
]


def artboard(key, bg, svg, html, cls):
    return (f'<div class="art {cls}" data-key="{key}" style="background:{bg}">'
            f'<svg class="deco" viewBox="0 0 1200 600" aria-hidden="true">{svg}</svg>{html}</div>')


CSS = f"""
* {{ margin:0; padding:0; box-sizing:border-box; }}
body {{ font-family:Roboto, sans-serif; background:{CREME}; color:{CHARBON}; padding:40px 48px 60px; }}
h1 {{ font-size:32px; margin-bottom:6px; }}
.intro {{ color:#6B645B; margin-bottom:30px; max-width:1000px; line-height:1.45; }}
.option {{ background:#fff; border-radius:16px; padding:24px 28px 28px; margin-bottom:28px; box-shadow:0 1px 3px rgba(41,37,33,.08); }}
.option h2 {{ font-size:24px; margin-bottom:4px; }}
.option h2 b {{ display:inline-flex; width:36px; height:36px; border-radius:50%; background:{PERV}; color:{CHARBON};
  align-items:center; justify-content:center; margin-right:10px; font-size:20px; }}
.option p {{ color:#6B645B; margin:0 0 18px 46px; line-height:1.45; }}
.rangee {{ display:flex; gap:32px; align-items:flex-start; flex-wrap:wrap; }}
.cadre {{ width:780px; height:390px; border-radius:10px; overflow:hidden; flex:none; box-shadow:0 0 0 1px rgba(41,37,33,.12); }}
.cadre .art {{ transform:scale(.65); transform-origin:0 0; }}
.carte {{ width:300px; border-radius:10px; overflow:hidden; background:#fff; box-shadow:0 0 0 1px rgba(41,37,33,.15); flex:none; }}
.carte .img {{ height:111px; overflow:hidden; position:relative; }}
.carte .img .art {{ transform:scale(.25); transform-origin:0 0; position:absolute; top:-19.5px; }}
.carte .txt {{ padding:10px 14px 14px; font-size:14px; line-height:1.35; }}
.carte .txt small {{ display:block; color:#6B645B; font-size:12px; margin-bottom:3px; }}
.legende {{ font-size:12px; color:#6B645B; margin-top:8px; }}

/* artboard 1200 × 600 */
.art {{ width:1200px; height:600px; position:relative; overflow:hidden; font-family:Roboto, sans-serif; }}
.art .deco {{ position:absolute; inset:0; width:1200px; height:600px; }}
.art .label {{ font-weight:700; letter-spacing:.14em; font-size:20px; }}
.art .pill {{ display:inline-flex; align-items:center; height:52px; padding:0 22px; border-radius:12px; font-weight:700; color:{CHARBON}; }}

.art.a .label {{ position:absolute; left:90px; top:112px; }}
.art.a .titre {{ position:absolute; left:88px; top:146px; font-weight:700; font-size:62px; line-height:1.06; letter-spacing:-.01em; }}
.art.a .pills {{ position:absolute; left:90px; top:384px; display:flex; gap:14px; }}
.art.a .logo {{ position:absolute; right:90px; top:112px; background:#fff; border-radius:16px; padding:14px 16px; }}
.art.a .logo img {{ width:150px; display:block; }}

.art.b .centre {{ position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; padding-bottom:10px; }}
.art.b .label {{ font-size:19px; margin-bottom:22px; }}
.art.b .titre-mots {{ font-weight:700; font-size:66px; letter-spacing:-.01em; display:flex; align-items:center; gap:14px; }}
.art.b .mot {{ position:relative; padding:0 10px; }}
.art.b .mot i {{ position:absolute; left:0; right:0; bottom:6px; height:32px; border-radius:8px; z-index:-1; }}
.art.b .mot {{ z-index:0; isolation:isolate; }}
.art.b .sep {{ color:{PERV}; }}
.art.b .sous {{ font-size:24px; margin-top:22px; font-weight:500; }}

.art.c .label {{ position:absolute; left:90px; top:112px; }}
.art.c .titre {{ position:absolute; left:88px; top:146px; font-weight:700; font-size:58px; line-height:1.06; letter-spacing:-.01em; }}
.art.c .rtxt {{ font-family:Roboto, sans-serif; font-weight:700; font-size:21px; fill:{CHARBON}; dominant-baseline:central; }}

body.solo {{ padding:0; background:none; }}
body.solo > *:not(.solo-art) {{ display:none; }}
"""

JS = """
const solo = new URLSearchParams(location.search).get('solo');
if (solo) { const a = document.querySelector(`.cadre .art[data-key="${solo}"]`).cloneNode(true);
  a.classList.add('solo-art'); a.style.transform = 'none'; document.body.classList.add('solo'); document.body.prepend(a); }
"""


def page():
    blocks = []
    for key, name, bg, desc, svg, html, cls in OPTIONS:
        art = artboard(key, bg, svg, html, cls)
        blocks.append(f"""
<section class="option">
  <h2><b>{key}</b>{name}</h2>
  <p>{desc}</p>
  <div class="rangee">
    <div><div class="cadre">{art}</div><div class="legende">L'image entière (1200 × 600, exportée en 2400 × 1200).</div></div>
    <div><div class="carte"><div class="img">{art}</div>
      <div class="txt"><small>Programmation</small>Programmation fonctionnelle appliquée au Web avec Elm, ReScript et TypeScript</div></div>
      <div class="legende">Sur le tableau de bord : Moodle recadre l'image en bandeau.</div></div>
  </div>
</section>""")
    return f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Image du cours · trois propositions</title>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&display=swap" rel="stylesheet">
<style>{CSS}</style></head>
<body>
<h1>Image du cours · trois propositions</h1>
<p class="intro">Les trois reprennent les rubans et les étoiles à quatre branches du poster et de la fiche scientifique, avec la palette de la charte
(charbon, crème, pervenche, bleu ESGI) et les couleurs des langages. À côté de chaque image : la carte du cours telle que Moodle l'affiche
sur le tableau de bord.</p>
{"".join(blocks)}
<script>{JS}</script>
</body></html>"""


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "options.html"), "w", encoding="utf-8") as f:
        f.write(page())
    print("options.html")
