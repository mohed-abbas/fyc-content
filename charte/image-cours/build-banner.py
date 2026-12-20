"""Bandeau du cours (1600 × 400), décliné de l'option A de l'image de cours : fond pervenche, rubans clairs, étoiles crème.
Placé en tête de la section « Présentation », puisque le thème Boost n'affiche pas l'image de cours dans l'en-tête.

python3 build-banner.py  → banner.html ; la capture en 3200 × 800 est faite par Chrome (voir le LISEZ-MOI de la conversation).
"""
import importlib.util
import os

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("opts", os.path.join(here, "build-options.py"))
o = importlib.util.module_from_spec(spec)
spec.loader.exec_module(o)

W, H = 1600, 400
SVG = "".join([
    o.ribbons(["M1130 480 C1200 330 1320 360 1400 240 S1510 50 1700 10",
               "M1320 500 C1390 410 1480 420 1540 330 S1650 210 1720 200",
               "M720 -70 C770 20 880 40 970 -30",
               "M-70 330 C30 270 120 310 190 460"], o.RUBAN_CLAIR, 56),
    o.star(1010, 105, 32, o.CREME), o.star(1090, 190, 13, o.CREME), o.star(52, 64, 13, o.CREME),
    o.star(1560, 345, 17, o.CREME), o.star(930, 320, 9, o.CREME), o.star(1220, 70, 8, o.CREME),
])

HTML = f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><title>Bandeau du cours</title>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@500;700&display=swap" rel="stylesheet">
<style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:{W}px; height:{H}px; overflow:hidden; }}
.art {{ width:{W}px; height:{H}px; position:relative; overflow:hidden; background:{o.PERV}; font-family:Roboto, sans-serif; color:{o.CHARBON}; }}
.deco {{ position:absolute; inset:0; width:{W}px; height:{H}px; }}
.label {{ position:absolute; left:84px; top:78px; font-weight:700; letter-spacing:.14em; font-size:20px; }}
.titre {{ position:absolute; left:82px; top:110px; font-weight:700; font-size:60px; line-height:1.06; letter-spacing:-.01em; }}
.pills {{ position:absolute; left:84px; top:262px; display:flex; gap:14px; }}
.pill {{ display:inline-flex; align-items:center; height:50px; padding:0 22px; border-radius:12px; font-weight:700; font-size:25px;
  border:2.5px solid {o.CHARBON}; }}
.logo {{ position:absolute; right:84px; top:122px; background:#fff; border-radius:16px; padding:14px 16px; }}
.logo img {{ width:150px; display:block; }}
</style></head>
<body><div class="art">
<svg class="deco" viewBox="0 0 {W} {H}" aria-hidden="true">{SVG}</svg>
<div class="label">COURS FYC · ESGI PARIS · 5IW2</div>
<div class="titre">Programmation fonctionnelle<br>appliquée au Web</div>
<div class="pills"><span class="pill" style="background:{o.ELM}">Elm</span><span class="pill" style="background:{o.RES}">ReScript</span><span class="pill" style="background:{o.TS}">TypeScript</span></div>
<div class="logo"><img src="../esgi-logo.png" alt="ESGI"></div>
</div></body></html>"""

if __name__ == "__main__":
    with open(os.path.join(here, "banner.html"), "w", encoding="utf-8") as f:
        f.write(HTML)
    print("banner.html")
