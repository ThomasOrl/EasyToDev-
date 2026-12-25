import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

const root = document.getElementById("root");
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);

// En ligne, la page arrive déjà écrite : React s'y raccorde. En développement
// (npm run dev), elle est vide et React la construit.
if (root.firstElementChild) hydrateRoot(root, app);
else createRoot(root).render(app);
