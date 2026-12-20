open Taches

// Un composant React déjà écrit en JavaScript, utilisé sans le réécrire.
module Pastille = {
  @module("./Pastille.jsx") @react.component
  external make: (~texte: string, ~couleur: string) => React.element = "default"
}

let couleur = statut =>
  switch statut {
  | Active => "#DCE3FB"
  | Faite => "#D8EEDF"
  | Archivee => "#E9E2D6"
  }

type etat = {
  taches: array<tache>,
  prochainId: int,
}

// Les actions, comme le type Msg en Elm.
type action =
  | Ajouter(string)
  | Basculer(int)
  | Supprimer(int)

// Le reducer joue le rôle de update en Elm.
let reducteur = (etat, action) =>
  switch action {
  | Ajouter(titre) => {
      taches: [...etat.taches, {id: etat.prochainId, titre, statut: Active}],
      prochainId: etat.prochainId + 1,
    }
  | Basculer(id) => {
      ...etat,
      taches: etat.taches->Array.map(tache =>
        tache.id == id ? {...tache, statut: basculer(tache.statut)} : tache
      ),
    }
  | Supprimer(id) => {...etat, taches: etat.taches->Array.filter(tache => tache.id != id)}
  }

let initial = {
  taches: [
    {id: 1, titre: "Faire les courses", statut: Active},
    {id: 2, titre: "Réviser ReScript", statut: Faite},
    {id: 3, titre: "Ranger le bureau", statut: Archivee},
  ],
  prochainId: 4,
}

let filtres = [(Toutes, "Toutes"), (Actives, "Actives"), (Faites, "Faites")]

@react.component
let make = () => {
  let (etat, envoyer) = React.useReducer(reducteur, initial)
  let (saisie, setSaisie) = React.useState(() => "")
  let (filtre, setFiltre) = React.useState(() => Toutes)

  let surEnvoi = evenement => {
    ReactEvent.Form.preventDefault(evenement)
    if String.trim(saisie) != "" {
      envoyer(Ajouter(String.trim(saisie)))
      setSaisie(_ => "")
    }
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
      ->Array.map(tache =>
        <li key={Int.toString(tache.id)} className={tache.statut == Faite ? "faite" : ""}>
          <span className="titre" onClick={_ => envoyer(Basculer(tache.id))}>
            {React.string(tache.titre)}
          </span>
          <Pastille texte={libelle(tache.statut)} couleur={couleur(tache.statut)} />
          <button className="supprimer" onClick={_ => envoyer(Supprimer(tache.id))}>
            {React.string("×")}
          </button>
        </li>
      )
      ->React.array}
    </ul>
  </div>
}
