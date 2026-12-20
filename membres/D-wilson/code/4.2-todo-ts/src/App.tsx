import { useReducer, useState } from "react";
import { basculer, libelle, visible, type Filtre, type Tache } from "./taches";

type Etat = {
  readonly taches: ReadonlyArray<Tache>;
  readonly prochainId: number;
};

// Les actions : une union discriminée par le champ type, comme le type Msg en Elm.
type Action =
  | { type: "ajouter"; titre: string }
  | { type: "basculer"; id: number }
  | { type: "supprimer"; id: number };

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
    case "basculer":
      return {
        ...etat,
        taches: etat.taches.map(tache =>
          tache.id === action.id ? { ...tache, statut: basculer(tache.statut) } : tache,
        ),
      };
    case "supprimer":
      return { ...etat, taches: etat.taches.filter(tache => tache.id !== action.id) };
  }
}

const initial: Etat = {
  taches: [
    { id: 1, titre: "Faire les courses", statut: "active" },
    { id: 2, titre: "Réviser TypeScript", statut: "faite" },
    { id: 3, titre: "Ranger le bureau", statut: "archivee" },
  ],
  prochainId: 4,
};

const FILTRES = [
  ["toutes", "Toutes"],
  ["actives", "Actives"],
  ["faites", "Faites"],
] as const;

export function App() {
  const [etat, envoyer] = useReducer(reducteur, initial);
  const [saisie, setSaisie] = useState("");
  const [filtre, setFiltre] = useState<Filtre>("toutes");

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
      <div className="filtres">
        {FILTRES.map(([valeur, etiquette]) => (
          <button
            key={valeur}
            className={valeur === filtre ? "choisi" : ""}
            onClick={() => setFiltre(valeur)}
          >
            {etiquette}
          </button>
        ))}
      </div>
      <ul>
        {etat.taches
          .filter(tache => visible(filtre, tache))
          .map(tache => (
            <li key={tache.id} className={tache.statut === "faite" ? "faite" : ""}>
              <span className="titre" onClick={() => envoyer({ type: "basculer", id: tache.id })}>
                {tache.titre}
              </span>
              <span className="statut">{libelle(tache.statut)}</span>
              <button
                className="supprimer"
                onClick={() => envoyer({ type: "supprimer", id: tache.id })}
              >
                ×
              </button>
            </li>
          ))}
      </ul>
    </div>
  );
}
