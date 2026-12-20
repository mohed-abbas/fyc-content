// Le modèle et les fonctions pures : aucune ligne de React ici.

export type Statut = "active" | "faite" | "archivee";

export type Tache = {
  readonly id: number;
  readonly titre: string;
  readonly statut: Statut;
};

export type Filtre = "toutes" | "actives" | "faites";

export function libelle(statut: Statut): string {
  switch (statut) {
    case "active":
      return "À faire";
    case "faite":
      return "Terminée";
    case "archivee":
      return "Archivée";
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

export function visible(filtre: Filtre, tache: Tache): boolean {
  switch (filtre) {
    case "toutes":
      return true;
    case "actives":
      return tache.statut === "active";
    case "faites":
      return tache.statut === "faite";
  }
}
