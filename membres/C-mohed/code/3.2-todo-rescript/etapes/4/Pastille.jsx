// Composant JavaScript déjà utilisé ailleurs dans l'application.
export default function Pastille({ texte, couleur }) {
  return (
    <span className="statut" style={{ background: couleur }}>
      {texte}
    </span>
  );
}
