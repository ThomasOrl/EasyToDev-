import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import App from "./App.jsx";

export { structuredData } from "./data/structuredData.js";

// Utilisé à la construction du site : voir scripts/prerender.mjs
export const render = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );
