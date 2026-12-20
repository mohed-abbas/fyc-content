type statut =
  | Active
  | Faite
  // | Archivee

let libelle = statut =>
  switch statut {
  | Active => "Active"
  | Faite => "Faite"
  }
