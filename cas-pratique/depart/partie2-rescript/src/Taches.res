// Partie 2 · Le modèle de la Todo List, à compléter.

type statut = Active | Faite | Archivee

type tache = {
  id: int,
  titre: string,
  statut: statut,
}

let libelle = statut =>
  switch statut {
  | Active => "À faire"
  | Faite => "Terminée"
  }

// À écrire : basculer, archiver, restaurer, visible, peutAjouter, restantes
// (mêmes règles qu'en partie 1).
