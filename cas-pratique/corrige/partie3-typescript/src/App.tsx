import { useReducer, useState } from "react";
import {
  archiver,
  basculer,
  libelle,
  modifierStatut,
  peutAjouter,
  restaurer,
  resume,
  visible,
  type Filtre,
  type Tache,
} from "./taches";

type Etat = {
  readonly taches: ReadonlyArray<Tache>;
  readonly prochainId: number;
};

// Question 3 : les actions forment une union discriminée par le champ type.
type Action =
  | { type: "ajouter"; titre: string }
  | { type: "basculer"; id: number }
  | { type: "supprimer"; id: number }
  | { type: "archiver"; id: number }
  | { type: "restaurer"; id: number };

// Le reducer joue le rôle de update en Elm. Son type de retour explicite (Etat) fait
// signaler par le mode strict une action oubliée (TS2366).
function reducteur(etat: Etat, action: Action): Etat {
  switch (action.type) {
    case "ajouter":
      if (!peutAjouter(action.titre, etat.taches)) {
        return etat;
      }
      return {
        taches: [...etat.taches, { id: etat.prochainId, titre: action.titre.trim(), statut: "active" }],
        prochainId: etat.prochainId + 1,
      };
    case "basculer":
      return { ...etat, taches: modifierStatut(etat.taches, action.id, basculer) };
    case "supprimer":
      return { ...etat, taches: etat.taches.filter(tache => tache.id !== action.id) };
    case "archiver":
      return { ...etat, taches: modifierStatut(etat.taches, action.id, archiver) };
    case "restaurer":
      return { ...etat, taches: modifierStatut(etat.taches, action.id, restaurer) };
  }
}

const initial: Etat = {
  taches: [
    { id: 1, titre: "Faire les courses", statut: "active" },
    { id: 2, titre: "Réviser TypeScript", statut: "faite" },
  ],
  prochainId: 3,
};

const FILTRES = [
  ["toutes", "Toutes"],
  ["actives", "Actives"],
  ["faites", "Faites"],
  ["archivees", "Archivées"],
] as const;

function Ligne({ tache, envoyer }: { tache: Tache; envoyer: (action: Action) => void }) {
  return (
    <li className={tache.statut === "faite" ? "faite" : ""}>
      <span className="titre" onClick={() => envoyer({ type: "basculer", id: tache.id })}>
        {tache.titre}
      </span>
      <span className="statut">{libelle(tache.statut)}</span>
      {tache.statut === "faite" && (
        <button onClick={() => envoyer({ type: "archiver", id: tache.id })}>Archiver</button>
      )}
      {tache.statut === "archivee" && (
        <button onClick={() => envoyer({ type: "restaurer", id: tache.id })}>Restaurer</button>
      )}
      <button className="supprimer" onClick={() => envoyer({ type: "supprimer", id: tache.id })}>
        ×
      </button>
    </li>
  );
}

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
          if (peutAjouter(saisie, etat.taches)) {
            setSaisie("");
          }
          envoyer({ type: "ajouter", titre: saisie });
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
            <Ligne key={tache.id} tache={tache} envoyer={envoyer} />
          ))}
      </ul>
      <p className="resume">{resume(etat.taches)}</p>
    </div>
  );
}
