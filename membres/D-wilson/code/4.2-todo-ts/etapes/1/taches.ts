// Le modèle et les fonctions pures : aucune ligne de React ici.

export type Statut = "active" | "faite";

export type Tache = {
  readonly id: number;
  readonly titre: string;
  readonly statut: Statut;
};

export function libelle(statut: Statut): string {
  switch (statut) {
    case "active":
      return "À faire";
    case "faite":
      return "Terminée";
  }
}

export function basculer(statut: Statut): Statut {
  switch (statut) {
    case "active":
      return "faite";
    case "faite":
      return "active";
  }
}
