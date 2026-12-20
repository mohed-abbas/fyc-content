import { createRoot } from "react-dom/client";
import { App } from "./App";

const racine = document.getElementById("root");
if (racine) {
  createRoot(racine).render(<App />);
}
