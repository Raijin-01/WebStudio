import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@webstudio/ui-components/styles.css";
import "./base.css";
import { App } from "./App";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
