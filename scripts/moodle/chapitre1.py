"""Chapitre 1 · Les bases fonctionnelles : contenu Moodle (page de cours, 10 questions, glossaire).

Un seul fichier source pour quatre sorties, dans membres/A-ilia/moodle/ :
  page-chapitre1.html              fragment HTML à coller dans l'éditeur de la page Moodle (vue code source)
  questions-chapitre1-gift.txt     10 questions à importer dans la banque de questions (format GIFT)
  glossaire-chapitre1.xml          11 articles à importer dans l'activité Glossaire (format XML de Moodle)
  relecture-moodle-chapitre1.html  page de relecture : la page de cours, les questions avec leurs réponses, le glossaire
Usage : python3 chapitre1.py <dossier de sortie>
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
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">CHAPITRE 1</p>
<p style="margin:0 0 8px;font-size:1.7em;font-weight:bold;line-height:1.2">Les bases fonctionnelles</p>
<p style="margin:0">Ce chapitre pose les notions que les chapitres Elm, ReScript et TypeScript utilisent ensuite sans les réexpliquer : fonctions pures, immuabilité, effets de bord, fonctions d'ordre supérieur, types somme et pattern matching. Les exemples sont en JavaScript, que vous connaissez déjà ; la dernière partie montre la même idée dans les trois langages du cours.</p>
</div>

{note('''<b>À la fin de ce chapitre, vous savez :</b>
<ul style="margin:6px 0 6px">
<li>reconnaître une fonction pure et expliquer pourquoi elle est simple à tester ;</li>
<li>mettre à jour une donnée sans la modifier ;</li>
<li>placer les effets de bord à la périphérie d'une application ;</li>
<li>modéliser un état avec un type somme, et dire ce qu'est l'exhaustivité.</li>
</ul>
<b>Durée :</b> environ 1 heure, dont 17 minutes de vidéo. <b>Prérequis :</b> JavaScript (fonctions fléchées, tableaux, objets).''')}

{h(1, "Pourquoi la programmation fonctionnelle sur le Web")}
{vlink("49653", "Vidéo 1.1 · Pourquoi la programmation fonctionnelle sur le Web", "4 min 44 · sous-titres en français", "La partie 1 de cette fiche reprend la vidéo à votre rythme, avec le code à copier.")}
<p>Trois bugs reviennent sans cesse dans les applications JavaScript. Le langage les accepte tous : on les découvre à l'exécution, parfois chez l'utilisateur.</p>
<p><b>La valeur absente.</b> Si la liste est vide, {c("taches[0]")} vaut {c("undefined")}, et l'application s'arrête.</p>
{code('''const taches = await chargerTaches();   // [] si la liste est vide
afficher(taches[0].titre);
// TypeError: Cannot read properties of undefined''')}
<p><b>La donnée modifiée ailleurs.</b> {c("sort")} ne crée pas de copie : il trie le tableau qu'on lui passe. La liste affichée ailleurs change d'ordre sans que personne ne l'ait demandé.</p>
{code('''function troisPremieres(taches) {
  // sort trie aussi le tableau d'origine
  return taches.sort(parEcheance).slice(0, 3);
}''')}
<p><b>Le cas oublié.</b> On ajoute un statut « archivée » ; la fonction n'a pas de branche pour lui et renvoie {c("undefined")}, sans erreur ni avertissement.</p>
{code('''function libelle(statut) {
  switch (statut) {
    case "active": return "À faire";
    case "faite":  return "Terminée";
  }
}
libelle("archivee");   // undefined''')}
<p>La programmation fonctionnelle typée répond à chacun de ces bugs par une règle, toutes construites sur les fonctions pures :</p>
{table(["Bug", "Règle", "Dans ce chapitre"], [
 ["Lire une propriété d'une valeur absente", f"L'absence est un type : {c('Maybe')}, {c('option')}", "Partie 6"],
 ["Une donnée modifiée par une autre fonction", "Immuabilité : on crée une nouvelle valeur", "Partie 3"],
 ["Un cas oublié dans un <code>switch</code>", "Types somme : le compilateur vérifie que chaque cas est traité", "Partie 6"]])}
<p>L'idée commune : <b>déplacer les erreurs de l'exécution vers la compilation</b>. Ce n'est pas une garantie absolue (un programme qui compile peut encore calculer un mauvais total), mais toute une famille d'erreurs disparaît avant même qu'on lance l'application.</p>
<p>Les trois langages du cours appliquent ces idées à des degrés différents. {chip("elm")} est purement fonctionnel et conçu uniquement pour les interfaces web : pas de {c("null")}, pas de mutation, une seule architecture. {chip("res")} reprend le système de types d'OCaml avec une syntaxe proche de JavaScript, et produit du JavaScript lisible qui s'utilise avec React. {chip("ts")} ajoute des types à JavaScript : le typage est graduel et le style fonctionnel y est un choix, pas une obligation. Plus on va vers Elm, plus le compilateur protège ; plus on va vers TypeScript, plus l'intégration à un projet existant est simple. Le chapitre 5 les compare sur six critères.</p>

{h(2, "Les fonctions pures")}
{vlink("49652", "Vidéo 1.2 · Fonctions pures, immuabilité, effets de bord", "6 min 52 · sous-titres en français", "Les parties 2 à 5 de cette fiche reprennent la vidéo à votre rythme, avec le code à copier.")}
<p>Une fonction est <b>pure</b> si elle respecte deux règles :</p>
<ol><li>pour les mêmes entrées, elle renvoie toujours le même résultat ;</li><li>elle ne modifie rien en dehors d'elle-même.</li></ol>
{code('''const restantes = (taches) =>
  taches.filter((t) => !t.faite).length;

restantes([{ titre: "Courses", faite: false }]);   // 1, à chaque fois''')}
<p>Cette propriété s'appelle la <b>transparence référentielle</b> : partout où le programme appelle {c("restantes")} avec cette liste, on peut remplacer l'appel par son résultat, ici {c("1")}, sans rien changer au comportement.</p>
<p>Une fonction pure se teste sans rien préparer : une entrée, une sortie attendue. Elle se lit aussi sans connaître le reste du programme, puisque tout ce qu'elle utilise est dans ses paramètres. Voici trois façons, très courantes, d'être impure :</p>
{code('''// 1. Elle dépend de l'heure
const enRetard = (t) => t.echeance < Date.now();

// 2. Elle lit une variable que n'importe qui peut changer
let seuil = 3;
const urgente = (t) => t.priorite >= seuil;

// 3. Elle modifie son argument
function basculer(t) {
  t.faite = !t.faite;
  return t;
}''')}
<p>La correction est souvent simple : <b>passer en paramètre ce que la fonction allait chercher dehors</b>.</p>
{code('''// pure : l'heure arrive en paramètre
const enRetard = (t, maintenant) => t.echeance < maintenant;''')}

{h(3, "L'immuabilité")}
<p>Une donnée <b>immuable</b> ne change plus après sa création. Pour la « modifier », on crée une nouvelle valeur ; l'ancienne reste intacte.</p>
{table(["Mutation", "Nouvelle valeur"], [
 [c("tache.faite = true"), c("{ ...tache, faite: true }")],
 [c("taches.push(nouvelle)"), c("[...taches, nouvelle]")],
 [c("taches.sort(parEcheance)"), c("taches.toSorted(parEcheance)") + " <span style='color:#6B645B'>(ES2023)</span>"]])}
{code('''// pure : renvoie une nouvelle tâche
const basculer = (tache) => ({ ...tache, faite: !tache.faite });''')}
<p>JavaScript aide peu à tenir cette règle :</p>
{code('''const taches = Object.freeze([
  { titre: "Courses", faite: false },
]);

// TypeError : le tableau est gelé
taches.push({ titre: "Sport" });

// Accepté : l'objet intérieur, lui, n'est pas gelé
taches[0].faite = true;''')}
<ul>
<li>{c("const")} interdit de réaffecter la variable, pas de modifier son contenu ;</li>
<li>{c("Object.freeze")} ne gèle que le premier niveau.</li>
</ul>
{note(f'''En JavaScript, l'immuabilité est une <b>discipline</b>. En {chip("elm")}, c'est une <b>règle du langage</b> : aucune syntaxe ne permet de modifier une valeur. En {chip("res")}, les enregistrements sont immuables par défaut, mais les tableaux restent ceux de JavaScript. En {chip("ts")}, {c("readonly")} et {c("ReadonlyArray")} font vérifier la règle par le compilateur, sans effet à l'exécution.''')}

{h(4, "Isoler les effets de bord")}
<p>Un <b>effet de bord</b> est tout ce qu'une fonction fait d'autre que calculer son résultat, ou tout ce dont elle dépend en dehors de ses paramètres : appel réseau, modification du DOM, stockage local, lecture de l'heure, nombre aléatoire. Une application sans effets ne servirait à rien : il faut bien afficher et enregistrer. L'idée n'est donc pas de les supprimer, mais de <b>les isoler</b>.</p>
<p>Au centre, un <b>noyau pur</b> : des fonctions qui reçoivent l'état actuel et renvoient le nouvel état. Toute la logique est là, et elle se teste sans navigateur ni serveur. Autour, une <b>coquille</b> aussi fine que possible fait les effets.</p>
{code('''// Noyau pur : la logique, testable seule
const ajouter = (etat, tache) =>
  ({ ...etat, taches: [...etat.taches, tache] });

// Coquille : les effets, et rien d'autre
let etat = { taches: [] };
function surAjout(tache) {
  etat = ajouter(etat, tache);   // calcul pur
  afficher(etat);                // effet : DOM
  enregistrer(etat.taches);      // effet : localStorage
}''')}
<p>C'est le principe de Redux, et c'est exactement ce qu'impose l'architecture Elm, présentée au chapitre 2.</p>

{h(5, "Fonctions d'ordre supérieur et composition")}
<p>Une <b>fonction d'ordre supérieur</b> prend une fonction en paramètre, ou en renvoie une. Les plus utiles travaillent sur les listes, sans jamais modifier la liste d'origine :</p>
{code('''// garder
const restantes = taches.filter((t) => !t.faite);
// transformer
const titres = restantes.map((t) => t.titre);
// résumer
const nbFaites = taches.reduce((n, t) => (t.faite ? n + 1 : n), 0);''')}
<p>Une fois qu'on a de petites fonctions pures, on les assemble : c'est la <b>composition</b>. La fonction {c("pipe")} passe le résultat de chaque fonction à la suivante :</p>
{code('''const pipe = (...fonctions) => (valeur) =>
  fonctions.reduce((v, f) => f(v), valeur);

const titresRestants = pipe(
  (taches) => taches.filter((t) => !t.faite),
  (taches) => taches.map((t) => t.titre),
);''')}
<p>Chaque étape se teste séparément, et l'ensemble se lit de haut en bas. {chip("elm")} et {chip("res")} ont un opérateur pour l'écrire directement ({c("|>")} en Elm, {c("->")} en ReScript) ; en JavaScript, un opérateur équivalent est encore à l'étude.</p>

{h(6, "Types somme et pattern matching")}
{vlink("49651", "Vidéo 1.3 · Types somme et pattern matching", "5 min 12 · sous-titres en français", "La partie 6 de cette fiche reprend la vidéo à votre rythme, avec le code à copier.")}
<p>On combine des types de deux façons. Un <b>type produit</b> réunit plusieurs champs : une tâche a un identifiant <i>et</i> un titre <i>et</i> un statut. Un <b>type somme</b> liste des cas : un statut est {c("Active")} <i>ou</i> {c("Faite")} <i>ou</i> {c("Archivee")}, et rien d'autre.</p>
<p>Pour un statut, un booléen ne sait dire que deux choses, et une chaîne de caractères accepte n'importe quoi ({c('"Faite "')} avec un espace, {c('"fini"')}). Un type somme ne laisse passer que les valeurs prévues :</p>
{code('type Statut = Active | Faite | Archivee', "elm")}
{code('type statut = Active | Faite | Archivee', "res")}
{code('type Statut = "active" | "faite" | "archivee";', "ts")}
{note('Ces noms sont ceux de la Todo List utilisée dans tout le cours : <code>Tache</code> (<code>id</code>, <code>titre</code>, <code>statut</code>) et <code>Statut = Active | Faite | Archivee</code>.', "#FBEFCB")}
<p><b>Remplacer {c("null")}.</b> Le type somme règle aussi le problème de la valeur absente : l'absence devient un cas, écrit dans le type.</p>
{table(["Langage", "Premier élément d'une liste", "Type obtenu"], [
 [chip("elm"), c("List.head taches"), f"{c('Maybe Tache')} : {c('Just tache')} ou {c('Nothing')}"],
 [chip("res"), c("taches->Array.get(0)"), f"{c('option<tache>')} : {c('Some(tache)')} ou {c('None')}"],
 [chip("ts"), c("taches.at(0)"), f"{c('Tache | undefined')}"]])}
<p>{c("Maybe")} n'a rien de magique : c'est un type somme ordinaire, {c("type Maybe a = Just a | Nothing")}. En TypeScript, attention : l'accès par crochets {c("taches[0]")} reste typé {c("Tache")}, sauf avec l'option {c("noUncheckedIndexedAccess")} (chapitre 4).</p>
<p><b>Le pattern matching</b> examine une valeur et choisit une branche selon sa forme :</p>
{code('''libelle statut =
    case statut of
        Active ->
            "À faire"

        Faite ->
            "Terminée"

        Archivee ->
            "Archivée"''', "elm")}
{code('''let libelle = statut =>
  switch statut {
  | Active => "À faire"
  | Faite => "Terminée"
  | Archivee => "Archivée"
  }''', "res")}
<p>Sur un {c("Maybe")}, il ouvre aussi la valeur : impossible d'utiliser la tâche sans avoir traité le cas où elle n'existe pas.</p>
{code('''case List.head taches of
    Just tache ->
        tache.titre

    Nothing ->
        "Aucune tâche"''', "elm")}
<p><b>L'exhaustivité.</b> Comme le type liste tous les cas, le compilateur peut vérifier que chaque {c("case")} ou {c("switch")} les traite tous. Ajouter {c("Archivee")} au type fait alors apparaître chaque fonction qui l'oublie. Les trois langages ne réagissent pas de la même façon : vous le verrez en direct dans les chapitres 2, 3 et 4, puis dans la comparaison (vidéo 5.1).</p>
{note('<b>Évitez la branche par défaut</b> (<code>_</code> en Elm et ReScript, <code>default</code> en TypeScript) quand vous traitez un type somme. Elle attrape aussi les cas ajoutés plus tard : une tâche archivée s\'afficherait comme terminée, et le compilateur ne dirait rien. Une branche par cas, c\'est ce qui permet au compilateur de vous prévenir.', "#F6D9CF")}

{h(7, "À retenir")}
<ul>
<li>Une <b>fonction pure</b> ne dépend que de ses paramètres et ne modifie rien : on peut remplacer son appel par son résultat.</li>
<li>On ne modifie pas une donnée, on en crée une nouvelle : c'est l'<b>immuabilité</b>.</li>
<li>Les <b>effets de bord</b> se regroupent dans une coquille fine, autour d'un noyau pur.</li>
<li><b>map</b>, <b>filter</b> et <b>reduce</b> remplacent la plupart des boucles ; la <b>composition</b> assemble de petites fonctions.</li>
<li>Un <b>type somme</b> liste tous les cas possibles ; l'absence s'écrit dans le type ({c("Maybe")}, {c("option")}).</li>
<li>Le <b>pattern matching</b> traite chaque cas ; sans branche par défaut, le compilateur vérifie qu'aucun n'est oublié.</li>
</ul>
{note("<b>Testez-vous.</b> Le quiz du chapitre compte 10 questions ; tentatives illimitées, sans note. Ces questions reviennent dans l'examen final.")}
<p style="color:#6B645B;font-size:0.9em"><b>Pour aller plus loin.</b> Le guide officiel d'Elm (guide.elm-lang.org) · la documentation de ReScript, partie « Pattern Matching / Destructuring » (rescript-lang.org) · le manuel de TypeScript, chapitre « Narrowing », section « Exhaustiveness checking » (typescriptlang.org) · la conférence de Richard Feldman « Making Impossible States Impossible » (elm-conf 2016).</p>
"""

# ------------------------------------------------------------------ questions
# (titre, énoncé HTML, [(réponse HTML, correcte, retour)])
Q = [
 ("1.01 Fonction pure", "Laquelle de ces fonctions est pure ?", [
   (c("const total = (prix, qte) => prix * qte;"), True, "Elle ne dépend que de ses paramètres et ne modifie rien."),
   (c("const enRetard = (t) => t.echeance < Date.now();"), False, "Elle lit l'heure : le même appel ne donne pas toujours le même résultat."),
   (c("const ajouter = (liste, x) => { liste.push(x); return liste; };"), False, "Elle modifie le tableau reçu en paramètre."),
   (c("let n = 0; const suivant = () => ++n;"), False, "Elle modifie une variable extérieure : chaque appel renvoie un résultat différent.")]),
 ("1.02 Transparence référentielle", "Que permet la transparence référentielle d'une fonction pure ?", [
   ("Remplacer un appel par son résultat sans changer le comportement du programme", True, "C'est la définition : l'appel et sa valeur sont interchangeables."),
   ("Exécuter la fonction plus vite", False, "La transparence référentielle ne dit rien de la vitesse."),
   ("Interdire la réaffectation des variables", False, "C'est le rôle de " + c("const") + ", qui est une autre notion."),
   ("Faire vérifier tous les cas d'un " + c("switch") + " par le compilateur", False, "C'est l'exhaustivité, liée aux types somme.")]),
 ("1.03 const et mutation", "Que se passe-t-il à l'exécution de ce code JavaScript ?<br>" + c("const taches = []; taches.push({ titre: \"Courses\" });"), [
   ("Le code s'exécute : " + c("const") + " empêche de réaffecter la variable, pas de modifier le tableau", True, c("const") + " ne rend pas la valeur immuable."),
   ("Une " + c("TypeError") + " est levée", False, "Seul un tableau gelé avec " + c("Object.freeze") + " lève une erreur sur " + c("push") + "."),
   ("Une erreur de syntaxe empêche le code de s'exécuter", False, "Le code est valide."),
   (c("push") + " renvoie un nouveau tableau et laisse " + c("taches") + " vide", False, c("push") + " modifie le tableau et renvoie sa nouvelle longueur.")]),
 ("1.04 Mise à jour sans mutation", "Quelle expression marque une tâche comme faite <b>sans modifier</b> l'objet " + c("tache") + " d'origine ?", [
   (c("({ ...tache, faite: true })"), True, "La décomposition crée un nouvel objet ; l'ancien reste intact."),
   (c("tache.faite = true"), False, "C'est une mutation de l'objet d'origine."),
   (c("Object.assign(tache, { faite: true })"), False, c("Object.assign") + " modifie son premier argument."),
   (c("(tache.faite = true, tache)"), False, "L'objet est modifié avant d'être renvoyé.")]),
 ("1.05 Effets de bord", "Dans une application organisée en « noyau pur, coquille fine », où se trouve l'écriture dans le " + c("localStorage") + " ?", [
   ("Dans la coquille, après le calcul du nouvel état", True, "Les effets de bord sont regroupés autour du noyau pur."),
   ("Dans la fonction qui calcule le nouvel état", False, "Cette fonction doit rester pure pour être testée seule."),
   ("Dans chaque fonction qui manipule les tâches", False, "Les effets seraient alors dispersés dans tout le programme."),
   ("Nulle part : une application fonctionnelle ne fait aucun effet de bord", False, "Il faut bien afficher et enregistrer : on isole les effets, on ne les supprime pas.")]),
 ("1.06 Ordre supérieur", "Laquelle de ces fonctions <b>n'est pas</b> une fonction d'ordre supérieur ?", [
   (c("Math.max"), True, "Elle reçoit des nombres, pas une fonction, et renvoie un nombre."),
   (c("Array.prototype.map"), False, "Elle reçoit une fonction appliquée à chaque élément."),
   (c("Array.prototype.filter"), False, "Elle reçoit une fonction qui décide quels éléments garder."),
   (c("const pipe = (...fs) => (x) => fs.reduce((v, f) => f(v), x)"), False, "Elle reçoit des fonctions et en renvoie une.")]),
 ("1.07 Composition", "Avec " + c("const pipe = (...fs) => (x) => fs.reduce((v, f) => f(v), x)") + ", que vaut " + c("pipe(f, g)(x)") + " ?", [
   (c("g(f(x))"), True, c("pipe") + " applique les fonctions de gauche à droite : f d'abord, puis g sur son résultat."),
   (c("f(g(x))"), False, "Ici g serait appliquée en premier : c'est l'ordre inverse de " + c("pipe") + "."),
   (c("[f(x), g(x)]"), False, c("pipe") + " enchaîne les fonctions, il ne les applique pas chacune à x."),
   (c("f(x) + g(x)"), False, "Les résultats ne sont pas additionnés : chacun passe à la fonction suivante.")]),
 ("1.08 Type somme", "Qu'est-ce qu'un type somme, comme " + c("type Statut = Active | Faite | Archivee") + " ?", [
   ("Un type qui liste tous les cas possibles : une valeur est exactement l'un d'eux", True, "Le compilateur refuse toute autre valeur."),
   ("Un type qui réunit plusieurs champs dans un même objet", False, "C'est un type produit, comme une tâche avec un id, un titre et un statut."),
   ("Un type numérique qui additionne ses valeurs", False, "« Somme » désigne le nombre de valeurs possibles : la somme des cas."),
   ("Un autre nom pour le type " + c("string"), False, "Une chaîne accepte n'importe quel texte ; un type somme n'accepte que les cas listés.")]),
 ("1.09 Maybe et option", "En Elm, " + c("List.head taches") + " a le type " + c("Maybe Tache") + ". Pourquoi ?", [
   ("La liste peut être vide : l'absence de tâche fait partie du type et doit être traitée", True, "On obtient " + c("Just tache") + " ou " + c("Nothing") + ", et le compilateur oblige à traiter les deux."),
   ("Elm ne sait pas déduire le type du premier élément", False, "Elm infère très bien les types ; " + c("Maybe") + " exprime une absence possible."),
   ("Pour que la tâche obtenue puisse être modifiée", False, "En Elm, aucune valeur ne peut être modifiée."),
   (c("Maybe") + " indique que la fonction peut lever une exception", False, "Elm n'a pas d'exceptions à l'exécution : l'absence est une valeur, " + c("Nothing") + ".")]),
 ("1.10 Exhaustivité", "On ajoute " + c("Archivee") + " au type " + c("Statut") + ". La fonction " + c("libelle") + " traite " + c("Active") + ", puis tous les autres cas avec une branche par défaut (" + c("_") + " ou " + c("default") + "). Que se passe-t-il ?", [
   ("Le compilateur ne signale rien : " + c("Archivee") + " tombe dans la branche par défaut", True, "C'est pourquoi on évite la branche par défaut sur un type somme : une branche par cas."),
   ("Le compilateur refuse de compiler", False, "La branche par défaut couvre tous les cas : la vérification d'exhaustivité est satisfaite."),
   ("Une erreur se produit à l'exécution", False, "La branche par défaut renvoie une valeur ; l'erreur est silencieuse."),
   ("Le compilateur ajoute la branche manquante", False, "Aucun compilateur n'écrit de code à votre place.")]),
]

# ------------------------------------------------------------------ glossaire
G = [
 ("Fonction pure", [], f"Fonction qui renvoie toujours le même résultat pour les mêmes entrées et ne modifie rien en dehors d'elle-même. Exemple : {c('const total = (prix, qte) => prix * qte')}. Elle se teste sans rien préparer et permet la transparence référentielle."),
 ("Effet de bord", ["Effets de bord"], f"Tout ce qu'une fonction fait d'autre que calculer son résultat, ou ce dont elle dépend hors de ses paramètres : appel réseau, modification du DOM, stockage, lecture de l'heure, nombre aléatoire. En programmation fonctionnelle, on les isole dans une coquille fine autour d'un noyau pur."),
 ("Transparence référentielle", [], f"Propriété d'une expression qu'on peut remplacer par sa valeur sans changer le comportement du programme. Si {c('restantes(liste)')} vaut 1, on peut écrire 1 à sa place. C'est la conséquence directe d'une fonction pure."),
 ("Immuabilité", ["Immuable", "Immuables"], f"Une donnée immuable ne change plus après sa création ; pour la « modifier », on crée une nouvelle valeur. Exemple : {c('{ ...tache, faite: true }')} au lieu de {c('tache.faite = true')}. Règle du langage en Elm, discipline en JavaScript."),
 ("Fonction d'ordre supérieur", ["Fonctions d'ordre supérieur"], f"Fonction qui reçoit une fonction en paramètre ou en renvoie une. Exemples : {c('map')}, {c('filter')}, {c('reduce')}."),
 ("Composition", [], f"Assemblage de fonctions où le résultat de l'une devient l'entrée de la suivante. En JavaScript avec une fonction {c('pipe')} ; en Elm avec l'opérateur {c('|>')}, en ReScript avec {c('->')}."),
 ("Type produit", [], f"Type qui réunit plusieurs champs : une valeur a un champ <i>et</i> un autre. Exemple : une tâche {c('{ id, titre, statut }')}. Son nombre de valeurs possibles est le produit de celles de ses champs."),
 ("Type somme", ["Types somme", "Variant"], f"Type qui liste tous les cas possibles : une valeur est exactement l'un d'eux. Exemple : {c('type Statut = Active | Faite | Archivee')}. Appelé « variant » en ReScript ; TypeScript l'approche avec des unions de littéraux."),
 ("Pattern matching", ["Filtrage par motif"], f"Construction qui examine une valeur et choisit une branche selon sa forme, en donnant accès à son contenu : {c('case … of')} en Elm, {c('switch')} en ReScript et en TypeScript. Associé à un type somme, il permet la vérification d'exhaustivité."),
 ("Exhaustivité", ["Exhaustif"], f"Vérification, par le compilateur, qu'un pattern matching traite tous les cas d'un type somme. Une branche par défaut ({c('_')}, {c('default')}) la neutralise : les cas ajoutés plus tard y tombent sans avertissement."),
 ("Maybe", [], f"Type somme qui représente une valeur peut-être absente : {c('Just valeur')} ou {c('Nothing')} en Elm, {c('Some(valeur)')} ou {c('None')} ({c('option')}) en ReScript. Il remplace {c('null')} : l'absence est écrite dans le type et doit être traitée."),
]

# ------------------------------------------------------------------ sorties
def gift_esc(s):   # caractères spéciaux du format GIFT
    return re.sub(r'([~=#{}:\\])', r'\\\1', s)
cat = "$CATEGORY: $course$/top/Chapitre 1 - Les bases fonctionnelles"
gift = ["// Chapitre 1 · Les bases fonctionnelles · 10 questions pour la banque (import : Banque de questions → Importer → GIFT)", "// Choix unique, une seule bonne réponse, retour sur chaque réponse.", cat, ""]
for title, stem, answers in Q:
    assert sum(ok for _, ok, _ in answers) == 1
    lines = [f"::{gift_esc(title)}::[html]{gift_esc(stem)} {{"]
    for a, ok, fb in answers:
        lines.append(f"\t{'=' if ok else '~'}{gift_esc(a)}#{gift_esc(fb)}")
    lines.append("}")
    gift += lines + [""]
open(os.path.join(OUT, "questions-chapitre1-gift.txt"), "w", encoding="utf-8").write("\n".join(gift))

X = lambda s: html.escape(s, quote=True)
entries = []
for concept, aliases, d in G:
    al = "".join(f"<ALIAS><NAME>{X(a)}</NAME></ALIAS>" for a in aliases)
    entries.append(f"""    <ENTRY>
      <CONCEPT>{X(concept)}</CONCEPT>
      <DEFINITION>{X('<p>' + d + '</p>')}</DEFINITION>
      <FORMAT>1</FORMAT>
      <USEDYNALINK>1</USEDYNALINK>
      <CASESENSITIVE>{1 if concept == 'Maybe' else 0}</CASESENSITIVE>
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
open(os.path.join(OUT, "glossaire-chapitre1.xml"), "w", encoding="utf-8").write(xml)

frag = "<!-- Chapitre 1 · Les bases fonctionnelles : à coller dans l'éditeur Moodle, vue « code source » (bouton </>). -->\n" + PAGE.strip() + "\n"
open(os.path.join(OUT, "page-chapitre1.html"), "w", encoding="utf-8").write(frag)

# ------------------------------------------------------------------ page de relecture
text_len = len(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", PAGE)).strip())
qhtml = "".join(f"""<div class="q"><p class="qt"><span class="qn">{t.split()[0]}</span>{stem}</p><ul>{''.join(f'<li class="{"ok" if ok else ""}">{"✓" if ok else "✗"} {a}<br><small>{fb}</small></li>' for a, ok, fb in ans)}</ul></div>""" for t, stem, ans in Q)
ghtml = "".join(f"""<div class="g"><b>{concept}</b>{f' <small>· aussi : {", ".join(aliases)}</small>' if aliases else ''}<p>{d}</p></div>""" for concept, aliases, d in G)
review = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relecture · Chapitre 1 sur Moodle</title>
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
<header><div class="wrap"><p class="kick">Relecture · Chapitre 1 · Ilia Choumitzky</p><h1>La page, le quiz et le glossaire du chapitre 1</h1>
<p style="margin:0">Le contenu Moodle du chapitre 1, à relire avant l'import : la page de cours telle qu'elle s'affichera, les 10 questions avec la bonne réponse en vert, et les 11 articles du glossaire.</p></div></header>
<main class="wrap">
<h2>Les fichiers et comment les importer</h2>
<div class="card"><ol>
<li><b>Page de cours</b> · <code>page-chapitre1.html</code> ({text_len:,} signes de texte).<br>Ouvrir la page « Introduction à la programmation fonctionnelle » en modification, la renommer « Chapitre 1 · Les bases fonctionnelles », passer l'éditeur en code source (bouton <code>&lt;/&gt;</code>), remplacer tout le contenu par celui du fichier. Remplacer ensuite chaque encadré « ▶ Vidéo » par la vidéo déposée (bouton Multimédia). Supprimer le lien YouTube « Cours 1 – vidéo ».</li>
<li><b>Questions</b> · <code>questions-chapitre1-gift.txt</code>.<br>Banque de questions → Importer → format GIFT → déposer le fichier. Les 10 questions arrivent dans la catégorie « Chapitre 1 - Les bases fonctionnelles ». Le quiz du chapitre : 5 questions aléatoires de cette catégorie, tentatives illimitées. Supprimer l'ancien « Petit quiz » et sa question ambiguë.</li>
<li><b>Glossaire</b> · <code>glossaire-chapitre1.xml</code>.<br>Activité Glossaire (section Présentation) → Importer des articles → déposer le fichier, destination « Glossaire actuel ». Les termes deviennent des liens dans toutes les pages si le filtre « Liens automatiques du glossaire » est activé pour le cours.</li>
</ol></div>
<h2>La page de cours</h2>
<div class="page">{PAGE}</div>
<h2>Les 10 questions</h2>
<p style="color:#6B645B;margin:0 0 6px">Choix unique, une seule bonne réponse sans ambiguïté, un retour d'une phrase sur chaque réponse. Répartition : fonctions pures 2, immuabilité 2, effets de bord 1, ordre supérieur et composition 2, types somme et <code>Maybe</code> 2, exhaustivité 1.</p>
{qhtml}
<h2>Les 11 articles du glossaire</h2>
{ghtml}
</main><footer><div class="wrap">Projet FYC · 5IW2 · Généré par <code>scripts/moodle/chapitre1.py</code> : une correction se fait dans ce fichier, puis on régénère les quatre sorties.</div></footer></body></html>"""
open(os.path.join(OUT, "relecture-moodle-chapitre1.html"), "w", encoding="utf-8").write(review)
print(f"page : {text_len} signes · {len(Q)} questions · {len(G)} articles → {OUT}")
