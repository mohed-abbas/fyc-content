"""Iles's recordings (../../membres/B-iles/voices/audio-iles-asma, one file per part of the script) -> one file per
slide or screen in public/audio/<video>/, named as sync.py expects. The originals are not touched.
It also writes <video>-dit.json next to the parsed scripts: the script with the few phrases Iles said differently (DIT),
used for the sync and the subtitles so that they follow the recording.
Cuts: two files cover two slides; a few begin with a title or a stage direction read aloud, one ends with « c'est ok ».

  .venv/bin/python decoupe_iles.py
"""
import glob
import json
import os
import subprocess
import unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "../../membres/B-iles/voices/audio-iles-asma")
# output: (recording, start, end) in seconds; None = the file's own start or end
CUTS = {
    "2.1-01": ("2.1- 1-elm en une phrase", None, None),
    "2.1-02": ("2.1 -  2 - Le cycle", 7.0, None),                     # title and stage direction read aloud
    "2.1-03": ("2.1 - Le model", None, None),
    "2.1-04": ("2.1 - Les messages et update", None, 30.4),
    "2.1-05": ("2.1 - Les messages et update", 30.4, 78.3),           # then « c'est ok »
    "2.1-06": ("2.1 - view et html msg", None, None),
    "2.1-07": ("2.1 - Ce que le runtime garantit", 5.4, 51.8),        # title
    "2.1-08": ("2.1 - Ce que le runtime garantit", 51.8, 79.0),
    "2.1-09": ("2.1 - À retenir", None, None),
    "2.2-01": ("2.2 - Ce qu'on va construire", None, None),
    "2.2-02": ("2.2 -  Le point de départ et le premier message", 6.6, None),   # title
    "2.2-03": ("2.2 - Basculer et supprimer", 8.0, None),             # title and « fichier d'arrivée »
    "2.2-04": ("2.2  - Filtrer", 4.8, None),                          # the same
    "2.2-05": ("2.2 -  Le statut Archivée", None, None),
    "2.2-06": ("2.2 - À retenir", None, None),
    "6.1-01": ("6.1 Ce qu'on corrige", None, None),
    "6.1-02": ("6.1 - Partie 1 - archiver et restaurer", None, None),
    "6.1-03": ("6.1 - Partie 1 - filtre, résumé, titres", None, None),
    "6.1-04": ("6.1  - Les erreurs fréquentes en Elm", None, None),
    "6.1-05": ("6.1 - 5 · Partie 2 - le modèle en ReScript", None, None),
    "6.1-06": ("6.1  - Partie 2 - le composant et le binding", None, None),
    "6.1-07": ("6.1  - Les erreurs fréquentes en ReScript", None, None),
    "6.1-08": ("6.1 - À retenir", None, None),
}

# what he said instead of the script: slide -> [(script, said)]
DIT = {
    "2.1-02": [("et par un seul endroit", "et passe par un seul endroit")],
    "2.1-08": [("Si vous avez utilisé Redux", "Si vous utilisez Redux"), ("Redux s'est inspiré d'Elm", "Redux est inspiré d'Elm")],
    "2.1-09": [("À retenir. Une application Elm, c'est", "Ce qu'on peut retenir, c'est qu'une application Elm, c'est")],
    "2.2-04": [("Troisième étape : filtrer.", "Pour la troisième étape, filtrer.")],
    "2.2-05": [("Dernière étape", "Ici, nous allons gérer le statut d'archive. Dernière étape"), ("J'ajoute donc un troisième statut", "J'ajoute donc une troisième, un troisième statut"),
               ("Une ligne. Je compile.", "Une ligne, et je compile."), ("Deux erreurs. La", "Deux erreurs arrivent. La"), ("Je compile : plus aucune erreur.", "Je compile, et plus aucune erreur.")],
    "2.2-06": [("À retenir. Une application", "Ce que nous pouvons retenir : une application")],
    "6.1-01": [("Voici le corrigé des parties 1 et 2 du cas pratique. Si vous n'avez pas encore rendu votre travail, arrêtez la vidéo ici. Rappel des cinq règles, communes aux deux langages.",
                "Nous allons passer au corrigé des parties 1 et 2 du cas pratique. Voici les cinq règles à respecter."),
               ("Toutes cache les archivées", "L'action Toutes cache les archivées")],
    "6.1-02": [("On part du code", "Pour archiver et restaurer, on part du code"), ("Elle reste visible", "Et elle reste visible")],
    "6.1-03": [("La suite est", "Nous allons maintenant voir la partie filtre, résumé et titres. La suite est"), ("peutAjouter nettoie", "La fonction peutAjouter nettoie")],
    "6.1-04": [("Quatre erreurs reviennent souvent", "Il y a quatre erreurs qui reviennent souvent")],
    "6.1-05": [("Partie 2 : la même logique", "Nous allons voir maintenant le modèle en ReScript. La même logique"), ("demandait la question 3", "demandait la question, la question 3")],
    "6.1-06": [("Le composant. En haut", "Nous allons voir les composants et le binding. Le composant. En haut")],
    "6.1-07": [("Trois erreurs fréquentes", "Nous allons voir les erreurs fréquentes en ReScript. Il y a trois erreurs fréquentes"), ("l'avertissement 8 muet", "l'avertissement muet")],
    "6.1-08": [("À retenir. Les règles", "Ce qu'on peut retenir, enfin : les règles")],
}

# file names from a Mac may be in decomposed Unicode
nfc = lambda s: unicodedata.normalize("NFC", s)
files = {nfc(os.path.basename(f))[:-4]: f for f in glob.glob(os.path.join(SRC, "*.m4a"))}

if __name__ == "__main__":
    for out, (name, a, b) in CUTS.items():
        dst = os.path.join(HERE, "public", "audio", out[:3], f"{out}.m4a")
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        span = (["-ss", str(a)] if a is not None else []) + (["-to", str(b)] if b is not None else [])
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", *span, "-i", files[nfc(name)], "-map", "0:a", "-c:a", "alac", dst], check=True)
    build = os.path.join(HERE, "../../membres/B-iles/build")
    for v in ("2.1", "2.2", "6.1"):
        script = json.load(open(os.path.join(build, f"{v}.json"), encoding="utf-8"))
        for slide in script["slides"]:
            for old, new in DIT.get(f"{v}-{slide['id']:02d}", []):
                hits = [i for i, p in enumerate(slide["voice"]) if old in p]
                assert len(hits) == 1, (v, slide["id"], old, len(hits))
                slide["voice"][hits[0]] = slide["voice"][hits[0]].replace(old, new, 1)
        json.dump(script, open(os.path.join(build, f"{v}-dit.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(len(CUTS), "fichiers")
