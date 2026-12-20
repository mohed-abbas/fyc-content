// Le modèle et les fonctions pures : aucune ligne de React ici.

type statut = Active | Faite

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

let basculer = statut =>
  switch statut {
  | Active => Faite
  | Faite => Active
  }
