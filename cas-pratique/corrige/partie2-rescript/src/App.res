open Taches

// Binding : la fonction de outils.js, avec son type ReScript.
@module("./outils.js")
external pluraliser: (int, string, string) => string = "pluraliser"

type etat = {
  taches: array<tache>,
  prochainId: int,
}

// Les messages, comme le type Msg en Elm.
type action =
  | Ajouter(string)
  | Basculer(int)
  | Supprimer(int)
  | Archiver(int)
  | Restaurer(int)

// Le reducer joue le rôle de update en Elm.
let reducteur = (etat, action) =>
  switch action {
  | Ajouter(titre) =>
    peutAjouter(titre, etat.taches)
      ? {
          taches: [
            ...etat.taches,
            {id: etat.prochainId, titre: String.trim(titre), statut: Active},
          ],
          prochainId: etat.prochainId + 1,
        }
      : etat
  | Basculer(id) => {...etat, taches: modifierStatut(etat.taches, id, basculer)}
  | Supprimer(id) => {...etat, taches: etat.taches->Array.filter(tache => tache.id != id)}
  | Archiver(id) => {...etat, taches: modifierStatut(etat.taches, id, archiver)}
  | Restaurer(id) => {...etat, taches: modifierStatut(etat.taches, id, restaurer)}
  }

let initial = {
  taches: [
    {id: 1, titre: "Faire les courses", statut: Active},
    {id: 2, titre: "Réviser Elm", statut: Faite},
  ],
  prochainId: 3,
}

module Ligne = {
  @react.component
  let make = (~tache: tache, ~envoyer: action => unit) =>
    <li className={tache.statut == Faite ? "faite" : ""}>
      <span className="titre" onClick={_ => envoyer(Basculer(tache.id))}>
        {React.string(tache.titre)}
      </span>
      <span className="statut"> {React.string(libelle(tache.statut))} </span>
      {switch tache.statut {
      | Active => React.null
      | Faite =>
        <button onClick={_ => envoyer(Archiver(tache.id))}> {React.string("Archiver")} </button>
      | Archivee =>
        <button onClick={_ => envoyer(Restaurer(tache.id))}> {React.string("Restaurer")} </button>
      }}
      <button className="supprimer" onClick={_ => envoyer(Supprimer(tache.id))}>
        {React.string("×")}
      </button>
    </li>
}

let filtres = [
  (Toutes, "Toutes"),
  (Actives, "Actives"),
  (Faites, "Faites"),
  (Archivees, "Archivées"),
]

@react.component
let make = () => {
  let (etat, envoyer) = React.useReducer(reducteur, initial)
  let (saisie, setSaisie) = React.useState(() => "")
  let (filtre, setFiltre) = React.useState(() => Toutes)

  let surEnvoi = evenement => {
    ReactEvent.Form.preventDefault(evenement)
    if peutAjouter(saisie, etat.taches) {
      setSaisie(_ => "")
    }
    envoyer(Ajouter(saisie))
  }

  <div className="app">
    <h1> {React.string("Mes tâches")} </h1>
    <form onSubmit=surEnvoi>
      <input
        placeholder="Nouvelle tâche"
        value=saisie
        onChange={evenement => {
          let texte = ReactEvent.Form.target(evenement)["value"]
          setSaisie(_ => texte)
        }}
      />
      <button> {React.string("Ajouter")} </button>
    </form>
    <div className="filtres">
      {filtres
      ->Array.map(((f, etiquette)) =>
        <button
          key=etiquette className={f == filtre ? "choisi" : ""} onClick={_ => setFiltre(_ => f)}
        >
          {React.string(etiquette)}
        </button>
      )
      ->React.array}
    </div>
    <ul>
      {etat.taches
      ->Array.filter(tache => visible(filtre, tache))
      ->Array.map(tache => <Ligne key={Int.toString(tache.id)} tache envoyer />)
      ->React.array}
    </ul>
    <p className="resume">
      {React.string(pluraliser(restantes(etat.taches), "tâche restante", "tâches restantes"))}
    </p>
  </div>
}
