// Insert A · à coller dans le Playground TypeScript (mode strict activé par défaut)
// https://www.typescriptlang.org/play

type Tache = { titre: string; faite: boolean };

const taches: Tache[] = [];
const premiere = taches[0]; // type : Tache
console.log(premiere.titre.toUpperCase()); // compile… puis plante
