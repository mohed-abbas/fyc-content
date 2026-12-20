// Partie 2 · Le composant React, à compléter.

@react.component
let make = () =>
  <div className="app">
    <h1> {React.string("Mes tâches")} </h1>
    <p> {React.string(Taches.libelle(Active))} </p>
  </div>
