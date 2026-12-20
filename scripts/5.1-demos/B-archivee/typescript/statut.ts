type Statut = "active" | "faite"; // | "archivee"

function libelle(statut: Statut): string {
  switch (statut) {
    case "active":
      return "Active";
    case "faite":
      return "Faite";
  }
}

console.log(libelle("faite"));
