// Fonction JavaScript déjà utilisée ailleurs dans l'application.
// On ne la réécrit pas en ReScript : on l'appelle.
export function pluraliser(nombre, singulier, pluriel) {
  if (nombre === 0) {
    return `Aucune ${singulier}`;
  }
  return `${nombre} ${nombre === 1 ? singulier : pluriel}`;
}
