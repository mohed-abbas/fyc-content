"""Parcours d'un chapitre sur Moodle : résumé de section + une page par vidéo.

Chaque chapitre devient, sur la page du cours :
  description de la section (intro, durée, prérequis, ordre conseillé)
  ▶ Vidéo N.1 · …   (page : lecteur, sommaire minuté, à retenir, liens)
  ▶ Vidéo N.2 · …
  Fiche de cours · Chapitre N   (la page de cours existante)
  Code source · …               (zip)
  Quiz · Chapitre N

Jetons remplacés au moment du dépôt sur Moodle :
  @@MP4@@ @@VTT@@   adresses des fichiers dans la zone brouillon de l'éditeur
  @@CM:clé@@        identifiant de module (cmid) d'une autre activité : fiche, quiz, code, v1, v2…
Usage : python3 parcours.py <chapitre> <dossier de sortie>
"""
import html, json, os, sys

E = lambda s: html.escape(s, quote=False)
LINK = lambda key, label, kind="page": f'<a href="/mod/{kind}/view.php?id=@@CM:{key}@@">{label}</a>'

CHAPITRES = {
    "3": {
        "titre": "ReScript : le typage d'OCaml pour le Web",
        "intro": "ReScript reprend le système de types d'OCaml, avec une syntaxe proche de JavaScript, et produit du JavaScript lisible. "
                 "On découvre ses constructions de base, puis on réécrit la Todo List du chapitre 2 avec React.",
        "duree": "environ 1 h, dont 13 minutes de vidéo",
        "prerequis": "les chapitres 1 et 2",
        "ordre": "les deux vidéos, la fiche de cours, le code, puis le quiz",
        "code_label": "Code source · Todo List ReScript",
        "videos": [
            {
                "cle": "v1", "num": "3.1", "titre": "ReScript : le typage d'OCaml pour le Web", "duree": "6 min 18",
                "type": "Diapositives animées et code ReScript compilé",
                "resume": "D'où vient ReScript, et ses constructions de base : variants, <code>option</code>, inférence de types, pipe et records. "
                          "On regarde ensuite le JavaScript que produit le compilateur, et comment appeler du JavaScript existant.",
                "sommaire": [("0:05", "D'OCaml à ReScript"), ("0:58", "Les variants et le switch"), ("1:46", "option à la place de null"),
                             ("2:29", "L'inférence de types"), ("3:13", "Le pipe et les records"), ("4:08", "Le JavaScript produit"),
                             ("4:49", "Appeler du JavaScript existant : les bindings"), ("5:40", "À retenir")],
                "retenir": ["ReScript reprend le système de types d'OCaml, avec une syntaxe proche de JavaScript.",
                            "Variants, <code>option</code>, records immuables et pipe : les idées d'Elm, sans <code>null</code>.",
                            "Le JavaScript produit est lisible, et les bindings appellent le code existant."],
                "fiche": "parties 1 à 7",
                "suite": ("v2", "Vidéo 3.2 · La Todo List en ReScript et React", "page"),
            },
            {
                "cle": "v2", "num": "3.2", "titre": "La Todo List en ReScript et React", "duree": "6 min 54",
                "type": "Code en direct : ReScript, React et le navigateur",
                "resume": "La Todo List du chapitre 2 réécrite en ReScript avec React : basculer, supprimer, filtrer. "
                          "Puis le statut <code>Archivee</code> : un cas oublié donne un avertissement, puis une page blanche, sauf si on le rend bloquant. "
                          "On termine avec un composant JavaScript existant, appelé par un binding.",
                "sommaire": [("0:05", "Ce qu'on va construire"), ("0:37", "Le point de départ, basculer et supprimer"), ("2:20", "Filtrer"),
                             ("3:22", "Le statut Archivée et l'avertissement 8"), ("4:54", "Un composant JavaScript existant"), ("6:11", "À retenir")],
                "retenir": ["La même architecture qu'en Elm : un variant d'actions, un reducer qui renvoie un nouvel état, React pour l'affichage.",
                            "Un cas oublié donne un avertissement, puis une erreur à l'exécution : <code>\"error\": \"+8\"</code> le rend bloquant.",
                            "Un binding utilise une fonction ou un composant JavaScript, sans vérification : c'est une promesse."],
                "fiche": "partie 8",
                "suite": ("fiche", "Fiche de cours · Chapitre 3", "page"),
                "code": True,
            },
        ],
    },
}

def _v(cle, num, titre, duree, type_, resume, parties, retenir, fiche, suite, code=False):
    """Vidéo pas encore enregistrée : pas de lecteur, le programme vient du script (sans minutage)."""
    return {"cle": cle, "num": num, "titre": titre, "duree": duree, "type": type_, "resume": resume, "a_venir": True,
            "sommaire": [(None, x) for x in parties], "retenir": retenir, "fiche": fiche, "suite": suite, "code": code}


CHAPITRES.update({
    "1": {
        "titre": "Les bases fonctionnelles",
        "intro": "Les notions que les chapitres Elm, ReScript et TypeScript utilisent ensuite : fonctions pures, immuabilité, effets de bord, "
                 "fonctions d'ordre supérieur, types somme et pattern matching. Les exemples sont en JavaScript.",
        "duree": "environ 1 heure, dont 17 minutes de vidéo",
        "prerequis": "JavaScript (fonctions fléchées, tableaux, objets)",
        "ordre": "les trois vidéos, la fiche de cours, puis le quiz",
        "videos": [
            {
                "cle": "v1", "num": "1.1", "titre": "Pourquoi la programmation fonctionnelle sur le Web", "duree": "4 min 44",
                "type": "Diapositives animées et code JavaScript",
                "resume": "Les bugs que JavaScript laisse passer, ce que la programmation fonctionnelle typée y change, et où se situent Elm, ReScript et TypeScript.",
                "sommaire": [("0:05", "Trois bugs que JavaScript laisse passer"), ("1:24", "Ce que change la programmation fonctionnelle typée"),
                             ("2:38", "Trois langages, un spectre"), ("3:42", "Le parcours du cours et son fil rouge, la Todo List"), ("4:14", "À retenir")],
                "retenir": ["JavaScript laisse passer des bugs qu'un compilateur peut détecter.",
                            "Fonctions pures, immuabilité et types somme en suppriment une grande partie.",
                            "Elm, ReScript et TypeScript appliquent ces idées à des degrés différents."],
                "fiche": "partie 1",
                "suite": ("v2", "Vidéo 1.2 · Fonctions pures, immuabilité, effets de bord", "page"),
            },
            {
                "cle": "v2", "num": "1.2", "titre": "Fonctions pures, immuabilité, effets de bord", "duree": "6 min 52",
                "type": "Diapositives animées et code JavaScript",
                "resume": "Reconnaître une fonction pure, écrire une mise à jour sans mutation, savoir où placer les effets de bord, puis composer des fonctions.",
                "sommaire": [("0:05", "La fonction pure"), ("0:58", "Trois fonctions impures"), ("1:47", "L'immuabilité"),
                             ("3:24", "Isoler les effets de bord"), ("4:46", "Ordre supérieur et composition"), ("6:16", "À retenir")],
                "retenir": ["Une fonction pure dépend seulement de ses paramètres et ne modifie rien.",
                            "On ne modifie pas une donnée : on en crée une nouvelle.",
                            "Les effets de bord se regroupent dans une coquille fine autour d'un noyau pur."],
                "fiche": "parties 2 à 5",
                "suite": ("v3", "Vidéo 1.3 · Types somme et pattern matching", "page"),
            },
            {
                "cle": "v3", "num": "1.3", "titre": "Types somme et pattern matching", "duree": "5 min 12",
                "type": "Diapositives animées, code JavaScript, Elm, ReScript et TypeScript",
                "resume": "Modéliser un état avec un type somme, remplacer <code>null</code> par <code>Maybe</code> ou <code>option</code>, et comprendre l'exhaustivité.",
                "sommaire": [("0:05", "« Et » et « ou » : types produit et types somme"), ("0:53", "Modéliser un statut"), ("1:42", "Remplacer null"),
                             ("2:37", "Le pattern matching"), ("3:32", "L'exhaustivité"), ("4:43", "À retenir")],
                "retenir": ["Un type somme liste tous les cas possibles, et rien d'autre.",
                            "L'absence s'écrit dans le type : <code>Maybe</code>, <code>option</code>, <code>T | undefined</code>.",
                            "Le pattern matching traite chaque cas ; sans branche par défaut, le compilateur vérifie qu'aucun n'est oublié."],
                "fiche": "partie 6",
                "suite": ("fiche", "Fiche de cours · Chapitre 1", "page"),
            },
        ],
    },
    "2": {
        "titre": "Elm et son architecture",
        "intro": "Elm applique toutes les idées du chapitre 1, sans exception. On découvre son architecture, The Elm Architecture, "
                 "puis on construit la Todo List du cours, message par message, en laissant le compilateur signaler chaque cas oublié.",
        "duree": "environ 1 h 10, dont 12 minutes de vidéo",
        "prerequis": "le chapitre 1, en particulier les types somme et le pattern matching",
        "ordre": "les deux vidéos, la fiche de cours, le code, puis le quiz",
        "code_label": "Code source · Todo List Elm",
        "videos": [
            {
                "cle": "v1", "num": "2.1", "titre": "L'architecture Elm : Model, Update, View", "duree": "6 min 09",
                "type": "Diapositives animées et code Elm",
                "resume": "Les quatre pièces d'une application Elm (Model, Msg, update, view), ce que fait chacune, et ce que le langage garantit grâce à elles.",
                "sommaire": [("0:05", "Un langage, une architecture"), ("0:43", "Le cycle d'une application Elm"), ("1:37", "Model : l'état, et seulement l'état"),
                             ("2:16", "Msg : tout ce qui peut arriver"), ("2:44", "update : un message, un nouveau modèle"), ("3:31", "view : décrire la page"),
                             ("4:23", "Brancher les pièces"), ("5:09", "Et Redux ?"), ("5:36", "À retenir")],
                "retenir": ["Une application Elm, c'est quatre pièces : Model, Msg, update, view.",
                            "<code>update</code> et <code>view</code> sont pures ; tout changement d'état passe par un message.",
                            "Le compilateur vérifie que chaque message est traité et que la vue ne produit que des messages connus."],
                "fiche": "parties 1 à 6",
                "suite": ("v2", "Vidéo 2.2 · La Todo List en Elm", "page"),
            },
            {
                "cle": "v2", "num": "2.2", "titre": "La Todo List en Elm", "duree": "6 min 02",
                "type": "Code Elm, compilateur et navigateur",
                "resume": "Une application Elm complète construite message par message, avec le compilateur qui signale chaque cas oublié, jusqu'au statut <code>Archivee</code>.",
                "sommaire": [("0:05", "Ce qu'on va construire"), ("0:33", "Le point de départ, puis Ajouter"), ("1:44", "Basculer et supprimer"),
                             ("2:53", "Filtrer la liste"), ("4:08", "Ajouter Archivée"), ("5:27", "À retenir")],
                "retenir": ["On construit une application Elm message par message : le type <code>Msg</code>, la branche dans <code>update</code>, puis l'événement dans la vue.",
                            "Chaque cas ajouté à un type somme fait apparaître, à la compilation, toutes les fonctions qui ne le traitent pas.",
                            "Les fonctions pures (<code>basculer</code>, <code>visible</code>, <code>libelle</code>) restent courtes et se lisent seules."],
                "fiche": "partie 7", "code": True,
                "suite": ("fiche", "Fiche de cours · Chapitre 2", "page"),
            },
        ],
    },
    "4": {
        "titre": "TypeScript en style fonctionnel",
        "intro": "TypeScript est le plus utilisé des trois langages, et le moins strict. On voit les options et les constructions qui le rapprochent "
                 "du style fonctionnel, puis la Todo List en TypeScript et React, et ce qui se passe sans le mode strict.",
        "duree": "environ 1 h, dont 17 minutes de vidéo",
        "prerequis": "le chapitre 1 ; les chapitres 2 et 3 pour les comparaisons",
        "ordre": "les deux vidéos, la fiche de cours, le code, puis le quiz",
        "code_label": "Code source · Todo List TypeScript",
        "videos": [
            {
                "cle": "v1", "num": "4.1", "titre": "TypeScript en style fonctionnel", "duree": "7 min 31",
                "type": "Diapositives animées et code TypeScript",
                "resume": "Le mode strict, les unions discriminées, <code>readonly</code> et <code>never</code> : ce qui rapproche TypeScript des chapitres 1 à 3, et leurs limites.",
                "sommaire": [("0:05", "TypeScript, en une phrase"), ("1:16", "Le mode strict"), ("2:19", "Les unions de littéraux"),
                             ("3:07", "Les unions discriminées"), ("3:58", "readonly et as const"), ("4:58", "L'exhaustivité avec never"),
                             ("5:50", "Limite 1 : l'immuabilité par discipline"), ("6:26", "Limite 2 : any"), ("7:01", "À retenir")],
                "retenir": ["Le mode strict rend <code>undefined</code> et <code>null</code> visibles dans les types : on ne l'enlève pas.",
                            "Unions discriminées, <code>readonly</code> et <code>never</code> donnent des types somme, des données en lecture seule et l'exhaustivité.",
                            "Ces garanties s'arrêtent à la compilation, et <code>any</code> les désactive : on l'évite."],
                "fiche": "parties 1 à 6",
                "suite": ("v2", "Vidéo 4.2 · La Todo List en TypeScript", "page"),
            },
            _v("v2", "4.2", "La Todo List en TypeScript", "environ 9 min", "Code en direct : TypeScript, React et le navigateur",
               "La même Todo List qu'en Elm et en ReScript, écrite en TypeScript et React : ce que le mode strict détecte, puis ce qu'il laisse passer quand on le retire.",
               ["Ce qu'on va construire", "Le point de départ, puis basculer et supprimer", "Filtrer", "Le statut Archivée", "Et sans le mode strict ?", "À retenir"],
               ["La même architecture qu'en Elm : un état en lecture seule, des actions en union discriminée, un reducer qui renvoie un nouvel état.",
                "Vite efface les types sans les vérifier : c'est <code>tsc</code> qui signale les erreurs.",
                "Le cas oublié n'est détecté qu'en mode strict, ou avec <code>never</code> ; sans eux, il devient un bug silencieux."],
               "partie 7", ("fiche", "Fiche de cours · Chapitre 4", "page"), code=True),
        ],
    },
    "5": {
        "titre": "Comparaison : Elm, ReScript et TypeScript",
        "intro": "Les trois langages côte à côte sur six critères, avec une note sur 5 et un exemple concret pour chacun, "
                 "puis la question qui compte en projet : lequel choisir, et dans quel cas.",
        "duree": "environ 45 min, dont 17 minutes de vidéo",
        "prerequis": "les chapitres 2, 3 et 4",
        "ordre": "les deux vidéos, la fiche de cours, puis le quiz",
        "videos": [
            {
                "cle": "v1", "num": "5.1", "titre": "Comparaison sur six critères", "duree": "11 min 25",
                "type": "Diapositives animées et deux démonstrations à l'écran",
                "resume": "Elm, ReScript et TypeScript notés sur six critères, chaque note justifiée par un exemple concret, dont le cas <code>Archivee</code> compilé dans les trois langages.",
                "sommaire": [("0:05", "Introduction"), ("0:48", "Typage"), ("2:38", "Immuabilité"), ("3:57", "Gestion des erreurs"),
                             ("6:25", "Apprentissage"), ("7:53", "Écosystème"), ("9:27", "Interopérabilité avec JavaScript et React"), ("10:42", "Synthèse")],
                "retenir": ["Elm mène sur les garanties.", "TypeScript mène sur l'adoption.", "ReScript n'est jamais dernier : c'est le compromis."],
                "fiche": "parties 1 à 8",
                "suite": ("v2", "Vidéo 5.2 · Quel langage pour quel projet ?", "page"),
            },
            _v("v2", "5.2", "Quel langage pour quel projet ?", "environ 6 min", "Diapositives",
               "Trois profils de projet et le choix argumenté pour chacun, avec deux éléments de contexte : TypeScript 7 et la gouvernance d'Elm.",
               ["Trois profils de projet", "Le choix argumenté pour chacun", "Le contexte en 2026 : TypeScript 7", "Le risque Elm : la gouvernance", "À retenir"],
               ["Pas de meilleur langage absolu : on choisit pour un projet et une équipe, avec des arguments.",
                "Le cas oublié résume la différence : Elm bloque, ReScript prévient, TypeScript dépend de sa configuration.",
                "L'immuabilité apporte la fiabilité, pas la vitesse."],
               "partie 9", ("fiche", "Fiche de cours · Chapitre 5", "page")),
        ],
    },
})

HEAD_BG, BOX_BG, MUTED = "#809AEF", "#DCE3FB", "#6B645B"


def _maj(s):
    return s[:1].upper() + s[1:]


def section_intro(ch, c):
    lignes = [("Durée", c["duree"]), ("Prérequis", c["prerequis"]), ("Ordre conseillé", c["ordre"])]
    return (f'<p style="margin:0 0 8px">{c["intro"]}</p>'
            f'<p style="margin:0;color:{MUTED};font-size:0.92em;line-height:1.6">'
            + "<br>".join(f"<b>{k} :</b> {_maj(v)}" for k, v in lignes) + "</p>")


def player(v):
    if v.get("a_venir"):
        return (f'<div style="border:2px dashed {HEAD_BG};border-radius:12px;padding:22px 20px;margin:14px 0;background:#EEF1FD;text-align:center">'
                f'<b>La vidéo {v["num"]} arrive bientôt.</b><br><span style="color:{MUTED}">{v["type"]}, avec des sous-titres en français. '
                f'En attendant, la fiche de cours couvre le même contenu.</span></div>')
    return (f'<video controls="controls" preload="metadata" style="max-width: 100%;" title="Vidéo {v["num"]} · {E(v["titre"])}">'
            f'<source src="@@MP4@@" type="video/mp4" /><track src="@@VTT@@" kind="subtitles" srclang="fr" label="Français" default="default"></track></video>')


def video_page(ch, c, v):
    somm = "".join((f'<li><span style="font-family:Roboto Mono,monospace;color:{MUTED}">{t}</span> · {E(x)}</li>' if t else f"<li>{E(x)}</li>")
                   for t, x in v["sommaire"])
    a_venir = v.get("a_venir")
    ret = "".join(f"<li>{x}</li>" for x in v["retenir"])
    k, label, kind = v["suite"]
    code = (f' Le projet complet est à télécharger : {LINK("code", c["code_label"], "resource")}.' if v.get("code") else "")
    return f"""<div style="background:{HEAD_BG};border-radius:14px;padding:20px 24px;margin-bottom:16px;color:#292521">
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">CHAPITRE {ch} · VIDÉO {v["num"]}</p>
<p style="margin:0 0 6px;font-size:1.6em;font-weight:bold;line-height:1.2">{E(v["titre"])}</p>
<p style="margin:0">{("Vidéo à venir · durée prévue " + v["duree"]) if a_venir else (v["duree"] + " · " + v["type"] + " · sous-titres en français")}</p>
</div>
<p>{v["resume"]}</p>
{player(v)}
<h3 style="color:#017AA4;margin-top:24px">{"Au programme" if a_venir else "Dans cette vidéo"}</h3>
<ul style="list-style:none;padding-left:0">{somm}</ul>
<h3 style="color:#017AA4;margin-top:24px">À retenir</h3>
<ul>{ret}</ul>
<div style="background:{BOX_BG};border-radius:10px;padding:12px 16px;margin:16px 0">
<b>À lire :</b> la {LINK("fiche", f"fiche de cours du chapitre {ch}")}, {v["fiche"]}, reprend la vidéo à votre rythme, avec le code à copier.{code}<br>
<b>Ensuite :</b> {LINK(k, label, kind)}.</div>"""


if __name__ == "__main__":
    ch, out = sys.argv[1], sys.argv[2]
    os.makedirs(out, exist_ok=True)
    c = CHAPITRES[ch]
    files = {f"section-chapitre{ch}.html": section_intro(ch, c)}
    for v in c["videos"]:
        files[f"video-{v['num']}.html"] = video_page(ch, c, v)
    for name, body in files.items():
        with open(os.path.join(out, name), "w", encoding="utf-8") as f:
            f.write(body)
    with open(os.path.join(out, "noms.json"), "w", encoding="utf-8") as f:
        json.dump({v["cle"]: f'Vidéo {v["num"]} · {v["titre"]} ({"à venir" if v.get("a_venir") else v["duree"]})' for v in c["videos"]}, f, ensure_ascii=False, indent=1)
    print("\n".join(files))
