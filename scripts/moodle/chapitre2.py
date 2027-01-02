"""Chapitre 2 · Elm et son architecture : contenu Moodle (page de cours, 10 questions, glossaire).

Un seul fichier source pour quatre sorties, dans membres/B-iles/moodle/ :
  page-chapitre2.html              fragment HTML à coller dans l'éditeur de la page Moodle (vue code source)
  questions-chapitre2-gift.txt     10 questions à importer dans la banque de questions (format GIFT)
  glossaire-chapitre2.xml          10 articles à importer dans l'activité Glossaire (format XML de Moodle)
  relecture-moodle-chapitre2.html  page de relecture : la page de cours, les questions avec leurs réponses, le glossaire
Usage : python3 chapitre2.py <dossier de sortie>
"""
import html, os, re, sys

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
E = lambda s: html.escape(s, quote=False)

# ------------------------------------------------------------------ styles (inline : Moodle retire les <style>)
CH = {"elm": ("Elm", "#A9DCC4"), "res": ("ReScript", "#F6B8A6"), "ts": ("TypeScript", "#F3D27E"), "js": ("JavaScript", "#E3D9CA")}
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
PAGE = f"""
<div style="background:#809AEF;border-radius:14px;padding:22px 26px;margin-bottom:18px;color:#292521">
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">CHAPITRE 2</p>
<p style="margin:0 0 8px;font-size:1.7em;font-weight:bold;line-height:1.2">Elm et son architecture</p>
<p style="margin:0">Elm applique toutes les idées du chapitre 1, sans exception : fonctions pures, données immuables, types somme, exhaustivité. Ce chapitre présente son architecture, The Elm Architecture, puis construit la Todo List du cours, message par message, en laissant le compilateur signaler chaque cas oublié.</p>
</div>

{note('''<b>À la fin de ce chapitre, vous savez :</b>
<ul style="margin:6px 0 6px">
<li>nommer les quatre pièces d'une application Elm et dire ce que fait chacune ;</li>
<li>ajouter une fonctionnalité en suivant l'ordre type <code>Msg</code> → branche de <code>update</code> → événement dans <code>view</code> ;</li>
<li>lire les messages du compilateur Elm et corriger un cas oublié ;</li>
<li>expliquer où passent les effets de bord (commandes, ports) et ce que Redux a repris d'Elm.</li>
</ul>
<b>Durée :</b> environ 1 h 10, dont 12 minutes de vidéo. <b>Prérequis :</b> le chapitre 1, en particulier les types somme et le pattern matching.''')}

{h(1, "Elm en une phrase")}
{vlink("49655", "Vidéo 2.1 · L'architecture Elm : Model, Update, View", "6 min 09 · sous-titres en français", "Les parties 1 à 6 de cette fiche reprennent la vidéo à votre rythme, avec le code à copier.")}
<p>{chip("elm")} est un langage <b>purement fonctionnel</b>, conçu uniquement pour les interfaces web, et <b>compilé en JavaScript</b> : le navigateur exécute le code que produit le compilateur. Trois choix le distinguent des deux autres langages du cours :</p>
<ul>
<li><b>Tout est pur.</b> Aucune fonction ne peut modifier une donnée, lire l'heure ou appeler le réseau directement. Il n'y a ni {c("null")}, ni {c("undefined")}, ni exceptions à lever.</li>
<li><b>Les types sont vérifiés partout.</b> Le compilateur déduit les types (on peut les écrire, c'est l'usage pour les fonctions principales) et refuse tout {c("case")} qui oublie un cas.</li>
<li><b>Une seule architecture.</b> Toutes les applications Elm ont la même structure : <b>The Elm Architecture</b>. Quand on ouvre un projet Elm inconnu, on sait déjà où chercher.</li>
</ul>
<p>Le résultat est connu : les applications Elm n'ont <b>pratiquement aucune exception à l'exécution</b>. « Pratiquement », car il reste des cas limites : un dépassement de pile, un {c("Debug.todo")} oublié, ou une erreur du JavaScript appelé par un port.</p>

{h(2, "Le cycle : Model, view, Msg, update")}
<p>Une application Elm tourne en boucle autour de quatre pièces :</p>
{table(["Pièce", "Type", "Rôle"], [
 [c("Model"), "un type, souvent un enregistrement", "L'état de l'application à un instant donné, et rien d'autre."],
 [c("view"), c("Model -> Html Msg"), "Décrit la page à partir du modèle. Fonction pure."],
 [c("Msg"), "un type somme", "Tout ce qui peut arriver : un clic, une saisie, une réponse du serveur."],
 [c("update"), c("Msg -> Model -> Model"), "Calcule le nouveau modèle à partir d'un message. Fonction pure."]])}
<p>Le <b>runtime Elm</b> fait tourner la boucle : il appelle {c("view")} avec le modèle et met à jour le DOM ; quand l'utilisateur clique ou tape, il crée le message prévu par la vue, appelle {c("update")}, garde le nouveau modèle, puis rappelle {c("view")}. Votre code ne touche jamais au DOM et ne garde aucun état : il décrit, le runtime exécute.</p>
{note("C'est le « noyau pur, coquille fine » du chapitre 1, appliqué à toute l'application : <code>update</code> et <code>view</code> forment le noyau pur ; le runtime est la coquille qui fait les effets.")}

{h(3, "Le modèle et les messages")}
<p>Le modèle est un <b>type produit</b> : un enregistrement qui réunit tout l'état. Pour la Todo List, la liste des tâches et le texte en cours de saisie suffisent.</p>
{code('''type alias Tache =
    { id : Int
    , titre : String
    , statut : Statut
    }


type alias Model =
    { taches : List Tache
    , saisie : String
    }


init : Model
init =
    { taches = []
    , saisie = ""
    }''', "elm")}
<p>Pas de fonctions, pas de nœuds du DOM dans le modèle : si une information est à l'écran, elle vient du modèle.</p>
<p>Les messages forment un <b>type somme</b>, comme {c("Statut")} au chapitre 1. Un message peut transporter une donnée : {c("SaisieModifiee")} porte le nouveau texte du champ.</p>
{code('''type Msg
    = SaisieModifiee String
    | Ajouter''', "elm")}

{h(4, "update : un message, un nouveau modèle")}
<p>{c("update")} reçoit un message et le modèle actuel, et renvoie un <b>nouveau</b> modèle. Un {c("case")} traite chaque message :</p>
{code('''update : Msg -> Model -> Model
update msg model =
    case msg of
        SaisieModifiee texte ->
            { model | saisie = texte }

        Ajouter ->
            { model
                | taches = model.taches ++ [ nouvelleTache model ]
                , saisie = ""
            }


nouvelleTache : Model -> Tache
nouvelleTache model =
    Tache (List.length model.taches + 1) model.saisie Active''', "elm")}
<p>La syntaxe {c("{ model | saisie = texte }")} est une <b>mise à jour d'enregistrement</b> : elle crée un nouvel enregistrement, identique sauf pour les champs nommés. L'ancien ne change pas. C'est l'équivalent de {c("{ ...model, saisie: texte }")} en JavaScript, mais c'est la seule façon de faire : il n'existe pas de {c("model.saisie = texte")} en Elm.</p>
<p>{c("Tache")} s'utilise aussi comme une fonction : pour un alias d'enregistrement, Elm crée un constructeur qui prend les champs dans l'ordre ({c("id")}, {c("titre")}, {c("statut")}).</p>
{note('<b>Un message sans branche ne compile pas.</b> Si on ajoute un cas au type <code>Msg</code> sans l\'ajouter à <code>update</code>, le compilateur refuse avec une erreur <code>MISSING PATTERNS</code> qui nomme le cas manquant. On ne peut pas envoyer un message que l\'application ne sait pas traiter.', "#FBEFCB")}

{h(5, "view : décrire la page")}
<p>La vue est une fonction pure qui construit du HTML avec des fonctions Elm. Chaque élément prend deux listes : les attributs, puis les enfants.</p>
{code('''view : Model -> Html Msg
view model =
    div []
        [ h1 [] [ text "Mes tâches" ]
        , Html.form [ onSubmit Ajouter ]
            [ input [ value model.saisie, onInput SaisieModifiee ] []
            , button [] [ text "Ajouter" ]
            ]
        , ul [] (List.map vueTache model.taches)
        ]''', "elm")}
<p>Le type de retour, {c("Html Msg")}, se lit « du HTML qui peut produire des messages de type {c("Msg")} ». Les événements déclarent quel message envoyer : {c("onSubmit Ajouter")} envoie {c("Ajouter")} à la validation du formulaire, {c("onInput SaisieModifiee")} envoie {c("SaisieModifiee")} avec le texte tapé. Une vue ne peut pas produire un message que {c("update")} ignore : le compilateur relie les deux par le type.</p>

{h(6, "Brancher les pièces, et les effets de bord")}
<p>{c("main")} donne les trois pièces au runtime :</p>
{code('''main : Program () Model Msg
main =
    Browser.sandbox { init = init, update = update, view = view }''', "elm")}
<p>{c("Browser.sandbox")} suffit pour une application sans effets de bord, comme la Todo List du chapitre. Pour appeler un serveur, lire l'heure ou tirer un nombre au hasard, on passe à {c("Browser.element")} : {c("update")} renvoie alors un couple {c("( Model, Cmd Msg )")}. Une <b>commande</b> ({c("Cmd")}) est la <i>description</i> d'un effet ; le runtime l'exécute, puis renvoie le résultat sous forme de message. {c("update")} reste pure : elle demande un effet, elle ne le fait pas.</p>
<p>Pour parler à du JavaScript existant (stockage local, bibliothèque de graphiques), Elm utilise des <b>ports</b> : des canaux typés entre les deux mondes. Le JavaScript s'abonne à un port de sortie, ou envoie des valeurs dans un port d'entrée, et Elm vérifie le type de ce qui arrive.</p>
{code('''port module Main exposing (main)

port sauvegarder : List String -> Cmd msg''', "elm")}
{code('''const app = Elm.Main.init({ node: document.getElementById("app") });
app.ports.sauvegarder.subscribe((titres) =>
  localStorage.setItem("taches", JSON.stringify(titres)));''', "js")}
<p><b>Et Redux ?</b> Redux, très utilisé avec React, s'inspire directement d'Elm :</p>
{table(["Elm", "Redux"], [
 [c("Model"), "le store (l'état)"],
 [c("Msg"), "une action"],
 [c("update"), "un reducer"],
 [c("view"), "les composants React"]])}
<p>La différence tient en une phrase : en Redux, « le reducer est pur », « l'état n'est jamais modifié », « chaque action est traitée » sont des <b>conventions</b> ; en Elm, le compilateur les <b>fait respecter</b>. Le chapitre 3 retrouvera ce schéma en ReScript, avec le hook React {c("useReducer")}.</p>

{h(7, "La Todo List pas à pas")}
{vlink("49654", "Vidéo 2.2 · La Todo List en Elm", "6 min 02 · sous-titres en français", "La partie 7 de cette fiche reprend la vidéo à votre rythme, avec le code à copier.")}
<p>La vidéo construit la Todo List en quatre étapes. Chaque étape suit le même ordre : <b>le type {c("Msg")}, puis la branche dans {c("update")}, puis l'événement dans {c("view")}</b>. Et à chaque étape, le compilateur indique ce qui manque.</p>
{table(["Étape", "Ce qu'on ajoute", "Ce que dit le compilateur"], [
 ["1 · Ajouter", f"Le message {c('Ajouter')} ; un titre vide (après {c('String.trim')}) est refusé ; {c('prochainId')} dans le modèle donne un identifiant unique", f"{c('MISSING PATTERNS')} : {c('update')} ne traite pas {c('Ajouter')}"],
 ["2 · Basculer, supprimer", f"{c('Basculer Int')} et {c('Supprimer Int')} ; {c('List.map')} et {c('List.filter')} ; une fonction pure {c('basculer : Statut -> Statut')}", "—"],
 ["3 · Filtrer", f"{c('type Filtre = Toutes | Actives | Faites')}, un champ {c('filtre')} dans le modèle, une fonction {c('visible')}", f"{c('TYPE MISMATCH')} : « Looks like the filtre field is missing » dans {c('init')}"],
 ["4 · Archivée", f"{c('Archivee')} dans le type {c('Statut')}", f"{c('MISSING PATTERNS')} deux fois : {c('basculer')} et {c('libelle')}"]])}
<p>Le filtre ne retire rien du modèle : le modèle garde toutes les tâches, et la vue n'affiche que celles que {c("visible")} accepte. Changer de filtre ne change que l'affichage.</p>
{code('''visible : Filtre -> Tache -> Bool
visible filtre tache =
    case filtre of
        Toutes ->
            True

        Actives ->
            tache.statut == Active

        Faites ->
            tache.statut == Faite''', "elm")}
<p>La dernière étape est celle que le chapitre 1 avait annoncée. On ajoute un troisième statut au type, et le compilateur liste, seul, chaque fonction qui ne sait pas le traiter :</p>
{code('''-- MISSING PATTERNS ------------------------------------------- src/Main.elm

This `case` does not have branches for all possibilities:
...
Missing possibilities include:

    Archivee''', "elm")}
<p>Ici, deux fonctions : {c("basculer")} (une tâche archivée ne bascule pas : {c("Archivee -> Archivee")}) et {c("libelle")} ({c('"Archivée"')}). Sans branche par défaut, aucun oubli n'arrive jusqu'au navigateur.</p>
{note('<b>Le code de la vidéo.</b> L\'archive <a href="/mod/resource/view.php?id=49649">Code source · Todo List Elm</a> (<code>todo-elm.zip</code>) contient le projet (<code>npm install</code>, puis <code>npx elm make src/Main.elm --output=elm.js</code> et ouvrir <code>index.html</code>) et l\'état du fichier à la fin de chaque étape, dans <code>etapes/</code>.')}

{h(8, "À retenir")}
<ul>
<li>Une application Elm, ce sont quatre pièces : <b>Model</b>, <b>Msg</b>, <b>update</b>, <b>view</b>, reliées par le runtime.</li>
<li><b>update</b> et <b>view</b> sont pures ; tout changement d'état passe par un message, traité à un seul endroit.</li>
<li>La <b>mise à jour d'enregistrement</b> crée un nouveau modèle ; l'ancien ne change jamais.</li>
<li>Les effets de bord passent par le runtime : <b>commandes</b> ({c("Cmd")}) et <b>ports</b> vers JavaScript.</li>
<li>Le compilateur vérifie que chaque message est traité et que chaque cas d'un type somme a sa branche : on ajoute une fonctionnalité en suivant ses messages.</li>
</ul>
{note("<b>Testez-vous.</b> Le quiz du chapitre compte 10 questions ; tentatives illimitées, sans note. Ces questions reviennent dans l'examen final. <b>Ensuite :</b> la partie 1 du cas pratique (section « Cas pratique ») se fait en Elm, à partir du code de la vidéo 2.2.")}
<p style="color:#6B645B;font-size:0.9em"><b>Pour aller plus loin.</b> Le guide officiel d'Elm (guide.elm-lang.org), en particulier les parties « The Elm Architecture », « Commands and Subscriptions » et « JavaScript Interop » · la liste des paquets et leur documentation (package.elm-lang.org) · la documentation de Redux, page « Prior Art » (redux.js.org) · Richard Feldman, <i>Elm in Action</i>, Manning, 2020.</p>
"""

# ------------------------------------------------------------------ questions
# (titre, énoncé HTML, [(réponse HTML, correcte, retour)])
Q = [
 ("2.01 Les quatre pièces", "Dans une application Elm, quelle pièce calcule le nouvel état quand l'utilisateur clique sur un bouton ?", [
   (c("update"), True, "Elle reçoit le message produit par le clic et renvoie le nouveau modèle."),
   (c("view"), False, c("view") + " décrit la page à partir du modèle ; elle déclare quel message envoyer, mais ne calcule pas l'état."),
   (c("Msg"), False, c("Msg") + " est le type des messages : il décrit ce qui s'est passé, pas le nouvel état."),
   (c("init"), False, c("init") + " donne l'état de départ, une seule fois, au lancement.")]),
 ("2.02 Le type de update", "Avec " + c("Browser.sandbox") + ", quel est le type de " + c("update") + " ?", [
   (c("Msg -> Model -> Model"), True, "Un message et le modèle actuel en entrée, un nouveau modèle en sortie."),
   (c("Model -> Html Msg"), False, "C'est le type de " + c("view") + "."),
   (c("Msg -> Model -> ()"), False, c("update") + " renvoie un nouveau modèle : elle ne modifie rien."),
   (c("Model -> Msg -> Html Msg"), False, c("update") + " ne produit pas de HTML ; c'est le rôle de " + c("view") + ".")]),
 ("2.03 Mise à jour d'enregistrement", "Que fait l'expression Elm " + c("{ model | saisie = texte }") + " ?", [
   ("Elle crée un nouvel enregistrement identique à " + c("model") + ", sauf le champ " + c("saisie"), True, "L'ancien modèle ne change pas : c'est l'immuabilité du chapitre 1."),
   ("Elle modifie le champ " + c("saisie") + " de " + c("model"), False, "Aucune valeur ne peut être modifiée en Elm."),
   ("Elle ajoute un champ " + c("saisie") + " à l'enregistrement", False, "Cette syntaxe ne change que des champs qui existent déjà dans le type."),
   ("Elle compare " + c("model.saisie") + " et " + c("texte"), False, "La comparaison s'écrit " + c("model.saisie == texte") + ".")]),
 ("2.04 Message sans branche", "On ajoute " + c("| Supprimer Int") + " au type " + c("Msg") + ", sans toucher à " + c("update") + ". Que se passe-t-il ?", [
   ("Le compilateur refuse : il manque le cas " + c("Supprimer") + " dans le " + c("case") + " de " + c("update"), True, "Erreur MISSING PATTERNS : chaque message doit être traité."),
   ("L'application compile ; le message est ignoré à l'exécution", False, "Elm vérifie l'exhaustivité à la compilation : l'oubli est détecté avant."),
   ("Une exception est levée au premier clic sur Supprimer", False, "Le programme ne compile pas : il n'y a pas d'exécution."),
   ("Le compilateur ajoute une branche qui renvoie le modèle inchangé", False, "Aucun compilateur n'écrit de code à votre place.")]),
 ("2.05 Html Msg", "Que signifie le type " + c("view : Model -> Html Msg") + " ?", [
   ("La page produite ne peut envoyer que des messages du type " + c("Msg"), True, "Le compilateur relie ainsi la vue et " + c("update") + "."),
   ("La vue renvoie une chaîne de caractères contenant du HTML", False, c("Html") + " est un type Elm, pas une chaîne."),
   ("La vue modifie directement le DOM", False, "La vue décrit la page ; le runtime met à jour le DOM."),
   ("La vue reçoit un message et renvoie du HTML", False, "Elle reçoit le modèle, pas un message.")]),
 ("2.06 Commandes", "Une application Elm doit charger des tâches depuis un serveur. Où se fait la requête HTTP ?", [
   (c("update") + " renvoie une commande (" + c("Cmd Msg") + ") ; le runtime fait la requête et renvoie la réponse sous forme de message", True, c("update") + " reste pure : elle décrit l'effet, le runtime l'exécute."),
   ("Directement dans " + c("update") + ", avec " + c("fetch"), False, "Une fonction Elm ne peut pas faire d'effet de bord."),
   ("Dans " + c("view") + ", au moment d'afficher la liste", False, c("view") + " est pure, elle aussi."),
   ("C'est impossible : Elm ne sait pas faire de requêtes HTTP", False, "C'est possible, avec " + c("Browser.element") + " et le paquet " + c("elm/http") + ".")]),
 ("2.07 Ports", "À quoi sert un port en Elm ?", [
   ("À échanger des valeurs typées avec du code JavaScript", True, "Par exemple pour écrire dans le " + c("localStorage") + " ou utiliser une bibliothèque JavaScript."),
   ("À choisir le port réseau du serveur de développement", False, "Le mot désigne ici un canal entre Elm et JavaScript."),
   ("À importer un module Elm dans un autre", False, "C'est le rôle de " + c("import") + "."),
   ("À exécuter du JavaScript dans " + c("update"), False, c("update") + " envoie une commande sur le port ; c'est le JavaScript abonné qui s'exécute, hors d'Elm.")]),
 ("2.08 Redux", "Dans Redux, qui s'inspire d'Elm, quel élément correspond à " + c("update") + " ?", [
   ("Le reducer", True, "Il reçoit l'état et une action, et renvoie le nouvel état."),
   ("Le store", False, "Le store contient l'état : il correspond au " + c("Model") + "."),
   ("L'action", False, "L'action correspond au " + c("Msg") + "."),
   ("Le composant React", False, "Les composants correspondent à " + c("view") + ".")]),
 ("2.09 Champ manquant", "On ajoute un champ " + c("filtre : Filtre") + " au type " + c("Model") + ", sans modifier " + c("init") + ". Que répond le compilateur ?", [
   ("Une erreur TYPE MISMATCH : le champ " + c("filtre") + " manque dans " + c("init"), True, "Le compilateur indique même : « Looks like the filtre field is missing »."),
   ("Rien : " + c("filtre") + " vaut " + c("Nothing") + " par défaut", False, "Elm n'a pas de valeur par défaut : chaque champ doit être donné."),
   ("Rien : " + c("filtre") + " vaut " + c("undefined") + " jusqu'au premier message", False, c("undefined") + " n'existe pas en Elm."),
   ("Une erreur MISSING PATTERNS dans " + c("update"), False, "Aucun " + c("case") + " n'est concerné : c'est la valeur " + c("init") + " qui n'a plus le bon type.")]),
 ("2.10 Un nouveau statut", "Dans la Todo List, on ajoute " + c("Archivee") + " au type " + c("Statut") + ". " + c("basculer") + " et " + c("libelle") + " font chacune un " + c("case") + " sur le statut, une branche par cas, sans branche par défaut. Que se passe-t-il ?", [
   ("Le compilateur signale les deux fonctions, avant toute exécution", True, "Deux erreurs MISSING PATTERNS : c'est l'exhaustivité du chapitre 1 au travail."),
   ("L'application compile ; une tâche archivée s'affiche sans libellé", False, "Elm refuse un " + c("case") + " incomplet : le programme ne compile pas."),
   ("Seule la première fonction est signalée", False, "Le compilateur signale tous les " + c("case") + " incomplets."),
   ("Le compilateur demande d'ajouter une branche " + c("_ ->"), False, "Il liste les cas manquants ; une branche par défaut masquerait les prochains oublis.")]),
]

# ------------------------------------------------------------------ glossaire
# (concept, alias, définition, sensible à la casse, lien automatique)
G = [
 ("The Elm Architecture", ["TEA", "architecture Elm"], f"Structure commune à toutes les applications Elm : un modèle ({c('Model')}), des messages ({c('Msg')}), une fonction {c('update')} qui calcule le nouveau modèle et une fonction {c('view')} qui décrit la page. Le runtime fait tourner la boucle. Redux en est directement inspiré.", 0, 1),
 ("Model", [], f"En Elm, l'état complet de l'application à un instant donné, en général un enregistrement. Il ne contient ni fonctions ni éléments du DOM : tout ce qui s'affiche en vient. On ne le modifie pas : {c('update')} en renvoie un nouveau.", 1, 0),
 ("Msg", ["Message"], f"En Elm, le type somme qui liste tout ce qui peut arriver dans l'application : {c('type Msg = SaisieModifiee String | Ajouter')}. Un message peut transporter une donnée. L'équivalent d'une action en Redux.", 1, 0),
 ("update", [], f"Fonction pure d'une application Elm qui reçoit un message et le modèle actuel, et renvoie le nouveau modèle ({c('Msg -> Model -> Model')}). Le compilateur vérifie qu'elle traite chaque message. L'équivalent d'un reducer en Redux.", 1, 0),
 ("view", [], f"Fonction pure d'une application Elm qui décrit la page à partir du modèle ({c('Model -> Html Msg')}). Elle déclare quels messages envoyer sur les événements ({c('onClick')}, {c('onInput')}) ; le runtime met à jour le DOM.", 1, 0),
 ("Html msg", ["Html Msg"], f"Type Elm du HTML produit par une vue : {c('Html Msg')} se lit « du HTML qui peut produire des messages de type Msg ». Il garantit que la page n'envoie que des messages que {c('update')} sait traiter.", 1, 0),
 ("Cmd", ["Commande"], f"En Elm, la description d'un effet de bord (requête HTTP, nombre aléatoire, envoi sur un port) renvoyée par {c('update')} avec {c('Browser.element')}. Le runtime l'exécute et renvoie le résultat sous forme de message ; {c('update')} reste pure.", 1, 0),
 ("Port", ["Ports"], f"Canal typé entre une application Elm et du code JavaScript : {c('port sauvegarder : List String -> Cmd msg')}. Le JavaScript s'abonne aux ports de sortie et envoie des valeurs dans les ports d'entrée ; Elm vérifie le type de ce qui arrive.", 0, 1),
 ("Runtime Elm", ["runtime"], f"La partie du programme compilé, fournie par Elm, qui fait tourner l'application : elle appelle {c('view')}, met à jour le DOM, transforme les événements en messages, appelle {c('update')} et exécute les commandes. Le code écrit par le développeur reste pur.", 0, 1),
 ("Mise à jour d'enregistrement", [], f"Syntaxe Elm qui crée un nouvel enregistrement identique à un autre, sauf les champs nommés : {c('{ model | saisie = texte }')}. L'original ne change pas. Équivalent de {c('{ ...model, saisie: texte }')} en JavaScript.", 0, 1),
]

# ------------------------------------------------------------------ sorties
def gift_esc(s):   # caractères spéciaux du format GIFT
    return re.sub(r'([~=#{}:\\])', r'\\\1', s)
cat = "$CATEGORY: $course$/top/Chapitre 2 - Elm"
gift = ["// Chapitre 2 · Elm · 10 questions pour la banque (import : Banque de questions → Importer → GIFT)", "// Choix unique, une seule bonne réponse, retour sur chaque réponse.", cat, ""]
for title, stem, answers in Q:
    assert sum(ok for _, ok, _ in answers) == 1
    lines = [f"::{gift_esc(title)}::[html]{gift_esc(stem)} {{"]
    for a, ok, fb in answers:
        lines.append(f"\t{'=' if ok else '~'}{gift_esc(a)}#{gift_esc(fb)}")
    lines.append("}")
    gift += lines + [""]
open(os.path.join(OUT, "questions-chapitre2-gift.txt"), "w", encoding="utf-8").write("\n".join(gift))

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
open(os.path.join(OUT, "glossaire-chapitre2.xml"), "w", encoding="utf-8").write(xml)

frag = "<!-- Chapitre 2 · Elm et son architecture : à coller dans l'éditeur Moodle, vue « code source » (bouton </>). -->\n" + PAGE.strip() + "\n"
open(os.path.join(OUT, "page-chapitre2.html"), "w", encoding="utf-8").write(frag)

# ------------------------------------------------------------------ page de relecture
text_len = len(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", PAGE)).strip())
qhtml = "".join(f"""<div class="q"><p class="qt"><span class="qn">{t.split()[0]}</span>{stem}</p><ul>{''.join(f'<li class="{"ok" if ok else ""}">{"✓" if ok else "✗"} {a}<br><small>{fb}</small></li>' for a, ok, fb in ans)}</ul></div>""" for t, stem, ans in Q)
ghtml = "".join(f"""<div class="g"><b>{concept}</b>{f' <small>· aussi : {", ".join(aliases)}</small>' if aliases else ''}{'' if link else ' <small>· pas de lien automatique</small>'}<p>{d}</p></div>""" for concept, aliases, d, cs, link in G)
review = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relecture · Chapitre 2 sur Moodle</title>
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
<header><div class="wrap"><p class="kick">Relecture · Chapitre 2 · Iles Asma</p><h1>La page, le quiz et le glossaire du chapitre 2</h1>
<p style="margin:0">Le contenu Moodle du chapitre 2, à relire avant l'import : la page de cours telle qu'elle s'affichera, les 10 questions avec la bonne réponse en vert, et les 10 articles du glossaire.</p></div></header>
<main class="wrap">
<h2>Les fichiers et comment les importer</h2>
<div class="card"><ol>
<li><b>Page de cours</b> · <code>page-chapitre2.html</code> ({text_len:,} signes de texte).<br>Dans la section « Chapitre 2 · Elm », ajouter une activité Page nommée « Chapitre 2 · Elm et son architecture », passer l'éditeur en code source (bouton <code>&lt;/&gt;</code>) et coller le contenu du fichier. Remplacer ensuite chaque encadré « ▶ Vidéo » par la vidéo déposée (bouton Multimédia). Déposer à côté une ressource Fichier <code>todo-elm.zip</code> (le dossier <code>code/2.2-todo-elm</code> zippé, sans <code>node_modules</code> ni <code>elm-stuff</code>).</li>
<li><b>Questions</b> · <code>questions-chapitre2-gift.txt</code>.<br>Banque de questions → Importer → format GIFT → déposer le fichier. Les 10 questions arrivent dans la catégorie « Chapitre 2 - Elm ». Le quiz du chapitre : 5 questions aléatoires de cette catégorie, tentatives illimitées.</li>
<li><b>Glossaire</b> · <code>glossaire-chapitre2.xml</code>.<br>Activité Glossaire (section Présentation) → Importer des articles → déposer le fichier, destination « Glossaire actuel ». Les termes deviennent des liens dans toutes les pages si le filtre « Liens automatiques du glossaire » est activé pour le cours.</li>
</ol></div>
<h2>La page de cours</h2>
<div class="page">{PAGE}</div>
<h2>Les 10 questions</h2>
<p style="color:#6B645B;margin:0 0 6px">Choix unique, une seule bonne réponse sans ambiguïté, un retour d'une phrase sur chaque réponse. Répartition : architecture et rôles 2, mise à jour d'enregistrement 1, messages et exhaustivité 3, vue 1, commandes et ports 2, Redux 1.</p>
{qhtml}
<h2>Les 10 articles du glossaire</h2><p style="color:#6B645B;margin:0 0 6px">Les noms de code (<code>Model</code>, <code>Msg</code>, <code>update</code>, <code>view</code>, <code>Html msg</code>, <code>Cmd</code>) sont dans le glossaire sans lien automatique : sinon Moodle les soulignerait jusque dans les blocs de code. Ils sont sensibles à la casse.</p>
{ghtml}
</main><footer><div class="wrap">Projet FYC · 5IW2 · Généré par <code>scripts/moodle/chapitre2.py</code> : une correction se fait dans ce fichier, puis on régénère les quatre sorties.</div></footer></body></html>"""
open(os.path.join(OUT, "relecture-moodle-chapitre2.html"), "w", encoding="utf-8").write(review)
print(f"page : {text_len} signes · {len(Q)} questions · {len(G)} articles → {OUT}")
