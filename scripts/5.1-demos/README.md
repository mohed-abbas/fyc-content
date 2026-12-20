# Vidéo 5.1 · Les deux inserts en direct

Deux courts passages filmés à l'écran, montés entre les diapositives. Le texte à dire est dans `../5.1-comparaison-six-criteres.md` (marqueurs `[écran A]` et `[écran B]`).

| Insert | Où | Durée | Ce qu'on montre |
|---|---|---|---|
| A | Diapositive 3 | ~20 s | Le code TypeScript compile en mode strict, puis plante à l'exécution |
| B | Diapositive 7 | ~45 s | Le cas « Archivée » oublié : Elm refuse, ReScript avertit, TypeScript se tait puis réagit en mode strict |

Si la Todo List des vidéos 2.2, 3.2 et 4.2 est prête avant l'enregistrement, faire l'insert B directement dans son code : le rappel « souvenez-vous » n'en sera que plus parlant. Les mini-projets ci-dessous servent de solution de secours, prête et sans dépendance au reste.

## Réglages d'enregistrement

- Résolution 1920 × 1080, comme les diapositives.
- Éditeur zoomé (taille de police 20 à 22), barre latérale et minimap masquées, terminal intégré en bas sur un tiers de l'écran.
- Enregistrer chaque insert à part (et, pour B, chaque langage à part). Une reprise ne relance pas toute la vidéo, et les temps morts se coupent au montage.
- Compiler chaque projet une fois avant d'enregistrer : le premier `elm make` télécharge les paquets et prend plusieurs secondes.
- Remettre les fichiers dans leur état initial avant chaque prise (ligne `Archivee` en commentaire, `"strict": false`).

## Installation (une seule fois)

```bash
cd B-archivee/elm && npm install
```

```bash
cd B-archivee/rescript && npm install
```

```bash
cd B-archivee/typescript && npm install
```

L'insert A ne demande rien : il se fait dans le Playground TypeScript, dans le navigateur.

## Insert A · « Ça compile, et ça plante » (~20 s)

1. Avant la prise : ouvrir https://www.typescriptlang.org/play, coller le contenu de `A-crash/crash.ts`, vérifier que **TS Config → strict** est coché (c'est le réglage par défaut).
2. À l'écran : le code, sans aucun soulignement rouge. Survoler `premiere` pour montrer l'infobulle `const premiere: Tache`.
3. Cliquer sur **Run**. L'onglet **Logs** affiche deux lignes : `[ERR]: "Executed JavaScript Failed:"` puis `[ERR]: Cannot read properties of undefined (reading 'titre')`.
4. Rester 2 secondes sur l'erreur, puis revenir à la diapositive 3.

## Insert B · Le statut « Archivée » oublié (~45 s)

Trois prises courtes, montées l'une après l'autre.

**Elm (~15 s)** · dossier `B-archivee/elm`
1. Ouvrir `src/Statut.elm`. Décommenter `-- | Archivee` dans le type, enregistrer.
2. Terminal : `npx elm make src/Statut.elm --output=/dev/null`
3. Elm refuse : `-- MISSING PATTERNS`, le `case` incomplet, puis `Missing possibilities include: Archivee` et l'indice sur `Debug.todo`.

**ReScript (~12 s)** · dossier `B-archivee/rescript`
1. Ouvrir `src/Statut.res`. Décommenter `// | Archivee`, enregistrer.
2. Terminal : `npx rescript`
3. La compilation réussit (code de sortie 0) avec `Warning number 8`, le `switch` surligné (`Statut.res:7:3-10:3`) et `You forgot to handle a possible case here, for example: | Archivee`.
4. Facultatif, si le temps le permet : ouvrir `src/Statut.res.mjs`. Le JavaScript généré lève une exception `Match_failure` pour `Archivee`.

**TypeScript (~18 s)** · dossier `B-archivee/typescript`
1. Ouvrir `statut.ts`. Remplacer `"faite"; // | "archivee"` par `"faite" | "archivee";`, enregistrer.
2. Terminal : `npx tsc`. Aucun message.
3. Ouvrir `tsconfig.json`, passer `"strict": false` à `"strict": true`, enregistrer.
4. Terminal : `npx tsc`. L'erreur `TS2366: Function lacks ending return statement and return type does not include 'undefined'` apparaît (l'éditeur souligne aussi le type de retour `string`).

## Après l'enregistrement

Recopier le texte exact des trois messages dans la diapositive 7 (état « retour »), à la place des extraits provisoires.

## Testé

Toutes les étapes ci-dessus ont été lancées le 17 décembre 2026 sur une copie propre des dossiers, avec Elm 0.19.3, ReScript 12.3.1 et TypeScript 7.1.2 (et 5.9.3, même résultat) ; l'insert A dans le Playground (TypeScript 6.0.3, mode strict). Chaque étape donne le résultat annoncé, et chaque projet compile sans erreur dans son état initial.

Si la Todo List du cours utilise d'autres versions, aligner `package.json` (et `elm-version` dans `elm.json`) sur celles des vidéos 2.2, 3.2 et 4.2.
