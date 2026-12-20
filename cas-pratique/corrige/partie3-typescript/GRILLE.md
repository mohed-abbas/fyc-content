# Partie 3 · Grille et recommandation (corrigé)

Les notes sont celles du cours (chapitre 5). Une copie peut s'en écarter d'un point si la phrase qui l'accompagne s'appuie sur ce que l'étudiant a vécu dans les trois parties : c'est la justification qui est notée.

## La grille des six critères

| Critère | Elm | ReScript | TypeScript | Ce qu'on a constaté |
|---|---|---|---|---|
| Typage | 5 | 5 | 4 | Les trois ont refusé le cas oublié, mais TypeScript seulement en mode strict, ou avec `never` ; et un `as` suffit à le faire taire. |
| Immuabilité | 5 | 4 | 2 | En Elm, rien ne se modifie. En ReScript, `Array.push` compile dans le reducer. En TypeScript, `readonly` est vérifié à la compilation seulement, et à un seul niveau. |
| Gestion des erreurs | 5 | 4 | 3 | Pas de `null` en Elm ; `option` en ReScript, mais un binding mal typé passe ; en TypeScript, `undefined` est signalé en mode strict, mais `JSON.parse` renvoie `any`. |
| Apprentissage | 2 | 3 | 4 | La partie 3 s'écrit avec ce qu'on sait déjà de JavaScript ; Elm demande d'apprendre une syntaxe et une architecture nouvelles. |
| Écosystème | 2 | 4 | 5 | React et ses types s'installent en une commande en TypeScript ; en ReScript, il faut parfois écrire les bindings ; Elm n'utilise que ses propres paquets. |
| Interopérabilité JS / React | 2 | 5 | 5 | ReScript a appelé `pluraliser` en une ligne, TypeScript l'importerait directement ; Elm passerait par des ports. |

## Le scénario (exemple de réponse en dix lignes)

Je leur recommande TypeScript en mode strict pour les nouveaux écrans.
L'équipe connaît déjà JavaScript et React : elle continue de livrer pendant qu'elle apprend.
TypeScript cohabite avec le JavaScript existant, fichier par fichier : rien n'est à réécrire.
Le mode strict signale les `undefined` oubliés, une des causes de bug les plus courantes en production.
Les unions discriminées et `never` font refuser un cas oublié, comme en Elm.
`readonly` évite les mutations accidentelles du state, que React ne verrait pas.
Limite : `any` et `as` contournent ces vérifications ; l'équipe les interdit par une règle de lint et valide les données reçues de l'API.
ReScript donnerait plus de garanties, mais avec une syntaxe et des outils nouveaux pour trois personnes.
Elm imposerait de sortir de React et de réécrire les écrans, ce que l'équipe refuse.
TypeScript apporte donc l'essentiel des garanties vues dans le cours, au coût le plus faible pour cette équipe.

## Barème (2 points)

- Grille complète (dix-huit notes) : 0,5 point.
- Une phrase par critère, tirée de l'expérience des trois parties : 0,5 point.
- Recommandation cohérente avec les contraintes du scénario (équipe JavaScript, React existant, pas de réécriture) : 0,5 point.
- Au moins une limite du langage recommandé, et une parade : 0,5 point.
