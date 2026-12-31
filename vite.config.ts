import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
import { serviceWorker } from "./build/serviceworker.ts";

// GitHub Pages liefert die App unter /<repo-name>/ aus (Spezifikation, Abschnitt 10).
// Heisst das Repository anders als "zapp", hier anpassen.
export default defineConfig({
  base: "/zapp/",
  plugins: [react(), serviceWorker()],
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}", "build/**/*.test.ts"],
  },
});
