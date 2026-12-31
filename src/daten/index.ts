import { type Pruefstand, leererPruefstand, lesePruefstand } from "../lernen/pruefstand";
import type { Aufgabe } from "../modell/typen";
import beispiele from "./beispiele.json";
import freigaben from "./freigaben.json";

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

/**
 * Freigaben, Sperren und Notizen aus dem Prüfmodus. Die Datei `freigaben.json` wird dort
 * exportiert. Dass sie lesbar ist, sichert der Test in daten/original.test.ts.
 */
export const FREIGABEN: Pruefstand = lesePruefstand(freigaben) ?? leererPruefstand();
