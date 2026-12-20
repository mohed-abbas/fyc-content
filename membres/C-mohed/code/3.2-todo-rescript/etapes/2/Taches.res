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

type filtre = Toutes | Actives | Faites

let visible = (filtre, tache) =>
  switch filtre {
  | Toutes => true
  | Actives => tache.statut == Active
  | Faites => tache.statut == Faite
  }
