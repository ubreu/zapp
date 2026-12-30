import type { Aufgabe } from "../modell/typen";
import beispiele from "./beispiele.json";

// JSON kennt die genauen Typen nicht. Dass die Daten zum Modell passen, sichert der Test
// in modell/validierung.test.ts.
export const BEISPIELE = beispiele as Aufgabe[];
