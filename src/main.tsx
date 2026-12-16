import React from "react";
import ReactDOM from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App";
import "./index.css";

const root = document.getElementById("root")!;
root.dataset.ready = "";

const app = ReactDOM.createRoot(root);
flushSync(() =>
  app.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
);
// El reemplazo de la página prerenderizada anula el salto a #seccion; se repite aquí.
document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
