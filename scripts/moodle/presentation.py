"""Présentation · Mode d'emploi du cours : la page d'accueil du cours sur Moodle (section 0).

Remplace l'ancienne page « Présentation du projet » (séance 1) : même activité, renommée, avec la
structure et les couleurs des pages de chapitre (bandeau pervenche, encadrés, titres bleu ESGI).
Les durées et les titres des chapitres viennent de parcours.py, pour rester d'accord avec les sections.
Usage : python3 presentation.py <dossier de sortie>   →   page-presentation.html (vue code source de l'éditeur)
Jetons remplacés au dépôt sur Moodle : @@IMG:prénom@@, l'adresse du portrait (portraits.py) dans la zone
brouillon de l'éditeur.
"""
import html, os, sys
from parcours import CHAPITRES

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
E = lambda s: html.escape(s, quote=False)
COURS = 1075
CM_BANDE_ANNONCE = "49664"

CH = {"elm": ("Elm", "#A9DCC4"), "res": ("ReScript", "#F6B8A6"), "ts": ("TypeScript", "#F3D27E")}
def chip(l): n, c = CH[l]; return f'<span style="background:{c};border-radius:6px;padding:1px 8px;font-weight:bold;font-size:0.9em;color:#292521">{n}</span>'
def note(body, bg="#DCE3FB"): return f'<div style="background:{bg};border-radius:10px;padding:12px 16px;margin:14px 0">{body}</div>'
def h(n, t): return f'<h3 style="color:#017AA4;margin-top:32px">{n} · {t}</h3>'
def code(src, lang):
    return (f'<div style="margin:12px 0">{chip(lang)}<pre style="background:#292521;color:#F5EDE1;border-radius:10px;padding:12px 16px;margin:6px 0 0;'
            f'font-size:0.9em;line-height:1.5;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere"><code>{E(src)}</code></pre></div>')
def vlink(cm, t, d, sub):
    return (f'<div style="background:#EEF1FD;border:2px solid #809AEF;border-radius:12px;padding:14px 18px;margin:14px 0">'
            f'<b>▶ <a href="/mod/page/view.php?id={cm}">{t}</a></b> <span style="color:#6B645B">({d})</span><br>'
            f'<span style="color:#6B645B;font-size:0.9em">{sub}</span></div>')
def table(head, rows):
    th = "".join(f'<th style="text-align:left;padding:8px 10px;border-bottom:2px solid #292521">{x}</th>' for x in head)
    tr = "".join("<tr>" + "".join(f'<td style="padding:8px 10px;border-bottom:1px solid #E3D9CA;vertical-align:top">{x}</td>' for x in r) + "</tr>" for r in rows)
    return f'<table style="border-collapse:collapse;width:100%;margin:12px 0"><tr>{th}</tr>{tr}</table>'
sec = lambda n, label: f'<a href="/course/view.php?id={COURS}#section-{n}">{label}</a>'

LANG = {"2": "elm", "3": "res", "4": "ts"}
rows = []
for n in ["1", "2", "3", "4", "5"]:
    c = CHAPITRES[n]
    titre = f'Chapitre {n} · {E(c["titre"])}' + (f" {chip(LANG[n])}" if n in LANG else "")
    rows.append([sec(n, titre), c["intro"].split(". ")[0].rstrip(".") + ".", c["duree"].replace("environ ", "≈ ")])
rows += [
    [sec(6, "Cas pratique · La Todo List en trois parties"), "Les trois langages sur le même exercice, à rendre ; un corrigé en vidéo.", "—"],
    [sec(7, "Conclusion"), "Ce qu'il faut retenir, et pour aller plus loin.", "—"],
    ["Évaluation finale", "Un test d'environ 40 questions sur tout le cours <span style=\"color:#6B645B\">(à venir)</span>.", "—"],
]

TEAM = [("ilia", "Ilia Choumitzky"), ("wilson", "Wilson San"), ("mohed", "Mohed Abbas"), ("iles", "Iles Asma")]
EQUIPE = "".join(
    f'<div style="display:inline-block;width:120px;margin:0 8px 8px 0;text-align:center;vertical-align:top">'
    f'<img src="@@IMG:{k}@@" alt="{n}" width="90" height="90" style="width:90px;height:90px;border-radius:50%;border:3px solid #809AEF">'
    f'<div style="font-size:0.9em;margin-top:4px">{n}</div></div>' for k, n in TEAM)

PAGE = f"""
<div style="background:#809AEF;border-radius:14px;padding:22px 26px;margin-bottom:18px;color:#292521">
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">PRÉSENTATION</p>
<p style="margin:0 0 8px;font-size:1.7em;font-weight:bold;line-height:1.2">Mode d'emploi du cours</p>
<p style="margin:0">Programmation fonctionnelle appliquée au Web avec Elm, ReScript et TypeScript. Un même petit programme, une Todo List, est écrit dans les trois langages : on voit ce que chacun garantit, et ce qu'il laisse passer.</p>
</div>

{note('''<b>À la fin du cours, vous savez :</b>
<ul style="margin:6px 0 6px">
<li>expliquer et appliquer les bases de la programmation fonctionnelle : fonctions pures, immuabilité, types somme, pattern matching ;</li>
<li>écrire la même application web en Elm, en ReScript et en TypeScript ;</li>
<li>lire et corriger les erreurs de chaque compilateur ;</li>
<li>choisir un langage selon le projet et l'équipe, et justifier ce choix.</li>
</ul>
<b>Public :</b> développeuses et développeurs web, niveau Bac+3. <b>Prérequis :</b> JavaScript (fonctions, objets, tableaux) ; React aide pour les chapitres 3 et 4, sans être indispensable. <b>Durée :</b> environ 5 heures pour les cinq chapitres, plus le cas pratique.''')}

{vlink(CM_BANDE_ANNONCE, "Vidéo 0 · Bande-annonce du cours", "1 min 10 · sans paroles", "Le cours en 70 secondes : à regarder avant de commencer.")}

{h(1, "La question du cours")}
{note("Comment les principes de la programmation fonctionnelle améliorent-ils la fiabilité, la maintenabilité et les performances des applications web modernes ?", "#FBEFCB")}
<p>Le cours y répond sur trois langages qui compilent vers JavaScript, du plus strict au plus répandu : {chip("elm")}, {chip("res")} et {chip("ts")}. Il ne désigne pas de gagnant : il donne des critères pour choisir.</p>

{h(2, "Le parcours")}
{table(["Section", "Contenu", "Durée"], rows)}
<p>Suivez les chapitres dans l'ordre : chacun s'appuie sur le précédent, et le chapitre 5 compare ce que les chapitres 2 à 4 ont montré.</p>

{h(3, "Le fil rouge : la Todo List")}
<p>Tous les chapitres codent la même Todo List : une liste de tâches, avec un titre et un statut. Les noms sont les mêmes partout, dans les vidéos, les fiches et le code.</p>
{code('''type Statut
    = Active
    | Faite
    | Archivee''', "elm")}
<p>Le statut <b>Archivée</b> est ajouté en cours de route et volontairement oublié à un endroit du code. C'est l'expérience centrale du cours : Elm refuse de compiler, ReScript avertit, TypeScript ne bloque qu'en mode strict.</p>

{h(4, "Comment suivre un chapitre")}
<ol>
<li><b>Le résumé de la section</b> donne la durée, les prérequis et l'ordre conseillé.</li>
<li><b>Les vidéos</b> (5 à 12 minutes, sous-titrées en français), avec un sommaire minuté et l'essentiel à retenir.</li>
<li><b>La fiche de cours</b> reprend les vidéos à votre rythme, avec le code à copier.</li>
<li><b>Le code source</b> de la Todo List (chapitres 2 à 4), à télécharger et à faire tourner.</li>
<li><b>Le quiz</b> du chapitre, pour vérifier les notions avant de passer au suivant.</li>
</ol>
<p>Les termes techniques sont liés au <b>glossaire</b> du cours : un clic sur un mot souligné ouvre sa définition.</p>
{note("<b>Les chapitres s'ouvrent dans l'ordre.</b> Le quiz s'ouvre quand vous avez ouvert toutes les vidéos et la fiche de cours du chapitre. Le chapitre suivant s'ouvre quand vous avez terminé une tentative du quiz, quelle que soit votre note.")}

{h(5, "Évaluation")}
<ul>
<li><b>Les quiz de chapitre</b> portent sur les mêmes notions que le test final : ils servent d'entraînement.</li>
<li><b>Le cas pratique</b> applique les trois langages à la Todo List ; son corrigé est en vidéo.</li>
<li><b>Le test final</b>, d'environ 40 questions, porte sur tout le cours.</li>
</ul>

{h(6, "L'équipe")}
<p>Le cours est conçu et réalisé par quatre étudiants du groupe 5IW2 de l'ESGI Paris.</p>
<div style="margin:10px 0 6px">{EQUIPE}</div>
<p style="color:#6B645B">Mentor : Amin Nairi.</p>

{note('<b>Pour commencer :</b> la <a href="/mod/page/view.php?id=' + CM_BANDE_ANNONCE + '">bande-annonce</a>, puis ' + sec(1, "le chapitre 1 · Les bases fonctionnelles") + '.')}
"""

with open(os.path.join(OUT, "page-presentation.html"), "w", encoding="utf-8") as f:
    f.write(PAGE.strip() + "\n")
print("page-presentation.html")
