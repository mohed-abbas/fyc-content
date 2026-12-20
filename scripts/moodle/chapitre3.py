"""Chapitre 3 · ReScript : contenu Moodle (page de cours, 10 questions, glossaire).

Un seul fichier source pour quatre sorties, dans membres/C-mohed/moodle/ :
  page-chapitre3.html              fragment HTML à coller dans l'éditeur de la page Moodle (vue code source)
  questions-chapitre3-gift.txt     10 questions à importer dans la banque de questions (format GIFT)
  glossaire-chapitre3.xml          10 articles à importer dans l'activité Glossaire (format XML de Moodle)
  relecture-moodle-chapitre3.html  page de relecture : la page de cours, les questions avec leurs réponses, le glossaire
Usage : python3 chapitre3.py <dossier de sortie>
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
            f'<b>▶ <a href="/mod/page/view.php?id={cm}">{t}</a></b> <span style="color:#6B645B">({d} · sous-titres en français)</span><br>'
            f'<span style="color:#6B645B;font-size:0.9em">{sub}</span></div>')
def table(head, rows):
    th = "".join(f'<th style="text-align:left;padding:8px 10px;border-bottom:2px solid #292521">{x}</th>' for x in head)
    tr = "".join("<tr>" + "".join(f'<td style="padding:8px 10px;border-bottom:1px solid #E3D9CA;vertical-align:top">{x}</td>' for x in r) + "</tr>" for r in rows)
    return f'<table style="border-collapse:collapse;width:100%;margin:12px 0">{f"<tr>{th}</tr>"}{tr}</table>'
c = lambda s: f"<code>{E(s)}</code>"

# ------------------------------------------------------------------ page de cours
PAGE = f"""
<div style="background:#809AEF;border-radius:14px;padding:22px 26px;margin-bottom:18px;color:#292521">
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">CHAPITRE 3</p>
<p style="margin:0 0 8px;font-size:1.7em;font-weight:bold;line-height:1.2">ReScript : le typage d'OCaml pour le Web</p>
<p style="margin:0">ReScript reprend le système de types d'OCaml, avec une syntaxe proche de JavaScript, et produit du JavaScript lisible. Ce chapitre présente ses constructions de base, puis réécrit la Todo List du chapitre 2 avec React, et montre ce que devient un cas oublié : un avertissement, puis une erreur à l'exécution, sauf si on le rend bloquant.</p>
</div>

{note('''<b>À la fin de ce chapitre, vous savez :</b>
<ul style="margin:6px 0 6px">
<li>situer ReScript par rapport à OCaml, BuckleScript et Reason ;</li>
<li>lire et écrire un variant, un <code>switch</code>, une <code>option</code> et un record ;</li>
<li>enchaîner des traitements avec le pipe <code>-&gt;</code> et expliquer ce que l'inférence de types déduit ;</li>
<li>lire le JavaScript produit par le compilateur ;</li>
<li>rendre bloquant l'avertissement 8 et appeler une fonction ou un composant JavaScript existant avec un binding.</li>
</ul>
<b>Durée :</b> environ 1 h, dont 13 minutes de vidéo. <b>Prérequis :</b> le chapitre 1 (types somme, <code>Maybe</code>, exhaustivité) et le chapitre 2 (la Todo List en Elm).''')}

{h(1, "ReScript en une phrase")}
{vlink("49648", "Vidéo 3.1 · ReScript : le typage d'OCaml pour le Web", "6 min 18", "Les parties 1 à 7 de cette fiche reprennent la vidéo à votre rythme, avec le code à copier.")}
<p>{chip("res")} est un langage fonctionnel typé qui se compile en JavaScript. Il vient d'<b>OCaml</b>, un langage créé en France à l'Inria en 1996, réputé pour son système de types. En 2016, <b>BuckleScript</b> compile OCaml en JavaScript lisible ; la même année, <b>Reason</b> propose une syntaxe plus proche de JavaScript. En 2020, BuckleScript devient <b>ReScript</b>, avec sa propre syntaxe, inspirée de Reason, et un seul objectif : le Web.</p>
<p>ReScript se situe entre Elm et TypeScript. Comme Elm, il offre des types somme, l'absence de {c("null")} et la vérification d'exhaustivité. Comme TypeScript, il s'intègre à un projet JavaScript existant, fichier par fichier, et s'utilise avec React.</p>

{h(2, "Les variants et le switch")}
<p>Un type somme s'appelle ici un <b>variant</b>. Les types s'écrivent en minuscules, les constructeurs en majuscules. On lit un variant avec {c("switch")}, une branche par cas, comme {c("case … of")} en Elm :</p>
{code('''type statut = Active | Faite | Archivee

let libelle = statut =>
  switch statut {
  | Active => "À faire"
  | Faite => "Terminée"
  | Archivee => "Archivée"
  }''', "res")}
<p>Un constructeur peut porter une valeur. C'est la forme des actions d'un reducer React, et l'équivalent du type {c("Msg")} d'Elm :</p>
{code('''type action =
  | Ajouter(string)
  | Basculer(int)
  | Supprimer(int)''', "res")}

{h(3, "option à la place de null")}
<p>ReScript n'a pas de {c("null")} dans son langage. Une valeur qui peut manquer a le type {c("option")} : {c("Some(valeur)")} ou {c("None")}, comme {c("Maybe")} en Elm. {c("Array.find")} renvoie donc une option, et le compilateur refuse de l'utiliser comme une tâche :</p>
{code('''let trouvee = taches->Array.find(tache => tache.id == 2)
Console.log(trouvee.titre)
// This has type: option<tache>
// But it's expected to have type: tache''', "res")}
<p>Pour s'en servir, on ouvre la boîte avec {c("switch")}, et les deux cas sont obligatoires :</p>
{code('''switch trouvee {
| Some(tache) => Console.log(tache.titre)
| None => Console.log("Aucune tâche")
}''', "res")}

{h(4, "L'inférence de types")}
<p>Dans la plupart des cas, on n'écrit aucun type : le compilateur les <b>déduit</b> de la façon dont le code est écrit. Ici, il sait que {c("restantes")} prend une liste de tâches et renvoie un entier ({c("array<tache> => int")}).</p>
{code('''let restantes = taches =>
  taches->Array.filter(tache => tache.statut == Active)->Array.length''', "res")}
<p>Il n'y a <b>aucune conversion implicite</b>. Les chaînes se concatènent avec {c("++")}, et un entier n'est pas une chaîne :</p>
{code('''let message = restantes(taches) ++ " tâches restantes"
// This has type: int
// But string concatenation is expecting: string
// You can convert int to string with Int.toString.''', "res")}
<p>La correction est explicite : {c("Int.toString(restantes(taches))")}.</p>

{h(5, "Le pipe et les records")}
<p>Le <b>pipe</b> {c("->")} passe la valeur de gauche en premier argument de la fonction de droite : {c("taches->Array.filter(f)")} s'écrit aussi {c("Array.filter(taches, f)")}. On lit ainsi un traitement dans l'ordre où il se fait :</p>
{code('''taches
->Array.filter(tache => tache.statut != Archivee)
->Array.map(tache => tache.titre)''', "res")}
<p>Les <b>records</b>, les objets de ReScript, sont immuables par défaut. Modifier un champ est refusé ({c("The record field statut is not mutable")}) ; on crée une nouvelle valeur, comme en Elm : {c("{...premiere, statut: Faite}")}.</p>
{note("Une nuance : un tableau ReScript est un tableau JavaScript, et le langage permet de le modifier. Le style fonctionnel conseille de ne pas le faire : on utilise <code>map</code>, <code>filter</code> et la décomposition <code>[...taches, nouvelle]</code>.", "#FBEFCB")}

{h(6, "Le JavaScript produit")}
<p>Le compilateur écrit un fichier JavaScript à côté de chaque fichier ReScript ({c("Taches.res")} donne {c("Taches.res.mjs")}). Ce JavaScript est <b>lisible</b> : on peut le relire et le déboguer.</p>
{code('''function restantes(taches) {
  return taches.filter(tache => tache.statut === "Active").length;
}''', "js")}
<p>Les variants sans valeur deviennent des chaînes ({c('"Active"')}), et une option devient une simple comparaison avec {c("undefined")} : la sécurité est vérifiée à la compilation, sans rien coûter à l'exécution.</p>
{code('''if (trouvee !== undefined) {
  console.log(trouvee.titre);
} else {
  console.log("Aucune tâche");
}''', "js")}

{h(7, "Appeler du JavaScript existant : les bindings")}
<p>Une application réelle contient déjà du JavaScript. Pour l'utiliser sans le réécrire, on écrit un <b>binding</b> : le mot-clé {c("external")}, un nom, et le type de la fonction. L'attribut {c("@module")} dit dans quel fichier la trouver.</p>
{code('''@module("./outils.js")
external capitaliser: string => string = "capitaliser"

let titre = capitaliser("faire les courses")''', "res")}
<p>Le même mécanisme fonctionne pour un composant React écrit en JavaScript, avec l'attribut {c("@react.component")} :</p>
{code('''module Pastille = {
  @module("./Pastille.jsx") @react.component
  external make: (~texte: string, ~couleur: string) => React.element = "default"
}''', "res")}
{note("<b>Un binding est une promesse.</b> ReScript ne lit pas le JavaScript : il croit le type qu'on lui donne. Si ce type est faux, l'erreur arrive à l'exécution. On écrit les bindings avec soin, et on les garde courts.", "#FBEFCB")}

{h(8, "La Todo List en ReScript et React")}
{vlink("49647", "Vidéo 3.2 · La Todo List en ReScript et React", "6 min 54", "Cette partie reprend la vidéo : la correspondance avec Elm et le cas oublié.")}
<p>La vidéo 3.2 reconstruit la Todo List du chapitre 2 avec React. Le modèle et les fonctions pures sont dans {c("Taches.res")}, sans une ligne de React ; le composant est dans {c("App.res")}. On y retrouve l'architecture d'Elm :</p>
{table(["Elm", "ReScript + React", "Dans le code"], [
 [c("Model"), "l'état", c("type etat = {taches: array<tache>, prochainId: int}")],
 [c("Msg"), "un variant d'actions", c("Basculer(int)")],
 [c("update"), "le reducer de " + c("React.useReducer"), c("let reducteur = (etat, action) => switch action { … }")],
 [c("view"), "le composant", c("@react.component let make = () => …")]])}
<p>Le point central de la vidéo : <b>le cas oublié</b>. Quand on ajoute {c("Archivee")} au variant sans le traiter dans {c("libelle")} et {c("basculer")} :</p>
<ul>
<li>le compilateur affiche l'<b>avertissement 8</b> (« You forgot to handle a possible case here »), mais le JavaScript est produit et la page fonctionne ;</li>
<li>dès qu'une tâche archivée s'affiche, le {c("switch")} lève une exception {c("Match_failure")} et React affiche une <b>page blanche</b> ;</li>
<li>une ligne dans {c("rescript.json")} rend l'avertissement bloquant : la compilation échoue tant que le cas n'est pas traité.</li>
</ul>
{code('''"warnings": { "error": "+8" }''', "json")}
{table(["Le cas oublié…", chip("elm"), chip("res"), chip("ts")], [
 ["est signalé", "par une erreur, toujours", "par l'avertissement 8", "par une erreur, en mode strict ou avec " + c("never")],
 ["si on l'ignore", "impossible : rien ne compile", c("Match_failure") + " à l'exécution", "sans mode strict : un bug silencieux"],
 ["pour le rendre bloquant", "rien à faire", c('"error": "+8"'), c('"strict": true')]])}
<p>La vidéo se termine par l'utilisation d'un composant JavaScript existant, {c("Pastille.jsx")}, avec un binding. Le code est à télécharger : <a href="/mod/resource/view.php?id=49646">Code source · Todo List ReScript</a>. Pour le lancer : {c("npm install")}, puis {c("npm run res:watch")} pour le compilateur et {c("npm run dev")} pour l'application.</p>

{h(9, "À retenir")}
<ul>
<li>ReScript reprend le système de types d'OCaml, avec une syntaxe proche de JavaScript, et produit du JavaScript lisible.</li>
<li>Variants, {c("option")}, records immuables et pipe : les idées d'Elm, sans {c("null")}.</li>
<li>Un cas oublié n'est qu'un avertissement, qui devient une erreur à l'exécution : on le rend bloquant avec {c('"+8"')}.</li>
<li>Un binding appelle une fonction ou un composant JavaScript, sans vérification : c'est une promesse.</li>
</ul>
{note("<b>Testez-vous.</b> Le quiz du chapitre compte 10 questions ; tentatives illimitées, sans note. Ces questions reviennent dans l'examen final. <b>Ensuite :</b> le chapitre 4 écrit la même Todo List en TypeScript, et la partie 2 du cas pratique se fait en ReScript.")}
<p style="color:#6B645B;font-size:0.9em"><b>Pour aller plus loin.</b> La documentation officielle de ReScript (rescript-lang.org/docs/manual), en particulier « Variant », « Pattern Matching / Destructuring » et « External (Bind to Any JS Library) » · la documentation de ReScript React (rescript-lang.org/docs/react) · la liste des avertissements du compilateur et leur configuration (rescript-lang.org, « Build Configuration », champ {c("warnings")}).</p>
"""

# ------------------------------------------------------------------ questions
# (titre, énoncé HTML, [(réponse HTML, correcte, retour)])
Q = [
 ("3.01 Les origines", "De quel langage ReScript reprend-il le système de types ?", [
   ("OCaml", True, "ReScript descend de BuckleScript, un compilateur d'OCaml vers JavaScript."),
   ("Haskell", False, "Haskell a inspiré Elm, mais ReScript vient d'OCaml."),
   ("TypeScript", False, "TypeScript a son propre système de types ; ReScript vient d'OCaml."),
   ("Elm", False, "Elm et ReScript partagent des idées, mais ReScript vient d'OCaml.")]),
 ("3.02 option", "Quel est le type renvoyé par " + c("taches->Array.find(tache => tache.id == 2)") + " ?", [
   (c("option<tache>"), True, "La tâche existe peut-être, peut-être pas : il faut traiter " + c("Some") + " et " + c("None") + "."),
   (c("tache"), False, "Si aucune tâche ne correspond, il n'y a rien à renvoyer : le type le dit."),
   (c("tache | null"), False, "ReScript n'a pas de " + c("null") + " dans son langage."),
   (c("array<tache>"), False, c("find") + " cherche un seul élément ; " + c("filter") + " renverrait une liste.")]),
 ("3.03 option à l'exécution", "Que devient une valeur de type " + c("option") + " dans le JavaScript produit ?", [
   ("La valeur elle-même, ou " + c("undefined") + " pour " + c("None"), True, "Le " + c("switch") + " devient une comparaison avec " + c("undefined") + " : aucun coût à l'exécution."),
   ("Un objet " + c("{ tag: \"Some\", value: … }") + " créé à chaque appel", False, "Le compilateur évite cet emballage : " + c("Some(x)") + " devient simplement " + c("x") + "."),
   ("Une exception levée quand la valeur manque", False, c("None") + " n'est pas une erreur ; c'est un cas prévu par le type."),
   ("Une promesse JavaScript", False, "Une option n'a rien d'asynchrone.")]),
 ("3.04 L'inférence", "Aucun type n'est écrit dans " + c("let restantes = taches => taches->Array.filter(t => t.statut == Active)->Array.length") + ". Que sait le compilateur ?", [
   ("Que " + c("restantes") + " prend une liste de tâches et renvoie un entier", True, "Il le déduit du code : c'est l'inférence de types."),
   ("Rien : sans annotation, la fonction n'est pas vérifiée", False, "Le code est vérifié, même sans annotation."),
   ("Que " + c("restantes") + " accepte n'importe quelle valeur", False, "Le type est déduit précisément, pas laissé libre."),
   ("Il faut écrire le type, sinon la compilation échoue", False, "Les annotations sont facultatives en ReScript.")]),
 ("3.05 Pas de conversion implicite", "Que répond le compilateur à " + c('restantes(taches) ++ " tâches"') + ", où " + c("restantes") + " renvoie un " + c("int") + " ?", [
   ("Une erreur : " + c("++") + " attend une chaîne, il faut " + c("Int.toString"), True, "ReScript ne convertit jamais un type en un autre sans qu'on le demande."),
   ("Rien : l'entier est converti en chaîne, comme en JavaScript", False, "C'est le comportement de JavaScript, que ReScript refuse."),
   ("Un avertissement, et le nombre est ignoré", False, "C'est une erreur de type, qui bloque la compilation."),
   ("Une erreur : " + c("++") + " additionne deux nombres", False, c("++") + " concatène des chaînes ; l'addition s'écrit " + c("+") + ".")]),
 ("3.06 Le pipe", "À quoi équivaut " + c("taches->Array.filter(f)") + " ?", [
   (c("Array.filter(taches, f)"), True, "Le pipe passe la valeur de gauche en premier argument."),
   (c("Array.filter(f, taches)"), False, "En ReScript, la donnée est le premier argument, pas le dernier."),
   (c("f(Array.filter(taches))"), False, "Le pipe n'applique pas " + c("f") + " au résultat."),
   (c("taches.filter(f)") + " sur une copie de la liste", False, "Aucune copie : " + c("filter") + " renvoie de toute façon une nouvelle liste.")]),
 ("3.07 Les records", "Une tâche est un record ReScript sans champ " + c("mutable") + ". Comment la passer à l'état " + c("Faite") + " ?", [
   ("Créer une nouvelle tâche : " + c("{...tache, statut: Faite}"), True, "On copie le record en changeant un champ ; l'original ne change pas."),
   (c("tache.statut = Faite"), False, "Refusé : « The record field statut is not mutable »."),
   (c("Array.push(tache, Faite)"), False, "Cela ne change pas le champ d'un record."),
   ("C'est impossible : un record ne change jamais", False, "Le record ne change pas, mais on peut en créer un nouveau.")]),
 ("3.08 L'avertissement 8", "On ajoute " + c("Archivee") + " au variant " + c("statut") + " sans l'ajouter au " + c("switch") + " de " + c("libelle") + ", avec la configuration par défaut. Que se passe-t-il ?", [
   ("Un avertissement ; le code compile, et une tâche archivée lèvera " + c("Match_failure") + " à l'exécution", True, "L'avertissement 8 ne bloque pas : l'erreur arrive chez l'utilisateur, ici une page blanche."),
   ("Une erreur de compilation, comme en Elm", False, "Par défaut, c'est un avertissement ; il faut " + c('"+8"') + " pour le rendre bloquant."),
   ("Rien : le " + c("switch") + " renvoie " + c("undefined") + " pour le cas manquant", False, "Le JavaScript produit lève une exception pour le cas manquant."),
   ("Le compilateur ajoute la branche manquante", False, "Aucun compilateur n'écrit de branche à votre place.")]),
 ("3.09 Rendre l'avertissement bloquant", "Que fait " + c('"warnings": { "error": "+8" }') + " dans " + c("rescript.json") + " ?", [
   ("Il transforme l'avertissement 8 (cas oublié) en erreur de compilation", True, "Le message devient « configured as error » et la compilation échoue."),
   ("Il masque l'avertissement 8", False, "C'est l'inverse : il le rend bloquant."),
   ("Il ajoute 8 vérifications supplémentaires", False, "Le 8 est le numéro de l'avertissement, pas un nombre de vérifications."),
   ("Il active le mode strict de TypeScript", False, c("rescript.json") + " ne configure que le compilateur ReScript.")]),
 ("3.10 Les bindings", "Avec " + c('@module("./outils.js") external capitaliser: string => string = "capitaliser"') + ", que vérifie ReScript ?", [
   ("Que le code ReScript appelle " + c("capitaliser") + " avec le type annoncé, sans vérifier le JavaScript", True, "ReScript croit le type qu'on lui donne : un binding est une promesse."),
   ("Que " + c("outils.js") + " renvoie bien une chaîne", False, "ReScript ne lit pas le JavaScript."),
   ("Que la fonction existe dans " + c("outils.js"), False, "Le compilateur ne vérifie pas le fichier JavaScript ; une erreur arriverait à l'exécution."),
   ("Rien : " + c("external") + " désactive le typage", False, "Les appels à " + c("capitaliser") + " sont bien vérifiés côté ReScript.")]),
]

# ------------------------------------------------------------------ glossaire
# (concept, alias, définition, sensible à la casse, lien automatique)
G = [
 ("OCaml", [], "Langage fonctionnel typé créé en 1996 à l'Inria. Son système de types, avec types somme, inférence et vérification d'exhaustivité, est celui que reprend ReScript.", 1, 1),
 ("option", [], f"Type ReScript d'une valeur qui peut manquer : {c('Some(valeur)')} ou {c('None')}. L'équivalent de {c('Maybe')} en Elm. Dans le JavaScript produit, {c('None')} devient {c('undefined')}.", 1, 0),
 ("Inférence de types", ["inférence"], "Capacité du compilateur à déduire les types à partir du code, sans annotation. En ReScript et en Elm, la plupart des types n'ont pas besoin d'être écrits ; le code reste entièrement vérifié.", 0, 1),
 ("Pipe", ["opérateur pipe"], f"Opérateur qui passe une valeur en argument d'une fonction, pour lire un traitement dans l'ordre. En ReScript, {c('->')} la passe en premier argument : {c('taches->Array.filter(f)')} vaut {c('Array.filter(taches, f)')}. En Elm, {c('|>')} la passe en dernier argument.", 0, 1),
 ("Record", ["records"], f"Objet ReScript dont les champs sont fixés par un type ({c('{id: int, titre: string, statut: statut}')}). Ses champs sont immuables, sauf s'ils sont déclarés {c('mutable')} ; on crée une copie modifiée avec {c('{...tache, statut: Faite}')}.", 1, 0),
 ("Constructeur", ["constructeurs"], f"Nom d'un cas d'un type somme, avec une majuscule : {c('Active')}, {c('Faite')}, {c('Archivee')}. Un constructeur peut porter une valeur, comme {c('Basculer(int)')} en ReScript ou {c('Basculer Int')} en Elm.", 0, 0),
 ("Avertissement 8", ["warning 8"], f"Avertissement du compilateur ReScript (hérité d'OCaml) pour un {c('switch')} non exhaustif : « You forgot to handle a possible case here ». Il ne bloque pas la compilation, sauf avec {c('\"warnings\": {\"error\": \"+8\"}')} dans {c('rescript.json')}.", 0, 1),
 ("Match_failure", [], f"Exception levée à l'exécution par un {c('switch')} ReScript qui reçoit un cas non traité. C'est ce qui arrive quand l'avertissement 8 a été ignoré.", 1, 0),
 ("Binding", ["bindings"], f"Déclaration qui rend une fonction ou un composant JavaScript utilisable dans un autre langage. En ReScript : {c('external')}, un nom, un type, et souvent {c('@module')}. Le compilateur croit le type annoncé sans lire le JavaScript : un binding est une promesse.", 0, 1),
 ("Reducer", ["réducteur", "reducteur", "useReducer"], f"Fonction qui reçoit l'état et une action, et renvoie un nouvel état, sans rien modifier. React l'utilise avec {c('useReducer')} ; c'est l'équivalent de {c('update')} en Elm.", 0, 1),
]

# ------------------------------------------------------------------ sorties
def gift_esc(s):   # caractères spéciaux du format GIFT
    return re.sub(r'([~=#{}:\\])', r'\\\1', s)
cat = "$CATEGORY: $course$/top/Chapitre 3 - ReScript"
gift = ["// Chapitre 3 · ReScript · 10 questions pour la banque (import : Banque de questions → Importer → GIFT)", "// Choix unique, une seule bonne réponse, retour sur chaque réponse.", cat, ""]
for title, stem, answers in Q:
    assert sum(ok for _, ok, _ in answers) == 1
    lines = [f"::{gift_esc(title)}::[html]{gift_esc(stem)} {{"]
    for a, ok, fb in answers:
        lines.append(f"\t{'=' if ok else '~'}{gift_esc(a)}#{gift_esc(fb)}")
    lines.append("}")
    gift += lines + [""]
open(os.path.join(OUT, "questions-chapitre3-gift.txt"), "w", encoding="utf-8").write("\n".join(gift))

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
open(os.path.join(OUT, "glossaire-chapitre3.xml"), "w", encoding="utf-8").write(xml)

frag = "<!-- Chapitre 3 · ReScript : à coller dans l'éditeur Moodle, vue « code source » (bouton </>). -->\n" + PAGE.strip() + "\n"
open(os.path.join(OUT, "page-chapitre3.html"), "w", encoding="utf-8").write(frag)

# ------------------------------------------------------------------ page de relecture
text_len = len(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", PAGE)).strip())
qhtml = "".join(f"""<div class="q"><p class="qt"><span class="qn">{t.split()[0]}</span>{stem}</p><ul>{''.join(f'<li class="{"ok" if ok else ""}">{"✓" if ok else "✗"} {a}<br><small>{fb}</small></li>' for a, ok, fb in ans)}</ul></div>""" for t, stem, ans in Q)
ghtml = "".join(f"""<div class="g"><b>{concept}</b>{f' <small>· aussi : {", ".join(aliases)}</small>' if aliases else ''}{'' if link else ' <small>· pas de lien automatique</small>'}<p>{d}</p></div>""" for concept, aliases, d, cs, link in G)
review = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relecture · Chapitre 3 sur Moodle</title>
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
<header><div class="wrap"><p class="kick">Relecture · Chapitre 3 · Mohed Abbas</p><h1>La page, le quiz et le glossaire du chapitre 3</h1>
<p style="margin:0">Le contenu Moodle du chapitre 3, à relire avant l'import : la page de cours telle qu'elle s'affichera, les 10 questions avec la bonne réponse en vert, et les 10 articles du glossaire.</p></div></header>
<main class="wrap">
<h2>Les fichiers et comment les importer</h2>
<div class="card"><ol>
<li><b>Page de cours</b> · <code>page-chapitre3.html</code> ({text_len:,} signes de texte).<br>Dans la section « Chapitre 3 · ReScript », ajouter une activité Page nommée « Chapitre 3 · ReScript : le typage d'OCaml pour le Web », passer l'éditeur en code source (bouton <code>&lt;/&gt;</code>) et coller le contenu du fichier. Remplacer ensuite chaque encadré « ▶ Vidéo » par la vidéo déposée (bouton Multimédia). Déposer à côté une ressource Fichier <code>todo-rescript.zip</code> (le dossier <code>code/3.2-todo-rescript</code> zippé, sans <code>node_modules</code>).</li>
<li><b>Questions</b> · <code>questions-chapitre3-gift.txt</code>.<br>Banque de questions → Importer → format GIFT → déposer le fichier. Les 10 questions arrivent dans la catégorie « Chapitre 3 - ReScript ». Le quiz du chapitre : 5 questions aléatoires de cette catégorie, tentatives illimitées.</li>
<li><b>Glossaire</b> · <code>glossaire-chapitre3.xml</code>.<br>Activité Glossaire (section Présentation) → Importer des articles → déposer le fichier, destination « Glossaire actuel ». Les termes deviennent des liens dans toutes les pages si le filtre « Liens automatiques du glossaire » est activé pour le cours.</li>
</ol></div>
<h2>La page de cours</h2>
<div class="page">{PAGE}</div>
<h2>Les 10 questions</h2>
<p style="color:#6B645B;margin:0 0 6px">Choix unique, une seule bonne réponse sans ambiguïté, un retour d'une phrase sur chaque réponse. Répartition : origines 1, <code>option</code> 2, inférence et conversions 2, pipe 1, records 1, cas oublié 2, bindings 1.</p>
{qhtml}
<h2>Les 10 articles du glossaire</h2><p style="color:#6B645B;margin:0 0 6px"><code>option</code>, <code>Record</code>, <code>Match_failure</code> et <code>Constructeur</code> sont dans le glossaire sans lien automatique : ce sont des mots trop courants (« une option du compilateur ») ou des noms de code que Moodle soulignerait jusque dans les blocs de code. Le terme « Variant » n'a pas d'article à part : c'est un alias de « Type somme », au chapitre 1.</p>
{ghtml}
</main><footer><div class="wrap">Projet FYC · 5IW2 · Généré par <code>scripts/moodle/chapitre3.py</code> : une correction se fait dans ce fichier, puis on régénère les quatre sorties.</div></footer></body></html>"""
open(os.path.join(OUT, "relecture-moodle-chapitre3.html"), "w", encoding="utf-8").write(review)
print(f"page : {text_len} signes · {len(Q)} questions · {len(G)} articles → {OUT}")
