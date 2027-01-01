import { VORLAGEN } from "../generatoren";
import { alleVarianten } from "../generatoren/vorlage";
import { type Pruefstand, leererPruefstand, lesePruefstand } from "../lernen/pruefstand";
import type { Aufgabe } from "../modell/typen";
import beispiele from "./beispiele.json";
import freigaben from "./freigaben.json";
import { ORIGINALE } from "./originale";

export { ORIGINALE };

export const BEISPIELE = beispiele as Aufgabe[];

/**
 * Mathematikaufgaben mit neuen Zahlen. Sie entstehen beim Start aus den Vorlagen und sind
 * bei jedem Start dieselben, weil die Saat an der ID hängt.
 */
export const VARIANTEN: Aufgabe[] = alleVarianten(ORIGINALE, VORLAGEN);

const zusatzdateien = import.meta.glob<Aufgabe[]>("./zusatz/*.json", {
  eager: true,
  import: "default",
});

/**
 * Der Zusatzpool für Deutsch: neue Items im Stil der Originale. Sie gelten erst, wenn sie
 * im Prüfmodus freigegeben sind (`geprueft: false`).
 */
export const ZUSATZ: Aufgabe[] = Object.keys(zusatzdateien)
  .sort()
  .flatMap((pfad) => zusatzdateien[pfad] ?? []);

/** Alles, was die App kennt: Originale, Varianten und Zusatzpool. */
export const AUFGABEN: Aufgabe[] = [...ORIGINALE, ...VARIANTEN, ...ZUSATZ];

/**
 * Freigaben, Sperren und Notizen aus dem Prüfmodus. Die Datei `freigaben.json` wird dort
 * exportiert. Dass sie lesbar ist, sichert der Test in daten/original.test.ts.
 */
export const FREIGABEN: Pruefstand = lesePruefstand(freigaben) ?? leererPruefstand();
