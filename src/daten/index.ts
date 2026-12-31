import type { Aufgabe } from "../modell/typen";
import beispiele from "./beispiele.json";

// JSON kennt die genauen Typen nicht. Dass die Daten zum Modell passen, sichern die Tests
// in modell/validierung.test.ts und daten/original.test.ts sowie `npm run validiere`.

export const BEISPIELE = beispiele as Aufgabe[];

const dateien = import.meta.glob<Aufgabe[]>("./original/*.json", {
  eager: true,
  import: "default",
});

/** Die Originalaufgaben aus den Prüfungen, sortiert nach Fach und Jahr. */
export const ORIGINALE: Aufgabe[] = Object.keys(dateien)
  .sort()
  .flatMap((pfad) => dateien[pfad] ?? []);
