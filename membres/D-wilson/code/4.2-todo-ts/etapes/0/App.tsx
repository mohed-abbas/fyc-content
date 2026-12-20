import { useReducer, useState } from "react";
import { libelle, type Tache } from "./taches";

type Etat = {
  readonly taches: ReadonlyArray<Tache>;
  readonly prochainId: number;
};

// Les actions : une union discriminée par le champ type, comme le type Msg en Elm.
type Action = { type: "ajouter"; titre: string };

function reducteur(etat: Etat, action: Action): Etat {
  switch (action.type) {
    case "ajouter": {
      const titre = action.titre.trim();
      if (titre === "") {
        return etat;
      }
      return {
        taches: [...etat.taches, { id: etat.prochainId, titre, statut: "active" }],
        prochainId: etat.prochainId + 1,
      };
    }
  }
}

const initial: Etat = {
  taches: [
    { id: 1, titre: "Faire les courses", statut: "active" },
    { id: 2, titre: "Réviser TypeScript", statut: "faite" },
  ],
  prochainId: 3,
};

export function App() {
  const [etat, envoyer] = useReducer(reducteur, initial);
  const [saisie, setSaisie] = useState("");

  return (
    <div className="app">
      <h1>Mes tâches</h1>
      <form
        onSubmit={evenement => {
          evenement.preventDefault();
          envoyer({ type: "ajouter", titre: saisie });
          setSaisie("");
        }}
      >
        <input
          placeholder="Nouvelle tâche"
          value={saisie}
          onChange={evenement => setSaisie(evenement.target.value)}
        />
        <button>Ajouter</button>
      </form>
      <ul>
        {etat.taches.map(tache => (
          <li key={tache.id} className={tache.statut === "faite" ? "faite" : ""}>
            <span className="titre">{tache.titre}</span>
            <span className="statut">{libelle(tache.statut)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
