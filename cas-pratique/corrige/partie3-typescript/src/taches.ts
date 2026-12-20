// Partie 3 · Le modèle et les fonctions pures : aucune ligne de React ici.

export type Statut = "active" | "faite" | "archivee";

export type Tache = {
  readonly id: number;
  readonly titre: string;
  readonly statut: Statut;
};

export type Filtre = "toutes" | "actives" | "faites" | "archivees";

// Question 2 : le default ne compile que si statut ne peut plus rien valoir (type never),
// c'est-à-dire si chaque statut a sa branche.
export function libelle(statut: Statut): string {
  switch (statut) {
    case "active":
      return "À faire";
    case "faite":
      return "Terminée";
    case "archivee":
      return "Archivée";
    default: {
      const reste: never = statut;
      return reste;
    }
  }
}

export function basculer(statut: Statut): Statut {
  switch (statut) {
    case "active":
      return "faite";
    case "faite":
      return "active";
    case "archivee":
      return "archivee";
  }
}

export function archiver(statut: Statut): Statut {
  switch (statut) {
    case "active":
      return "active";
    case "faite":
      return "archivee";
    case "archivee":
      return "archivee";
    default: {
      const reste: never = statut;
      return reste;
    }
  }
}

export function restaurer(statut: Statut): Statut {
  switch (statut) {
    case "active":
      return "active";
    case "faite":
      return "faite";
    case "archivee":
      return "active";
  }
}

export function modifierStatut(
  taches: ReadonlyArray<Tache>,
  id: number,
  changer: (statut: Statut) => Statut,
): ReadonlyArray<Tache> {
  return taches.map(tache => (tache.id === id ? { ...tache, statut: changer(tache.statut) } : tache));
}

export function visible(filtre: Filtre, tache: Tache): boolean {
  switch (filtre) {
    case "toutes":
      return tache.statut !== "archivee";
    case "actives":
      return tache.statut === "active";
    case "faites":
      return tache.statut === "faite";
    case "archivees":
      return tache.statut === "archivee";
  }
}

export function peutAjouter(titre: string, taches: ReadonlyArray<Tache>): boolean {
  const propre = titre.trim().toLowerCase();
  return propre !== "" && !taches.some(tache => tache.titre.toLowerCase() === propre);
}

export function resume(taches: ReadonlyArray<Tache>): string {
  const restantes = taches.filter(tache => tache.statut === "active").length;
  switch (restantes) {
    case 0:
      return "Aucune tâche restante";
    case 1:
      return "1 tâche restante";
    default:
      return `${restantes} tâches restantes`;
  }
}
