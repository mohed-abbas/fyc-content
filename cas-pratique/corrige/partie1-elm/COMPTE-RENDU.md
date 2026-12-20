# Partie 1 · Compte rendu (corrigé de la question 5)

## Le message obtenu

En ajoutant `| Restaurer Int` au type `Msg` sans écrire la branche correspondante dans `update`, `elm make` refuse de compiler :

```
-- MISSING PATTERNS ----------------------------------------------- src/Main.elm

This `case` does not have branches for all possibilities:

73|>    case msg of
...

Missing possibilities include:

    Restaurer _

I would have to crash if I saw one of those. Add branches for them!
```

## Ce qu'il dit (3 lignes attendues)

Le `case msg of` de `update` ne traite pas le nouveau message `Restaurer` : le compilateur liste le cas manquant et refuse de produire le JavaScript. Le `_` signifie « quel que soit l'identifiant ». C'est une garantie parce qu'un message ajouté au type ne peut pas être oublié dans `update` : l'erreur arrive à la compilation, chez le développeur, et jamais dans le navigateur de l'utilisateur.

## Barème

- Message copié en entier, avec le cas manquant : 0,5 point.
- Explication juste (cas manquant + moment où l'erreur est détectée) : 0,5 point.
