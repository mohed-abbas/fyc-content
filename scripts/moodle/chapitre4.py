"""Chapitre 4 · TypeScript en style fonctionnel : contenu Moodle (page de cours, 10 questions, glossaire).

Un seul fichier source pour quatre sorties, dans membres/D-wilson/moodle/ :
  page-chapitre4.html              fragment HTML à coller dans l'éditeur de la page Moodle (vue code source)
  questions-chapitre4-gift.txt     10 questions à importer dans la banque de questions (format GIFT)
  glossaire-chapitre4.xml          10 articles à importer dans l'activité Glossaire (format XML de Moodle)
  relecture-moodle-chapitre4.html  page de relecture : la page de cours, les questions avec leurs réponses, le glossaire
Usage : python3 chapitre4.py <dossier de sortie>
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
<p style="margin:0 0 6px;font-weight:bold;letter-spacing:.08em;font-size:0.85em">CHAPITRE 4</p>
<p style="margin:0 0 8px;font-size:1.7em;font-weight:bold;line-height:1.2">TypeScript en style fonctionnel</p>
<p style="margin:0">TypeScript est le plus utilisé des trois langages du cours, et le moins strict : rien n'y impose le style fonctionnel. Ce chapitre montre les options et les constructions qui l'en rapprochent (mode strict, unions discriminées, <code>readonly</code>, <code>never</code>), puis réécrit la Todo List en TypeScript et React, et montre ce qui se passe quand on retire le mode strict.</p>
</div>

{note('''<b>À la fin de ce chapitre, vous savez :</b>
<ul style="margin:6px 0 6px">
<li>activer le mode strict et dire ce qu'il change pour <code>null</code> et <code>undefined</code> ;</li>
<li>écrire un type somme en TypeScript (union de littéraux, union discriminée) et l'utiliser dans un <code>switch</code> ;</li>
<li>interdire la mutation avec <code>readonly</code>, <code>ReadonlyArray</code> et <code>as const</code> ;</li>
<li>faire vérifier l'exhaustivité par le compilateur, avec <code>never</code> ou un type de retour explicite ;</li>
<li>expliquer pourquoi ces garanties s'arrêtent à la compilation, et ce que <code>any</code> leur fait.</li>
</ul>
<b>Durée :</b> environ 1 h, dont 17 minutes de vidéo. <b>Prérequis :</b> le chapitre 1 (types somme, exhaustivité, immuabilité) ; les chapitres 2 et 3 pour les comparaisons.''')}

{h(1, "TypeScript en une phrase")}
{vlink("49657", "Vidéo 4.1 · TypeScript en style fonctionnel", "7 min 31 · sous-titres en français", "Les parties 1 à 6 de cette fiche reprennent la vidéo à votre rythme, avec le code à copier.")}
<p>{chip("ts")} est <b>JavaScript avec des types</b>. Tout code JavaScript est déjà du TypeScript valide : on peut l'adopter fichier par fichier, sans réécrire l'existant. Le compilateur vérifie les types, puis les <b>efface</b> : ce qui s'exécute dans le navigateur est du JavaScript ordinaire.</p>
<p>Contrairement à Elm, rien n'impose le style fonctionnel : mutation, {c("null")}, branche oubliée, tout reste permis par défaut. Les garanties des chapitres 2 et 3 existent aussi en TypeScript, mais il faut les demander.</p>

{h(2, "Le mode strict")}
<p>Une ligne dans {c("tsconfig.json")} active une famille de vérifications :</p>
{code('''{
  "compilerOptions": {
    "strict": true
  }
}''', "ts")}
<p>Les deux plus importantes pour ce cours : {c("strictNullChecks")}, qui fait de {c("null")} et {c("undefined")} des types à part, et {c("noImplicitAny")}, qui interdit un paramètre sans type. Avec le mode strict, ce code est refusé :</p>
{code('''const trouvee = taches.find(tache => tache.id === 2);
console.log(trouvee.titre);
// error TS18048: 'trouvee' is possibly 'undefined'.''', "ts")}
<p>{c("find")} renvoie {c("Tache | undefined")} : l'absence de valeur est dans le type, comme {c("Maybe")} en Elm et {c("option")} en ReScript, et le compilateur oblige à la traiter ({c("if (trouvee !== undefined)")}).</p>
{note("Le mode strict est le point de départ de tout le chapitre. Sans lui, <code>undefined</code> passe partout, et l'exhaustivité vue plus bas ne fonctionne qu'à moitié.", "#FBEFCB")}

{h(3, "Les types somme : unions de littéraux et unions discriminées")}
<p>TypeScript n'a pas de variants. Un type somme s'écrit avec une <b>union de types littéraux</b> : un statut vaut l'une de ces trois chaînes, et aucune autre.</p>
{code('''type Statut = "active" | "faite" | "archivee";

const t: Tache = { id: 2, titre: "Réviser", statut: "fait" };
// error TS2820: Type '"fait"' is not assignable to type 'Statut'. Did you mean '"faite"'?''', "ts")}
<p>Quand chaque cas transporte des données différentes, on utilise une <b>union discriminée</b> : des objets qui partagent un champ, ici {c("type")}, dont la valeur dit de quel cas il s'agit.</p>
{code('''type Action =
  | { type: "ajouter"; titre: string }
  | { type: "basculer"; id: number }
  | { type: "supprimer"; id: number };''', "ts")}
<p>Dans un {c("switch (action.type)")}, TypeScript <b>affine</b> le type dans chaque branche : dans {c('case "basculer"')}, {c("action.id")} existe, {c("action.titre")} est refusé. Le champ {c("type")} joue le rôle du constructeur ({c("Basculer Int")} en Elm, {c("Basculer(int)")} en ReScript). C'est aussi la forme des actions d'un reducer React.</p>

{h(4, "Interdire la mutation")}
<p>Un objet TypeScript se modifie par défaut. Trois outils l'interdisent, à la compilation :</p>
{table(["Outil", "Exemple", "Ce qui est refusé"], [
 [c("readonly"), c("readonly statut: Statut"), c('tache.statut = "faite"') + " (TS2540)"],
 [c("ReadonlyArray<T>"), c("const taches: ReadonlyArray<Tache>"), c("push") + ", " + c("splice") + ", " + c("sort") + " (TS2339) ; " + c("map") + " et " + c("filter") + " restent"],
 [c("as const"), c('["toutes", "actives"] as const'), "toute modification ; la valeur garde ses types littéraux"]])}
<p>On écrit donc une nouvelle valeur au lieu de modifier l'ancienne : {c("{ ...tache, statut: \"faite\" }")} pour un objet, {c("[...taches, nouvelle]")} pour une liste. {c("as const")} permet même de déduire un type d'une valeur : {c("type Filtre = (typeof FILTRES)[number]")}.</p>

{h(5, "L'exhaustivité avec never")}
<p>TypeScript n'a pas de pattern matching, mais un {c("switch")} et le type {c("never")}, qui n'a aucune valeur, suffisent. Dans chaque {c("case")}, TypeScript retire la valeur traitée du type de {c("statut")} ; dans le {c("default")}, s'il ne reste rien, {c("statut")} est de type {c("never")}.</p>
{code('''function libelle(statut: Statut): string {
  switch (statut) {
    case "active":
      return "À faire";
    case "faite":
      return "Terminée";
    default: {
      const reste: never = statut;
      return reste;
    }
  }
}
// "archivee" ajouté à Statut :
// error TS2322: Type '"archivee"' is not assignable to type 'never'.''', "ts")}
<p>Seconde méthode : pas de {c("default")}, et un type de retour explicite. En mode strict, une fonction qui peut se terminer sans rien renvoyer est refusée (TS2366, « Function lacks ending return statement »). Sans le mode strict, cette seconde méthode ne signale plus rien ; la variable {c("never")}, elle, fonctionne toujours.</p>
{table(["Le cas oublié…", chip("elm"), chip("res"), chip("ts")], [
 ["est signalé", "par une erreur, toujours", "par l'avertissement 8 (bloquant avec " + c('"+8"') + ")", "par une erreur, en mode strict ou avec " + c("never")],
 ["sans réglage particulier", "erreur", "avertissement", "rien : un bug silencieux"]])}

{h(6, "Les limites : des garanties qui s'effacent")}
<ul>
<li><b>À l'exécution, les types n'existent plus.</b> {c("readonly")} disparaît du JavaScript produit ; si une donnée doit vraiment rester figée, {c("Object.freeze")} le garantit.</li>
<li><b>{c("any")} désactive le typage.</b> Une conversion {c("(tache as any).statut = \"faite\"")} compile. Une règle de lint (par exemple {c("no-explicit-any")}) l'interdit dans l'équipe.</li>
<li><b>Les données venues de l'extérieur ne sont pas vérifiées.</b> {c("JSON.parse")} renvoie {c("any")}, et {c("as Tache")} affirme un type sans le vérifier : une tâche sans titre provoque une erreur chez l'utilisateur. On préfère {c("unknown")}, qui oblige à vérifier la forme des données. Elm impose cette vérification avec ses décodeurs.</li>
</ul>
{note("En TypeScript, l'immuabilité et l'exhaustivité sont une <b>discipline d'équipe</b> que le compilateur aide à tenir. En Elm, ce sont des règles du langage.")}

{h(7, "La Todo List en TypeScript et React")}
{vlink("49656", "Vidéo 4.2 · La Todo List en TypeScript", "vidéo à venir · environ 9 min", "La partie 7 de cette fiche couvre le même contenu.")}
<p>La vidéo 4.2 reconstruit la Todo List des chapitres 2 et 3 avec React, en mode strict. On y retrouve l'architecture d'Elm :</p>
{table(["Elm", "TypeScript + React", "Dans le code"], [
 [c("Model"), "l'état, en lecture seule", c("type Etat = { readonly taches: ReadonlyArray<Tache>; … }")],
 [c("Msg"), "une union discriminée d'actions", c('{ type: "basculer"; id: number }')],
 [c("update"), "le reducer de " + c("useReducer"), c("function reducteur(etat: Etat, action: Action): Etat")],
 [c("view"), "le composant", c("export function App()")]])}
<p>Deux points à retenir de la vidéo :</p>
<ul>
<li><b>Vite efface les types sans les vérifier.</b> La page se recharge même quand le code contient une erreur de type : c'est {c("npx tsc")} qui la signale. On garde donc {c("tsc")} dans la chaîne de build ({c("tsc && vite build")}).</li>
<li><b>Sans le mode strict, le cas oublié devient silencieux.</b> Avec {c('"strict": false')} et une branche {c('"archivee"')} retirée de {c("libelle")}, tout compile : la fonction renvoie {c("undefined")} et React affiche une pastille vide.</li>
</ul>
<p>Le code de la vidéo est à télécharger : <a href="/mod/resource/view.php?id=49650">Code source · Todo List TypeScript</a>. Pour le lancer : {c("npm install")}, puis {c("npm run dev")} pour l'application et {c("npx tsc")} pour la vérification des types.</p>

{h(8, "À retenir")}
<ul>
<li>Le mode strict rend {c("undefined")} et {c("null")} visibles dans les types : on ne l'enlève pas.</li>
<li>Unions discriminées, {c("readonly")} et {c("never")} donnent des types somme, des données en lecture seule et l'exhaustivité, comme en Elm et en ReScript.</li>
<li>Ces garanties s'arrêtent à la compilation, et {c("any")} les désactive : les données venues de l'extérieur se vérifient.</li>
</ul>
{note("<b>Testez-vous.</b> Le quiz du chapitre compte 10 questions ; tentatives illimitées, sans note. Ces questions reviennent dans l'examen final. <b>Ensuite :</b> le chapitre 5 compare les trois langages sur six critères, et la partie 3 du cas pratique se fait en TypeScript.")}
<p style="color:#6B645B;font-size:0.9em"><b>Pour aller plus loin.</b> Le manuel officiel de TypeScript (typescriptlang.org/docs/handbook), en particulier « Narrowing » et « Object Types » · la référence de {c("tsconfig")}, option {c("strict")} (typescriptlang.org/tsconfig) · Dan Vanderkam, <i>Effective TypeScript</i>, 2<sup>e</sup> édition, O'Reilly, 2024.</p>
"""

# ------------------------------------------------------------------ questions
# (titre, énoncé HTML, [(réponse HTML, correcte, retour)])
Q = [
 ("4.01 Les types à l'exécution", "Que deviennent les types TypeScript quand le code s'exécute dans le navigateur ?", [
   ("Ils ont été effacés : le navigateur exécute du JavaScript sans types", True, "Le compilateur vérifie les types, puis les retire."),
   ("Le navigateur les vérifie à chaque appel de fonction", False, "Les navigateurs exécutent du JavaScript ; ils ne connaissent pas les types TypeScript."),
   ("Ils sont convertis en tests automatiques", False, "Aucun test n'est produit : les types disparaissent."),
   ("Ils sont gardés dans des commentaires lus par React", False, "React ne voit que le JavaScript produit.")]),
 ("4.02 Le mode strict", "En mode strict, " + c("const t = taches.find(x => x.id === 2);") + " puis " + c("t.titre") + ". Que répond le compilateur ?", [
   ("Une erreur : " + c("t") + " est peut-être " + c("undefined"), True, "TS18048 : " + c("find") + " renvoie " + c("Tache | undefined") + ", il faut traiter l'absence."),
   ("Rien : " + c("find") + " renvoie toujours une tâche", False, c("find") + " renvoie " + c("undefined") + " quand aucun élément ne correspond."),
   ("Une erreur : " + c("find") + " est interdit en mode strict", False, c("find") + " est permis ; c'est l'usage de son résultat qui est vérifié."),
   ("Un avertissement, sans bloquer la compilation", False, "C'est une erreur de compilation.")]),
 ("4.03 Union de littéraux", "Avec " + c('type Statut = "active" | "faite" | "archivee"') + ", que se passe-t-il pour " + c('const s: Statut = "fait";') + " ?", [
   ("Le compilateur refuse et propose " + c('"faite"'), True, "TS2820 : la valeur doit être l'une des trois chaînes du type."),
   ("Le code compile : " + c('"fait"') + " est une chaîne", False, "Le type n'est pas " + c("string") + " : seules trois chaînes précises sont permises."),
   ("Le compilateur corrige la faute tout seul", False, "Il propose la bonne valeur, mais n'écrit pas le code."),
   ("Le code compile, et l'erreur apparaît à l'exécution", False, "L'erreur est détectée à la compilation.")]),
 ("4.04 Union discriminée", "Dans " + c("switch (action.type)") + ", la branche " + c('case "basculer"') + " lit " + c("action.titre") + ", un champ qui n'existe que dans l'action " + c('"ajouter"') + ". Que se passe-t-il ?", [
   ("Erreur : dans cette branche, " + c("action") + " est de type " + c('{ type: "basculer"; id: number }'), True, "TypeScript affine le type dans chaque branche du " + c("switch") + "."),
   (c("action.titre") + " vaut " + c("undefined") + ", sans erreur", False, "Le compilateur connaît le type exact de l'action dans cette branche."),
   ("Le code compile : toutes les actions sont des objets", False, "L'union discriminée distingue chaque forme d'objet."),
   ("Erreur : il manque un " + c("default"), False, "Le " + c("default") + " n'est pas obligatoire ; l'erreur porte sur le champ.")]),
 ("4.05 readonly", "Une " + c("Tache") + " a ses champs en " + c("readonly") + ". Comment passer une tâche à l'état " + c('"faite"') + " ?", [
   ("Créer une nouvelle tâche : " + c('{ ...tache, statut: "faite" }'), True, "On copie la tâche en changeant un champ ; l'originale ne change pas."),
   (c('tache.statut = "faite"'), False, "TS2540 : on ne peut pas affecter un champ en lecture seule."),
   (c('Object.freeze(tache).statut = "faite"'), False, c("Object.freeze") + " empêche aussi la modification, à l'exécution cette fois."),
   ("C'est impossible : une tâche " + c("readonly") + " ne change jamais de statut", False, "La tâche ne change pas, mais on peut en créer une nouvelle.")]),
 ("4.06 ReadonlyArray", "Quelle opération est refusée sur une liste de type " + c("ReadonlyArray<Tache>") + " ?", [
   (c("taches.push(nouvelle)"), True, c("push") + " modifie la liste : il n'existe pas sur une " + c("ReadonlyArray") + " (TS2339)."),
   (c("taches.map(f)"), False, c("map") + " renvoie une nouvelle liste : il est permis."),
   (c("taches.filter(f)"), False, c("filter") + " renvoie une nouvelle liste : il est permis."),
   (c("[...taches, nouvelle]"), False, "La décomposition crée une nouvelle liste : c'est la bonne façon d'ajouter.")]),
 ("4.07 never", "Dans le " + c("default") + " d'un " + c("switch") + " sur un statut, on écrit " + c("const reste: never = statut;") + ". À quoi sert cette ligne ?", [
   ("À refuser la compilation si un statut n'a pas sa branche", True, "S'il reste un cas non traité, " + c("statut") + " n'est pas de type " + c("never") + " et l'affectation est refusée."),
   ("À lever une exception quand un statut est inconnu", False, "Cette ligne agit à la compilation ; elle ne lève rien."),
   ("À traiter tous les statuts restants de la même façon", False, "C'est l'inverse : elle oblige à traiter chaque statut."),
   ("À rien : " + c("never") + " est ignoré par le compilateur", False, c("never") + " est le type qui n'a aucune valeur ; le compilateur s'en sert pour vérifier l'exhaustivité.")]),
 ("4.08 Sans le mode strict", "Une fonction " + c("libelle(statut: Statut): string") + " fait un " + c("switch") + " sans " + c("default") + " et oublie " + c('"archivee"') + ". Le projet passe à " + c('"strict": false') + ". Que se passe-t-il ?", [
   ("Le code compile ; pour une tâche archivée, " + c("libelle") + " renvoie " + c("undefined"), True, "Sans " + c("strictNullChecks") + ", l'erreur TS2366 disparaît : le bug devient silencieux."),
   ("Erreur TS2366, comme en mode strict", False, "TS2366 dépend du mode strict."),
   ("Une exception à l'exécution, à la première tâche archivée", False, "Aucune exception : la fonction renvoie " + c("undefined") + "."),
   ("Le compilateur ajoute la branche manquante", False, "Aucun compilateur n'écrit de branche à votre place.")]),
 ("4.09 any et as", "Que vérifie le compilateur dans " + c("const t = JSON.parse(texte) as Tache;") + " ?", [
   ("Rien : " + c("JSON.parse") + " renvoie " + c("any") + ", et " + c("as") + " affirme le type sans le vérifier", True, "Si les données n'ont pas la forme d'une tâche, l'erreur arrive à l'exécution. On préfère " + c("unknown") + " et une vérification."),
   ("Que le texte contient bien une tâche", False, "Le compilateur ne voit pas le contenu du texte, qui n'existe qu'à l'exécution."),
   ("Que chaque champ a le bon type, en mode strict seulement", False, "Même en mode strict, " + c("as") + " ne vérifie rien."),
   ("Que " + c("texte") + " est un JSON valide", False, "C'est " + c("JSON.parse") + " qui échoue à l'exécution si le JSON est invalide.")]),
 ("4.10 Vite et tsc", "Dans un projet Vite + React + TypeScript, le code contient une erreur de type. Que se passe-t-il au rechargement de la page avec " + c("npm run dev") + " ?", [
   ("La page se recharge quand même ; c'est " + c("tsc") + " qui signale l'erreur", True, "Vite efface les types sans les vérifier : on garde " + c("tsc") + " dans la chaîne de build."),
   ("Vite affiche l'erreur de type et bloque la page", False, "Vite ne fait pas la vérification des types."),
   ("Le navigateur affiche l'erreur de type dans la console", False, "Le navigateur ne voit que du JavaScript, sans types."),
   ("React refuse d'afficher le composant concerné", False, "React ne connaît pas les types TypeScript.")]),
]

# ------------------------------------------------------------------ glossaire
# (concept, alias, définition, sensible à la casse, lien automatique)
G = [
 ("Mode strict", [], f"Option {c('\"strict\": true')} du fichier {c('tsconfig.json')} de TypeScript. Elle active plusieurs vérifications, dont {c('strictNullChecks')} ({c('null')} et {c('undefined')} deviennent des types à part) et {c('noImplicitAny')} (plus de paramètre sans type). Sans elle, un cas oublié dans un {c('switch')} peut passer en silence.", 0, 1),
 ("Union discriminée", ["unions discriminées"], f"Type somme en TypeScript : une union d'objets qui partagent un champ, souvent {c('type')}, dont la valeur littérale dit de quel cas il s'agit. Exemple : {c('{ type: \"ajouter\"; titre: string } | { type: \"basculer\"; id: number }')}. L'équivalent du type {c('Msg')} d'Elm ou d'un variant ReScript.", 0, 1),
 ("Type littéral", ["types littéraux", "union de littéraux"], f"Type TypeScript qui n'admet qu'une seule valeur, par exemple {c('\"faite\"')}. Une union de types littéraux ({c('\"active\" | \"faite\" | \"archivee\"')}) écrit un type somme avec des chaînes.", 0, 1),
 ("Affinage de type", ["narrowing", "affinage"], f"Mécanisme par lequel TypeScript restreint le type d'une variable dans une branche : après {c('case \"basculer\"')} dans un {c('switch')}, ou après {c('if (x !== undefined)')}, le compilateur sait quel cas il reste. C'est lui qui rend possibles l'exhaustivité avec {c('never')} et les unions discriminées.", 0, 1),
 ("Effacement des types", ["type erasure"], "Étape de la compilation TypeScript qui retire toutes les annotations de type : le JavaScript produit n'en contient plus. Les vérifications de type n'existent donc qu'à la compilation ; à l'exécution, rien ne les rappelle.", 0, 1),
 ("readonly", ["ReadonlyArray"], f"Mot-clé TypeScript qui interdit d'affecter un champ ({c('readonly statut: Statut')}). {c('ReadonlyArray<T>')} est une liste sans les méthodes qui la modifient ({c('push')}, {c('splice')}, {c('sort')}). Vérifié à la compilation seulement.", 1, 0),
 ("never", [], f"Type TypeScript qui n'a aucune valeur. Dans le {c('default')} d'un {c('switch')}, {c('const reste: never = statut')} ne compile que si tous les cas ont été traités : c'est la vérification d'exhaustivité de TypeScript.", 1, 0),
 ("as const", [], f"Annotation TypeScript qui fige une valeur littérale : les tableaux deviennent en lecture seule et les chaînes gardent leur type littéral. Exemple : {c('[\"toutes\", \"actives\"] as const')}, dont on peut déduire un type avec {c('(typeof FILTRES)[number]')}.", 1, 0),
 ("any", [], f"Type TypeScript qui désactive la vérification : on peut tout faire avec une valeur {c('any')}, et l'erreur n'apparaît qu'à l'exécution. {c('JSON.parse')} renvoie {c('any')}. On lui préfère {c('unknown')}, qui oblige à vérifier la valeur avant de s'en servir.", 1, 0),
 ("Assertion de type", [], f"Syntaxe TypeScript {c('valeur as Type')} qui affirme le type d'une valeur sans le vérifier. Utile quand on en sait plus que le compilateur, dangereuse sur des données venues de l'extérieur : {c('JSON.parse(texte) as Tache')} compile même si le texte ne contient pas de tâche.", 0, 1),
]

# ------------------------------------------------------------------ sorties
def gift_esc(s):   # caractères spéciaux du format GIFT
    return re.sub(r'([~=#{}:\\])', r'\\\1', s)
cat = "$CATEGORY: $course$/top/Chapitre 4 - TypeScript"
gift = ["// Chapitre 4 · TypeScript · 10 questions pour la banque (import : Banque de questions → Importer → GIFT)", "// Choix unique, une seule bonne réponse, retour sur chaque réponse.", cat, ""]
for title, stem, answers in Q:
    assert sum(ok for _, ok, _ in answers) == 1
    lines = [f"::{gift_esc(title)}::[html]{gift_esc(stem)} {{"]
    for a, ok, fb in answers:
        lines.append(f"\t{'=' if ok else '~'}{gift_esc(a)}#{gift_esc(fb)}")
    lines.append("}")
    gift += lines + [""]
open(os.path.join(OUT, "questions-chapitre4-gift.txt"), "w", encoding="utf-8").write("\n".join(gift))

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
open(os.path.join(OUT, "glossaire-chapitre4.xml"), "w", encoding="utf-8").write(xml)

frag = "<!-- Chapitre 4 · TypeScript en style fonctionnel : à coller dans l'éditeur Moodle, vue « code source » (bouton </>). -->\n" + PAGE.strip() + "\n"
open(os.path.join(OUT, "page-chapitre4.html"), "w", encoding="utf-8").write(frag)

# ------------------------------------------------------------------ page de relecture
text_len = len(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", PAGE)).strip())
qhtml = "".join(f"""<div class="q"><p class="qt"><span class="qn">{t.split()[0]}</span>{stem}</p><ul>{''.join(f'<li class="{"ok" if ok else ""}">{"✓" if ok else "✗"} {a}<br><small>{fb}</small></li>' for a, ok, fb in ans)}</ul></div>""" for t, stem, ans in Q)
ghtml = "".join(f"""<div class="g"><b>{concept}</b>{f' <small>· aussi : {", ".join(aliases)}</small>' if aliases else ''}{'' if link else ' <small>· pas de lien automatique</small>'}<p>{d}</p></div>""" for concept, aliases, d, cs, link in G)
review = f"""<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Relecture · Chapitre 4 sur Moodle</title>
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
<header><div class="wrap"><p class="kick">Relecture · Chapitre 4 · Wilson San</p><h1>La page, le quiz et le glossaire du chapitre 4</h1>
<p style="margin:0">Le contenu Moodle du chapitre 4, à relire avant l'import : la page de cours telle qu'elle s'affichera, les 10 questions avec la bonne réponse en vert, et les 10 articles du glossaire.</p></div></header>
<main class="wrap">
<h2>Les fichiers et comment les importer</h2>
<div class="card"><ol>
<li><b>Page de cours</b> · <code>page-chapitre4.html</code> ({text_len:,} signes de texte).<br>Dans la section « Chapitre 4 · TypeScript », ajouter une activité Page nommée « Chapitre 4 · TypeScript en style fonctionnel », passer l'éditeur en code source (bouton <code>&lt;/&gt;</code>) et coller le contenu du fichier. Remplacer ensuite chaque encadré « ▶ Vidéo » par la vidéo déposée (bouton Multimédia). Déposer à côté une ressource Fichier <code>todo-typescript.zip</code> (le dossier <code>code/4.2-todo-ts</code> zippé, sans <code>node_modules</code> ni <code>dist</code>).</li>
<li><b>Questions</b> · <code>questions-chapitre4-gift.txt</code>.<br>Banque de questions → Importer → format GIFT → déposer le fichier. Les 10 questions arrivent dans la catégorie « Chapitre 4 - TypeScript ». Le quiz du chapitre : 5 questions aléatoires de cette catégorie, tentatives illimitées.</li>
<li><b>Glossaire</b> · <code>glossaire-chapitre4.xml</code>.<br>Activité Glossaire (section Présentation) → Importer des articles → déposer le fichier, destination « Glossaire actuel ». Les termes deviennent des liens dans toutes les pages si le filtre « Liens automatiques du glossaire » est activé pour le cours.</li>
</ol></div>
<h2>La page de cours</h2>
<div class="page">{PAGE}</div>
<h2>Les 10 questions</h2>
<p style="color:#6B645B;margin:0 0 6px">Choix unique, une seule bonne réponse sans ambiguïté, un retour d'une phrase sur chaque réponse. Répartition : effacement des types et outils 2, mode strict 2, types somme 2, immuabilité 2, exhaustivité 1, <code>any</code> et <code>as</code> 1.</p>
{qhtml}
<h2>Les 10 articles du glossaire</h2><p style="color:#6B645B;margin:0 0 6px">Les mots-clés (<code>readonly</code>, <code>never</code>, <code>as const</code>, <code>any</code>) sont dans le glossaire sans lien automatique : sinon Moodle les soulignerait jusque dans les blocs de code. Ils sont sensibles à la casse.</p>
{ghtml}
</main><footer><div class="wrap">Projet FYC · 5IW2 · Généré par <code>scripts/moodle/chapitre4.py</code> : une correction se fait dans ce fichier, puis on régénère les quatre sorties.</div></footer></body></html>"""
open(os.path.join(OUT, "relecture-moodle-chapitre4.html"), "w", encoding="utf-8").write(review)
print(f"page : {text_len} signes · {len(Q)} questions · {len(G)} articles → {OUT}")
