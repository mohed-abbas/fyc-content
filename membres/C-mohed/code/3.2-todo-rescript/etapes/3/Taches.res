// Le modèle et les fonctions pures : aucune ligne de React ici.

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
  | Archivee => "Archivée"
  }

let basculer = statut =>
  switch statut {
  | Active => Faite
  | Faite => Active
  | Archivee => Archivee
  }

type filtre = Toutes | Actives | Faites

let visible = (filtre, tache) =>
  switch filtre {
  | Toutes => true
  | Actives => tache.statut == Active
  | Faites => tache.statut == Faite
  }
