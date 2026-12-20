# Partie 3 · Compte rendu (corrigé de la question 2)

## Le message obtenu

En retirant `case "archivee"` du switch de `libelle`, `npx tsc` refuse de compiler :

```
src/taches.ts:22:13 - error TS2322: Type '"archivee"' is not assignable to type 'never'.

22       const reste: never = statut;
               ~~~~~


Found 1 error in src/taches.ts:22
```

## Ce qu'il dit (deux ou trois lignes attendues)

Dans le `default`, TypeScript a déjà retiré du type de `statut` tous les cas traités par les `case`. S'il reste `"archivee"`, ce type n'est pas `never`, et l'affectation `const reste: never = statut` est refusée : le compilateur nomme le cas oublié. Sans cette ligne, un `default` renverrait n'importe quoi en silence, et l'oubli n'apparaîtrait qu'à l'écran.

## Barème (2 points)

- La variable `never` dans `libelle` : 0,5 point.
- La variable `never` dans `archiver` : 0,5 point.
- Message copié en entier, avec le cas manquant : 0,5 point.
- Explication juste (affinage du type, erreur détectée à la compilation) : 0,5 point.
