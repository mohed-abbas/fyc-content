"""Portraits de l'équipe pour la page « Mode d'emploi du cours » (section « L'équipe »).

Même traitement que la bande-annonce (scripts/video, TRAILER_EQUIPE) : chaque photo est recadrée sur
le visage, passée en gris teinté pervenche, et découpée en rond. La teinte et le rond sont dans
l'image (PNG transparent) : l'éditeur de Moodle peut retirer les filtres CSS, une image est stable.
Usage : ../video/.venv/bin/python portraits.py <dossier de sortie>   →   ilia.png, wilson.png, mohed.png, iles.png
"""
import os, subprocess, sys
import numpy as np

SRC = os.path.join(os.path.dirname(__file__), "..", "video", "public", "equipe")
OUT = sys.argv[1]
SIZE = 180                       # px (affiché à 90 px : net sur les écrans haute densité)
PERI = np.array([0x80, 0x9A, 0xEF]) / 255
# centre du visage (% de l'image) et zoom : les mêmes valeurs que la bande-annonce
FACES = {"ilia": (49.5, 25, 2.25), "wilson": (41, 28, 1.75), "mohed": (51, 39, 1.45), "iles": (50.5, 41, 1.9)}

os.makedirs(OUT, exist_ok=True)
for name, (fx, fy, zoom) in FACES.items():
    path = os.path.join(SRC, f"{name}.png")
    w, h = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height",
                                    "-of", "csv=p=0", path], capture_output=True, text=True).stdout.strip().split(","))
    side = min(w, h) / zoom
    x = min(max(fx / 100 * w - side / 2, 0), w - side)
    y = min(max(fy / 100 * h - side / 2, 0), h - side)
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", path, "-vf",
                          f"crop={side:.0f}:{side:.0f}:{x:.0f}:{y:.0f},scale={SIZE}:{SIZE}:flags=lanczos", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    img = np.frombuffer(raw, np.uint8).reshape(SIZE, SIZE, 3) / 255
    gray = np.clip((img @ [0.299, 0.587, 0.114] - 0.5) * 1.08 + 0.5 + 0.04, 0, 1)   # grayscale, contrast 1.08, brightness +4 %
    tint = gray[..., None] * (1 - 0.55 + 0.55 * PERI)                               # periwinkle multiply at 55 %
    yy, xx = np.mgrid[0:SIZE, 0:SIZE] + 0.5
    alpha = np.clip(SIZE / 2 - np.hypot(xx - SIZE / 2, yy - SIZE / 2), 0, 1)        # anti-aliased circle
    rgba = np.dstack([tint, alpha]) * 255
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{SIZE}x{SIZE}", "-i", "-",
                    os.path.join(OUT, f"{name}.png")], input=rgba.astype(np.uint8).tobytes(), check=True)
    print(f"{name}.png")
