"""Chapitre 5 · Comparaison : contenu Moodle (page de cours, 10 questions, glossaire).

Un seul fichier source pour quatre sorties, dans membres/C-mohed/moodle/ :
  page-chapitre5.html              fragment HTML à coller dans l'éditeur de la page Moodle (vue code source)
  questions-chapitre5-gift.txt     10 questions à importer dans la banque de questions (format GIFT)
  glossaire-chapitre5.xml          8 articles à importer dans l'activité Glossaire (format XML de Moodle)
  relecture-moodle-chapitre5.html  page de relecture : la page de cours, les questions avec leurs réponses, le glossaire
Usage : python3 chapitre5.py <dossier de sortie>
"""
import html, os, re, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
E = lambda s: html.escape(s, quote=False)

# ------------------------------------------------------------------ styles (inline : Moodle retire les <style>)
CH = {"elm": ("Elm", "#A9DCC4"), "res": ("ReScript", "#F6B8A6"), "ts": ("TypeScript", "#F3D27E"), "js": ("JavaScript", "#E3D9CA"), "json": ("rescript.json", "#E3D9CA")}
def chip(l): n, c = CH[l]; return f'<span style="background:{c};border-radius:6px;padding:1px 8px;font-weight:bold;font-size:0.9em;color:#292521">{n}</span>'
def code(src, lang="js"):
    return (f'<div style="margin:12px 0">{chip(lang)}<pre style="background:#292521;color:#F5EDE1;border-radius:10px;padding:12px 16px;margin:6px 0 0;'
            f'font-size:0.9em;line-height:1.5;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere"><code>{E(src)}</code></pre></div>')
def note(body, bg="#DCE3FB"): return f'<div style="background:{bg};border-radius:10px;padding:12px 16px;margin:14px 0">{body}</div>'
def h(n, t): return f'<h3 style="color:#017AA4;margin-top:32px">{n} · {t}</h3>'
def video(n, t, d): return (f'<div style="border:2px dashed #809AEF;border-radius:12px;padding:16px 20px;margin:14px 0;background:#EEF1FD">'
                            f'<b>▶ Vidéo {n} · {t}</b> <span style="color:#6B645B">({d})</span><br>'
                            f'<span style="color:#6B645B;font-size:0.9em">À remplacer par la vidéo déposée : bouton Multimédia de l\'éditeur, fichier <code>FYC-{n}-….mp4</code>, puis supprimer cet encadré.</span></div>')
def vlink(cm, t, d, sub):  # encadré cliquable vers la page de la vidéo (parcours du chapitre)
    return (f'<div style="background:#EEF1FD;border:2px solid #809AEF;border-radius:12px;padding:14px 18px;margin:14px 0">'
            f'<b>▶ <a href="/mod/page/view.php?id={cm}">{t}</a></b> <span style="color:#6B645B">({d})</span><br>'
            f'<span style="color:#6B645B;font-size:0.9em">{sub}</span></div>')
def table(head, rows):
    th = "".join(f'<th style="text-align:left;padding:8px 10px;border-bottom:2px solid #292521">{x}</th>' for x in head)
    tr = "".join("<tr>" + "".join(f'<td style="padding:8px 10px;border-bottom:1px solid #E3D9CA;vertical-align:top">{x}</td>' for x in r) + "</tr>" for r in rows)
    return f'<table style="border-collapse:collapse;width:100%;margin:12px 0">{f"<tr>{th}</tr>"}{tr}</table>'
c = lambda s: f"<code>{E(s)}</code>"

# ------------------------------------------------------------------ page de cours
NOTE_BG = {5: "#809AEF", 4: "#BCCBF3", 3: "#DCE3FB", 2: "#F5EDE1"}
def score(n): return f'<span style="display:inline-block;min-width:2.2em;text-align:center;background:{NOTE_BG[n]};border-radius:6px;padding:2px 0;font-weight:bold">{n}</span>'
def notes(e, r, t): return (f'<p style="margin:8px 0 0"><b>Notes :</b> {chip("elm")} {score(e)} &nbsp; {chip("res")} {score(r)} &nbsp; {chip("ts")} {score(t)}</p>')
GRILLE = [("Typage", 5, 5, 4), ("Immuabilité", 5, 4, 2), ("Gestion des erreurs", 5, 4, 3),
          ("Apprentissage", 2, 3, 4), ("Écosystème", 2, 4, 5), ("Interopérabilité JS / React", 2, 5, 5)]

PAGE = f"""
<div style="background:#809AEF;border-radius:14px;padding:22px 26px;margin-bottom:18px;color:#292521">
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">CHAPITRE 5</p>
<p style="margin:0 0 8px;font-size:1.7em;font-weight:bold;line-height:1.2">Comparaison : Elm, ReScript et TypeScript</p>
<p style="margin:0">Les chapitres 2 à 4 ont écrit la même Todo List dans les trois langages. Ce chapitre les met côte à côte sur six critères, avec une note sur 5 et un exemple concret pour chacun, puis répond à la question qui compte en projet : lequel choisir, et dans quel cas.</p>
</div>

{note('''<b>À la fin de ce chapitre, vous savez :</b>
<ul style="margin:6px 0 6px">
<li>comparer Elm, ReScript et TypeScript sur six critères : typage, immuabilité, gestion des erreurs, apprentissage, écosystème, interopérabilité ;</li>
<li>justifier chaque note par un exemple de code ;</li>
<li>lire la grille par tendance : les garanties d'un côté, l'adoption de l'autre ;</li>
<li>recommander un langage selon le projet et l'équipe.</li>
</ul>
<b>Durée :</b> environ 45 min, dont 16 minutes de vidéo. <b>Prérequis :</b> les chapitres 2, 3 et 4 (la Todo List dans les trois langages).''')}

{h(1, "Six critères, une note sur 5")}
{vlink("49659", "Vidéo 5.1 · Comparaison sur six critères", "11 min 25 · sous-titres en français", "Les parties 1 à 8 de cette fiche reprennent la vidéo à votre rythme.")}
<p>L'objectif n'est pas de désigner un gagnant, mais de savoir lequel choisir selon le projet. Les trois premiers critères mesurent les <b>garanties</b> : ce que le compilateur empêche. Les trois derniers mesurent l'<b>adoption</b> : ce que coûte le langage à une équipe et à un projet existant.</p>
{note("Les notes sont une <b>appréciation de notre équipe</b>, pas une mesure. Ce qui compte, ce sont les arguments donnés pour chacune, et vous pouvez ne pas être d'accord.", "#FBEFCB")}

{h(2, "Typage : ce que le compilateur attrape")}
<p>{chip("elm")} n'a pas de {c("null")} : une valeur qui peut manquer a le type {c("Maybe")}, et le cas « absent » est obligatoire. {chip("res")} fait de même avec {c("option")}, et son inférence évite presque toutes les annotations. {chip("ts")} ajoute des types par-dessus JavaScript, et ce typage est <b>volontairement incomplet</b> :</p>
{code('''const taches: Tache[] = [];
const premiere = taches[0];       // type : Tache
premiere.titre.toUpperCase();     // compile… puis plante
// TypeError: Cannot read properties of undefined (reading 'titre')''', "ts")}
<p>Même en mode strict, TypeScript suppose que la case d'un tableau existe. En Elm, {c("List.head taches")} renvoie un {c("Maybe Tache")} ; en ReScript, {c("taches->Array.get(0)")} renvoie un {c("option<tache>")}. Le tableau vide est traité, ou le code ne compile pas. (En TypeScript, l'option {c("noUncheckedIndexedAccess")}, qui ne fait pas partie du mode strict, corrige ce cas précis.)</p>
{notes(5, 5, 4)}

{h(3, "Immuabilité : peut-on modifier une donnée ?")}
<p>Marquer une tâche comme faite s'écrit de la même façon dans les trois langages : on crée une nouvelle tâche. La différence, c'est ce que le langage <b>permet</b> en plus.</p>
{table(["", "Nouvelle valeur", "Ce qui reste possible"], [
 [chip("elm"), c("{ t | statut = Faite }"), "rien : aucune syntaxe ne modifie une valeur"],
 [chip("res"), c("{...t, statut: Faite}"), c("taches->Array.push(t)") + " (tableau JavaScript) et les champs " + c("mutable")],
 [chip("ts"), c('({ ...t, statut: "faite" })'), c("taches.push(t)") + ", même avec " + c("const") + " ; " + c("readonly") + " n'agit qu'à la compilation"]])}
<p>{c("const")} interdit de réaffecter la variable, pas de modifier son contenu. En TypeScript, l'immuabilité est une discipline d'équipe ; en Elm, c'est une règle du langage.</p>
{note("<b>L'immuabilité apporte la fiabilité, pas la vitesse.</b> Elm n'est pas plus rapide parce que ses données sont immuables. Il est plus fiable : aucune fonction ne peut modifier vos données dans votre dos.")}
{notes(5, 4, 2)}

{h(4, "Gestion des erreurs : l'échec et le cas oublié")}
<p>Premier point : comment le langage représente un échec. Pour convertir une saisie en nombre :</p>
{table(["", "Appel", "Type du résultat"], [
 [chip("elm"), c("String.toInt saisie"), c("Maybe Int") + " : réussite ou échec, les deux sont à traiter"],
 [chip("res"), c("Int.fromString(saisie)"), c("option<int>") + " : même principe"],
 [chip("ts"), c("parseInt(saisie)"), c("number") + " : " + c("NaN") + " si la saisie est invalide, sans avertissement"]])}
<p>Elm et ReScript ont aussi un type {c("Result")} pour un échec qui porte une explication. TypeScript s'appuie sur les exceptions de JavaScript, que le type d'une fonction n'annonce jamais.</p>
<p>Second point : le <b>cas oublié</b>, le fil rouge du cours. On ajoute le statut « Archivée » et on oublie de le traiter dans l'affichage :</p>
{table(["", "Message du compilateur", "Verdict"], [
 [chip("elm"), c("MISSING PATTERNS") + " … " + c("Archivee"), "<b>Bloque</b> : rien ne compile"],
 [chip("res"), c("Warning number 8"), "<b>Prévient</b> : le code compile, et lève " + c("Match_failure") + " à l'exécution (chapitre 3)"],
 [chip("ts"), c("TS2366") + ", en mode strict seulement", "<b>Dépend de la configuration</b> : sans mode strict, un bug silencieux (chapitre 4)"]])}
{notes(5, 4, 3)}

{h(5, "Apprentissage : le coût d'entrée")}
{table(["", "Facile", "Difficile"], [
 [chip("elm"), "un petit langage ; des messages d'erreur parmi les plus clairs", "tout est nouveau : syntaxe, architecture, décodeurs JSON, ports ; pas de retour au JavaScript habituel"],
 [chip("res"), "une syntaxe proche de JavaScript", "les concepts d'OCaml, les bindings à écrire, moins de ressources pour apprendre"],
 [chip("ts"), "opérationnel le premier jour : du JavaScript est déjà presque du TypeScript", "les génériques avancés ; le style fonctionnel, que rien n'impose"]])}
<p>C'est le premier critère où l'ordre s'inverse : ce qui protège le plus coûte le plus à apprendre.</p>
{notes(2, 3, 4)}

{h(6, "Écosystème : bibliothèques, outils, recrutement")}
<ul>
<li>{chip("elm")} Un catalogue de paquets réduit mais cohérent, une documentation excellente, de bons outils ({c("elm-format")}, {c("elm-test")}, {c("elm-review")}). Quand une bibliothèque manque, il faut passer par JavaScript, avec des ports.</li>
<li>{chip("res")} Tout npm est utilisable, à condition d'écrire les bindings. Ceux de React sont officiels et maintenus. Une communauté plus petite, mais active.</li>
<li>{chip("ts")} Presque tous les paquets npm ont des types, fournis par leurs auteurs ou par DefinitelyTyped. Angular, React, Vue et Node le prennent en charge, les éditeurs le comprennent nativement, et c'est le profil le plus simple à recruter.</li>
</ul>
<p>Un écosystème ne se rattrape pas par la qualité du langage : il se construit avec le temps et le nombre d'utilisateurs. En entreprise, c'est souvent ce critère qui décide.</p>
{notes(2, 4, 5)}

{h(7, "Interopérabilité avec JavaScript et React")}
{code('''port sauvegarder : String -> Cmd msg
-- un message envoyé à JavaScript, jamais un appel direct''', "elm")}
{code('''@module("date-fns")
external format: (Date.t, string) => string = "format"''', "res")}
{code('''// tsconfig.json : "allowJs": true
// les fichiers .js et .ts cohabitent : on migre fichier par fichier''', "ts")}
<p>Elm vit dans son propre monde : on peut monter une application Elm dans une page React, mais on maintient alors deux mondes séparés. ReScript est conçu pour cohabiter : une déclaration suffit pour appeler du JavaScript, et le code produit s'importe comme n'importe quel module. TypeScript reste du JavaScript avec des types.</p>
{notes(2, 5, 5)}

{h(8, "La grille complète")}
{table(["Critère", chip("elm"), chip("res"), chip("ts")], [[n, score(e), score(r), score(t)] for n, e, r, t in GRILLE])}
<p>Lisez-la par tendance plutôt que ligne par ligne :</p>
<ul>
<li>sur les <b>garanties</b> (les trois premières lignes), Elm est en tête ;</li>
<li>sur l'<b>adoption</b> (les trois dernières), TypeScript passe devant ;</li>
<li>ReScript n'est <b>jamais dernier</b> : presque les garanties d'Elm, presque l'intégration de TypeScript.</li>
</ul>
<p>C'est la grille que vous remplissez dans la partie 3 du cas pratique, avec vos propres arguments.</p>

{h(9, "Quel langage pour quel projet ?")}
{vlink("49658", "Vidéo 5.2 · Quel langage pour quel projet ?", "vidéo à venir · environ 6 min", "La partie 9 de cette fiche couvre le même contenu.")}
<p>Aucun langage ne gagne partout. Le bon choix dépend de ce que le projet valorise :</p>
{table(["Le projet…", "Le choix", "Pourquoi"], [
 ["doit être fiable avant tout (une application métier, une petite équipe qui peut se former)", chip("elm"), "le compilateur écarte presque toutes les erreurs à l'exécution ; le typage strict compense un écosystème réduit"],
 ["a une équipe déjà sur React, qui veut plus de garanties", chip("res"), "plus de sécurité, sans réécrire le JavaScript existant : on ajoute ReScript composant par composant"],
 ["est un projet existant, une grande équipe, ou doit recruter", chip("ts"), "code existant et recrutement facile, à condition d'activer le mode strict"]])}
<p>Deux éléments de contexte en 2026 :</p>
<ul>
<li><b>TypeScript 7</b> a été réécrit en Go. D'après Microsoft, la compilation de VS Code passe de 125,7 secondes à 10,6 secondes, environ 12 fois plus vite. Le langage ne change pas, mais l'outil devient bien plus rapide sur les gros projets.</li>
<li><b>Elm</b> est porté pour l'essentiel par son créateur, Evan Czaplicki, avec des versions rares. Avant de choisir Elm pour un projet long, on vérifie qui pourra maintenir le code et ses dépendances.</li>
</ul>
{note("Le bon choix dépend moins du langage que du projet : ses objectifs, l'équipe qui le maintient et ses contraintes.")}

{h(10, "À retenir")}
<ul>
<li>Elm mène sur les garanties, TypeScript sur l'adoption, ReScript est le compromis.</li>
<li>Le cas oublié résume la différence : Elm bloque, ReScript prévient, TypeScript dépend de sa configuration.</li>
<li>L'immuabilité apporte la fiabilité, pas la vitesse.</li>
<li>Les notes sont des appréciations : on choisit un langage pour un projet, avec des arguments.</li>
</ul>
{note("<b>Testez-vous.</b> Le quiz du chapitre compte 10 questions ; tentatives illimitées, sans note. Ces questions reviennent dans l'examen final. <b>Ensuite :</b> le cas pratique en trois parties, puis la grille de comparaison à remplir.")}
<p style="color:#6B645B;font-size:0.9em"><b>Pour aller plus loin.</b> Elm, « The Elm Architecture » et « JavaScript Interop » (guide.elm-lang.org) · ReScript, « Interop Cheatsheet » (rescript-lang.org/docs/manual) · Microsoft, annonce de TypeScript 7, 8 juillet 2026 (devblogs.microsoft.com/typescript) · Gleam et PureScript, d'autres langages fonctionnels compilés en JavaScript.</p>
"""

# ------------------------------------------------------------------ questions
# (titre, énoncé HTML, [(réponse HTML, correcte, retour)])
Q = [
 ("5.01 Garanties et adoption", "D'après la grille du cours, quelle phrase résume le mieux la comparaison ?", [
   ("Elm mène sur les garanties, TypeScript sur l'adoption, ReScript n'est jamais dernier", True, "C'est la lecture par tendance : trois critères de garanties, trois d'adoption."),
   ("Elm est le meilleur langage sur tous les critères", False, "Elm est dernier sur l'apprentissage, l'écosystème et l'interopérabilité."),
   ("TypeScript est le meilleur langage sur tous les critères", False, "TypeScript est derrière Elm sur le typage, l'immuabilité et la gestion des erreurs."),
   ("ReScript est le premier sur tous les critères", False, "ReScript n'est jamais dernier, mais il n'est pas toujours premier.")]),
 ("5.02 Le tableau vide", "En TypeScript, mode strict, " + c("const premiere = taches[0];") + " avec " + c("taches") + " vide, puis " + c("premiere.titre") + ". Que se passe-t-il ?", [
   ("Le code compile, puis lève une " + c("TypeError") + " à l'exécution", True, "TypeScript suppose que la case existe : " + c("premiere") + " est de type " + c("Tache") + "."),
   ("Le compilateur refuse : " + c("premiere") + " est peut-être " + c("undefined"), False, "Le mode strict ne couvre pas l'accès par indice ; il faut " + c("noUncheckedIndexedAccess") + "."),
   (c("premiere.titre") + " vaut une chaîne vide", False, c("premiere") + " vaut " + c("undefined") + " : lire un champ lève une exception."),
   ("Le navigateur ignore la ligne", False, "Lire un champ de " + c("undefined") + " lève une " + c("TypeError") + ".")]),
 ("5.03 const", "En TypeScript, que permet " + c("const taches: Tache[] = []") + " ?", [
   (c("taches.push(t)") + " : " + c("const") + " interdit seulement de réaffecter la variable", True, "Le contenu reste modifiable ; " + c("readonly") + " ou " + c("ReadonlyArray") + " l'interdisent, à la compilation."),
   ("Rien : " + c("const") + " rend le tableau immuable", False, c("const") + " porte sur la variable, pas sur son contenu."),
   (c("taches = []") + " : on peut réaffecter, mais pas modifier", False, "C'est l'inverse : la réaffectation est interdite."),
   ("Rien : " + c("push") + " n'existe pas en TypeScript", False, c("push") + " est la méthode des tableaux JavaScript, disponible en TypeScript.")]),
 ("5.04 Immuabilité et vitesse", "Que dit le cours sur l'immuabilité d'Elm ?", [
   ("Elle apporte la fiabilité, pas la vitesse", True, "Aucune fonction ne peut modifier vos données dans votre dos ; la rapidité est une autre question."),
   ("Elle rend Elm plus rapide que JavaScript", False, "C'est une idée reçue que le cours corrige."),
   ("Elle empêche toute erreur à l'exécution", False, "Ce sont les types et l'exhaustivité qui évitent les erreurs à l'exécution ; l'immuabilité empêche les modifications cachées."),
   ("Elle est optionnelle en Elm", False, "En Elm, aucune syntaxe ne modifie une valeur.")]),
 ("5.05 Convertir une saisie", "Que renvoie " + c('parseInt("abc")') + " en TypeScript ?", [
   (c("NaN") + ", de type " + c("number") + ", sans avertissement", True, "L'échec n'apparaît pas dans le type, contrairement à " + c("Maybe Int") + " en Elm et " + c("option<int>") + " en ReScript."),
   (c("undefined"), False, c("parseInt") + " renvoie toujours un " + c("number") + "."),
   ("Une exception", False, c("parseInt") + " ne lève pas d'exception sur une saisie invalide."),
   ("Une erreur de compilation", False, "Le compilateur ne connaît pas le contenu de la chaîne.")]),
 ("5.06 Le cas oublié", "On ajoute " + c("Archivee") + " au statut sans le traiter dans l'affichage. Quel compilateur <b>refuse toujours</b> de compiler ?", [
   ("Elm", True, "Elm signale " + c("MISSING PATTERNS") + " et ne produit rien : il bloque."),
   ("ReScript", False, "ReScript affiche l'avertissement 8, mais compile : il prévient."),
   ("TypeScript", False, "TypeScript ne signale l'oubli (TS2366) qu'en mode strict : il dépend de la configuration."),
   ("Aucun des trois", False, "Elm refuse toujours un " + c("case") + " non exhaustif.")]),
 ("5.07 Le coût d'entrée", "Sur le critère « Apprentissage », pourquoi Elm reçoit-il la note la plus basse ?", [
   ("Tout est nouveau pour un développeur JavaScript, sans retour possible au JavaScript habituel", True, "Syntaxe, architecture, décodeurs JSON et ports s'apprennent ensemble."),
   ("Ses messages d'erreur sont difficiles à comprendre", False, "C'est l'inverse : ils sont parmi les plus clairs qui existent."),
   ("C'est un très gros langage", False, "Elm est un petit langage."),
   ("Il n'a pas de documentation", False, "Sa documentation est excellente.")]),
 ("5.08 L'interopérabilité d'Elm", "Comment une application Elm échange-t-elle avec du JavaScript ?", [
   ("Par des ports : des messages envoyés et reçus, jamais un appel direct", True, "Elm garde ses garanties en isolant le JavaScript derrière les ports."),
   ("En appelant directement n'importe quelle fonction JavaScript", False, "Elm n'appelle jamais de JavaScript directement."),
   ("Avec " + c("external") + " et " + c("@module"), False, "C'est la syntaxe de ReScript."),
   ("Avec " + c('"allowJs": true'), False, "C'est une option de TypeScript.")]),
 ("5.09 Migrer un projet", "Une équipe a une grosse application en JavaScript et React, et veut plus de garanties sans tout réécrire. Que conseille le cours ?", [
   ("ReScript ou TypeScript, qu'on introduit fichier par fichier", True, "Les deux ont la note 5 en interopérabilité ; ReScript apporte plus de garanties, TypeScript un écosystème plus large."),
   ("Elm, en réécrivant toute l'application", False, "Réécrire tout est coûteux ; Elm vit dans son propre monde."),
   ("Aucun changement : les garanties ne s'ajoutent pas à un projet existant", False, "TypeScript et ReScript s'ajoutent progressivement."),
   ("Elm, monté dans chaque composant React", False, "On peut monter Elm dans React, mais on maintient alors deux mondes séparés.")]),
 ("5.10 L'écosystème", "Pourquoi TypeScript a-t-il la note 5 sur l'écosystème ?", [
   ("Presque tous les paquets npm ont des types, et les principaux frameworks le prennent en charge", True, "Types fournis par les auteurs ou par DefinitelyTyped ; Angular, React, Vue et Node."),
   ("Son compilateur est le plus strict des trois", False, "Ce n'est pas le cas, et ce serait le critère « Typage »."),
   ("Il n'a besoin d'aucune bibliothèque", False, "Il les utilise toutes, avec leurs types."),
   ("Il remplace React", False, "TypeScript s'utilise avec React ; il ne le remplace pas.")]),
]

# ------------------------------------------------------------------ glossaire
# (concept, alias, définition, sensible à la casse, lien automatique)
G = [
 ("Typage graduel", ["typage progressif"], f"Typage qu'on ajoute petit à petit à un langage non typé : on peut typer une partie du code seulement, et la vérification s'arrête là où les types manquent ({c('any')}). C'est le principe de TypeScript par rapport à JavaScript.", 0, 1),
 ("Interopérabilité", [], "Capacité d'un langage à fonctionner avec du code écrit dans un autre langage. Dans ce cours : appeler du JavaScript, et être appelé par lui, dans un projet React existant. Elm passe par des ports, ReScript par des bindings, TypeScript est déjà du JavaScript.", 0, 1),
 ("Écosystème", [], "Tout ce qui entoure un langage : bibliothèques, outils, documentation, communauté, offres d'emploi. Critère de la grille du chapitre 5, souvent décisif en entreprise.", 0, 1),
 ("NaN", [], f"« Not a Number » : valeur de type {c('number')} que JavaScript renvoie quand un calcul ou une conversion échoue, par exemple {c('parseInt(\"abc\")')}. Rien dans le type n'annonce l'échec, contrairement à {c('Maybe Int')} ou {c('option<int>')}.", 1, 0),
 ("Exception", ["exceptions"], f"Erreur levée pendant l'exécution, qui interrompt le programme si personne ne la rattrape ({c('throw')}, {c('try')} / {c('catch')}). Le type d'une fonction ne dit pas si elle peut en lever : c'est pourquoi Elm les remplace par {c('Maybe')} et {c('Result')}.", 0, 1),
 ("Result", [], f"Type d'un calcul qui réussit ou échoue avec une explication : {c('Ok valeur')} ou {c('Err erreur')} en Elm, {c('Ok(valeur)')} ou {c('Error(erreur)')} en ReScript. Comme {c('Maybe')}, il oblige à traiter l'échec.", 1, 0),
 ("DefinitelyTyped", ["@types"], f"Dépôt communautaire de déclarations de types pour les bibliothèques JavaScript qui n'en fournissent pas. Elles s'installent sous la forme de paquets {c('@types/…')}, par exemple {c('@types/react')}.", 1, 1),
 ("Migration progressive", [], f"Passage d'un projet à un nouveau langage fichier par fichier, sans tout réécrire. En TypeScript, l'option {c('\"allowJs\": true')} fait cohabiter fichiers {c('.js')} et {c('.ts')} ; en ReScript, chaque module produit s'importe depuis le JavaScript existant.", 0, 1),
]

# ------------------------------------------------------------------ sorties
def gift_esc(s):   # caractères spéciaux du format GIFT
    return re.sub(r'([~=#{}:\\])', r'\\\1', s)
cat = "$CATEGORY: $course$/top/Chapitre 5 - Comparaison"
gift = ["// Chapitre 5 · Comparaison · 10 questions pour la banque (import : Banque de questions → Importer → GIFT)", "// Choix unique, une seule bonne réponse, retour sur chaque réponse.", cat, ""]
for title, stem, answers in Q:
    assert sum(ok for _, ok, _ in answers) == 1
    lines = [f"::{gift_esc(title)}::[html]{gift_esc(stem)} {{"]
    for a, ok, fb in answers:
        lines.append(f"\t{'=' if ok else '~'}{gift_esc(a)}#{gift_esc(fb)}")
    lines.append("}")
    gift += lines + [""]
open(os.path.join(OUT, "questions-chapitre5-gift.txt"), "w", encoding="utf-8").write("\n".join(gift))

X = lambda s: html.escape(s, quote=True)
entries = []
for concept, aliases, d, cs, link in G:
    al = "".join(f"<ALIAS><NAME>{X(a)}</NAME></ALIAS>" for a in aliases)
    entries.append(f"""    <ENTRY>
      <CONCEPT>{X(concept)}</CONCEPT>
      <DEFINITION>{X('<p>' + d + '</p>')}</DEFINITION>
      <FORMAT>1</FORMAT>
      <USEDYNALINK>{link}</USEDYNALINK>
      <CASESENSITIVE>{cs}</CASESENSITIVE>
      <FULLMATCH>1</FULLMATCH>
      <TEACHERENTRY>1</TEACHERENTRY>
      {f'<ALIASES>{al}</ALIASES>' if al else ''}
    </ENTRY>""")
xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<GLOSSARY>
  <INFO>
    <NAME>Glossaire</NAME>
    <INTRO></INTRO>
    <INTROFORMAT>1</INTROFORMAT>
    <ALLOWDUPLICATEDENTRIES>0</ALLOWDUPLICATEDENTRIES>
    <DISPLAYFORMAT>dictionary</DISPLAYFORMAT>
    <SHOWSPECIAL>1</SHOWSPECIAL>
    <SHOWALPHABET>1</SHOWALPHABET>
    <SHOWALL>1</SHOWALL>
    <ALLOWCOMMENTS>0</ALLOWCOMMENTS>
    <USEDYNALINK>1</USEDYNALINK>
    <DEFAULTAPPROVAL>1</DEFAULTAPPROVAL>
    <GLOBALGLOSSARY>0</GLOBALGLOSSARY>
    <ENTBYPAGE>10</ENTBYPAGE>
    <ENTRIES>
{chr(10).join(entries)}
    </ENTRIES>
  </INFO>
</GLOSSARY>
"""
open(os.path.join(OUT, "glossaire-chapitre5.xml"), "w", encoding="utf-8").write(xml)

frag = "<!-- Chapitre 5 · Comparaison : à coller dans l'éditeur Moodle, vue « code source » (bouton </>). -->\n" + PAGE.strip() + "\n"
open(os.path.join(OUT, "page-chapitre5.html"), "w", encoding="utf-8").write(frag)

# ------------------------------------------------------------------ page de relecture
text_len = len(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", PAGE)).strip())
qhtml = "".join(f"""<div class="q"><p class="qt"><span class="qn">{t.split()[0]}</span>{stem}</p><ul>{''.join(f'<li class="{"ok" if ok else ""}">{"✓" if ok else "✗"} {a}<br><small>{fb}</small></li>' for a, ok, fb in ans)}</ul></div>""" for t, stem, ans in Q)
ghtml = "".join(f"""<div class="g"><b>{concept}</b>{f' <small>· aussi : {", ".join(aliases)}</small>' if aliases else ''}{'' if link else ' <small>· pas de lien automatique</small>'}<p>{d}</p></div>""" for concept, aliases, d, cs, link in G)
review = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relecture · Chapitre 5 sur Moodle</title>
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700&family=Roboto+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
body{{margin:0;background:#F5EDE1;color:#292521;font:16px/1.6 Roboto,system-ui,sans-serif}}code{{font-family:"Roboto Mono",monospace;font-size:.88em}}
.wrap{{max-width:980px;margin:0 auto;padding:0 28px}}header{{background:#809AEF;padding:32px 0 28px}}
.kick{{font:700 13px/1 Roboto;letter-spacing:.12em;text-transform:uppercase;margin:0 0 10px}}h1{{font:700 34px/1.15 Roboto;margin:0 0 8px}}
h2{{font:700 24px/1.25 Roboto;color:#017AA4;margin:36px 0 10px}}.card{{background:#fff;border-radius:14px;padding:18px 22px;margin:12px 0}}
.page{{background:#fff;border-radius:14px;padding:26px 30px;box-shadow:0 0 0 1px #E3D9CA}}
.q{{background:#fff;border-radius:14px;padding:16px 22px;margin:10px 0}}.qt{{font-weight:500;margin:0 0 8px}}.qn{{font:700 13px "Roboto Mono",monospace;background:#292521;color:#F5EDE1;border-radius:6px;padding:3px 7px;margin-right:10px}}
.q ul{{list-style:none;margin:0;padding:0}}.q li{{padding:6px 10px;border-radius:8px;margin:3px 0;color:#6B645B}}.q li.ok{{background:#DDEFE4;color:#292521}}.q small{{color:#6B645B}}
.g{{background:#fff;border-radius:12px;padding:12px 20px;margin:8px 0}}.g p{{margin:4px 0 0}}.g small{{color:#6B645B}}
ol li{{margin:4px 0}}footer{{color:#6B645B;font-size:13px;padding:26px 0 40px}}
</style></head><body>
<header><div class="wrap"><p class="kick">Relecture · Chapitre 5 · Mohed Abbas</p><h1>La page, le quiz et le glossaire du chapitre 5</h1>
<p style="margin:0">Le contenu Moodle du chapitre 5, à relire avant l'import : la page de cours telle qu'elle s'affichera, les 10 questions avec la bonne réponse en vert, et les 8 articles du glossaire.</p></div></header>
<main class="wrap">
<h2>Les fichiers et comment les importer</h2>
<div class="card"><ol>
<li><b>Page de cours</b> · <code>page-chapitre5.html</code> ({text_len:,} signes de texte).<br>Dans la section « Chapitre 5 · Comparaison », ajouter une activité Page nommée « Chapitre 5 · Comparaison : Elm, ReScript et TypeScript », passer l'éditeur en code source (bouton <code>&lt;/&gt;</code>) et coller le contenu du fichier. Remplacer ensuite chaque encadré « ▶ Vidéo » par la vidéo déposée (bouton Multimédia) : la 5.1 au 4 janvier, la 5.2 au 15 janvier. Cette page remplace le livre « Comparaison de Elm, ReScript et TypeScript » et l'ancienne page <i>Tableau comparatif</i>, à retirer en même temps.</li>
<li><b>Questions</b> · <code>questions-chapitre5-gift.txt</code>.<br>Banque de questions → Importer → format GIFT → déposer le fichier. Les 10 questions arrivent dans la catégorie « Chapitre 5 - Comparaison ». Le quiz du chapitre : 5 questions aléatoires de cette catégorie, tentatives illimitées.</li>
<li><b>Glossaire</b> · <code>glossaire-chapitre5.xml</code>.<br>Activité Glossaire (section Présentation) → Importer des articles → déposer le fichier, destination « Glossaire actuel ». Les termes deviennent des liens dans toutes les pages si le filtre « Liens automatiques du glossaire » est activé pour le cours.</li>
</ol></div>
<h2>La page de cours</h2>
<div class="page">{PAGE}</div>
<h2>Les 10 questions</h2>
<p style="color:#6B645B;margin:0 0 6px">Choix unique, une seule bonne réponse sans ambiguïté, un retour d'une phrase sur chaque réponse. Répartition : lecture de la grille 1, typage 1, immuabilité 2, gestion des erreurs 2, apprentissage 1, interopérabilité 2, écosystème 1. Les questions portent sur les arguments, pas sur la valeur exacte d'une note.</p>
{qhtml}
<h2>Les 8 articles du glossaire</h2><p style="color:#6B645B;margin:0 0 6px"><code>NaN</code> et <code>Result</code> n'ont pas de lien automatique (noms de code, sensibles à la casse). Les termes déjà définis ailleurs ne sont pas repris : <code>Maybe</code> et Exhaustivité (chapitre 1), Port (chapitre 2), <code>option</code> et Binding (chapitre 3), Mode strict et <code>any</code> (chapitre 4).</p>
{ghtml}
</main><footer><div class="wrap">Projet FYC · 5IW2 · Généré par <code>scripts/moodle/chapitre5.py</code> : une correction se fait dans ce fichier, puis on régénère les quatre sorties.</div></footer></body></html>"""
open(os.path.join(OUT, "relecture-moodle-chapitre5.html"), "w", encoding="utf-8").write(review)
print(f"page : {text_len} signes · {len(Q)} questions · {len(G)} articles → {OUT}")
