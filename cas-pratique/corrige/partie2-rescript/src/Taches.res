// Le modèle et les fonctions pures : aucune ligne de React ici.

type statut = Active | Faite | Archivee

type tache = {
  id: int,
  titre: string,
  statut: statut,
}

type filtre = Toutes | Actives | Faites | Archivees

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

let archiver = statut =>
  switch statut {
  | Active => Active
  | Faite => Archivee
  | Archivee => Archivee
  }

let restaurer = statut =>
  switch statut {
  | Active => Active
  | Faite => Faite
  | Archivee => Active
  }

let modifierStatut = (taches, id, changer) =>
  taches->Array.map(tache => tache.id == id ? {...tache, statut: changer(tache.statut)} : tache)

let visible = (filtre, tache) =>
  switch filtre {
  | Toutes => tache.statut != Archivee
  | Actives => tache.statut == Active
  | Faites => tache.statut == Faite
  | Archivees => tache.statut == Archivee
  }

let peutAjouter = (titre, taches) => {
  let propre = titre->String.trim->String.toLowerCase
  propre != "" && !(taches->Array.some(tache => String.toLowerCase(tache.titre) == propre))
}

let restantes = taches => taches->Array.filter(tache => tache.statut == Active)->Array.length
