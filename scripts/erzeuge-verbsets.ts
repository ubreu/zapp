// Schreibt den Zusatzpool für D2 (Verbformen bilden) und D3 (Verbformen bestimmen).
// Die Sets entstehen aus der Verbtabelle src/daten/verben.json und sind bei jedem Lauf
// dieselben (feste Saat). Nach einer Änderung an der Tabelle oder am Generator:
//
//   npm run verbsets
//
// Der Test src/generatoren/verbformen.test.ts schlägt fehl, wenn die Dateien veraltet sind.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { setsBestimmen, setsBilden } from "../src/generatoren/verbformen";
import type { Aufgabe } from "../src/modell/typen";

function schreibe(datei: string, sets: Aufgabe[]): void {
  const pfad = fileURLToPath(new URL(`../src/daten/zusatz/${datei}`, import.meta.url));
  mkdirSync(dirname(pfad), { recursive: true });
  writeFileSync(pfad, `${JSON.stringify(sets, null, 2)}\n`);
  const items = sets.reduce((summe, set) => summe + set.items.length, 0);
  console.log(`${datei}: ${sets.length} Sets, ${items} Items`);
}

schreibe("deutsch-d02.json", setsBilden());
schreibe("deutsch-d03.json", setsBestimmen());
