import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/comic-neue/latin-400.css";
import "@fontsource/comic-neue/latin-700.css";
import "./app.css";

const wurzel = document.getElementById("app");
if (!wurzel) throw new Error("Element #app fehlt in index.html");

createRoot(wurzel).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline nutzbar und vor dem Aufräumen des Browsers geschützt (Spezifikation, Abschnitt 10).
if (import.meta.env.PROD && "serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(`${import.meta.env.BASE_URL}sw.js`, { updateViaCache: "none" })
      .catch(() => {
        // Ohne Service Worker läuft die App weiter, nur nicht offline.
      });
  });
}
void navigator.storage?.persist?.();
