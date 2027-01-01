// Zeigt Varianten als Text, um sie durchzulesen.
//
//   npm run varianten                 alle
//   npm run varianten -- m-2012       alle zu den Aufgaben von 2012
//   npm run varianten -- m-2012-04    nur zu dieser Aufgabe
//
// Mit VORLAGEN_JAHR=2012 wird nur die Datei dieses Jahrgangs geladen.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { Vorlage } from "../src/generatoren/vorlage";
import { alleVarianten } from "../src/generatoren/vorlage";
import type { Aufgabe } from "../src/modell/typen";

const ORDNER = "src/daten/original";
const originale = readdirSync(ORDNER)
  .filter((name) => name.endsWith(".json"))
  .sort()
  .flatMap((name) => JSON.parse(readFileSync(join(ORDNER, name), "utf8")) as Aufgabe[]);

const jahr = process.env["VORLAGEN_JAHR"];
const vorlagen: Vorlage[] = jahr
  ? ((await import(`../src/generatoren/vorlagen/mathe-${jahr}.ts`)) as Record<string, Vorlage[]>)[
      `VORLAGEN_${jahr}`
    ] ?? []
  : (await import("../src/generatoren/index")).VORLAGEN;

const gewuenscht = process.argv.slice(2);
for (const variante of alleVarianten(originale, vorlagen)) {
  if (gewuenscht.length > 0 && !gewuenscht.some((id) => variante.id.startsWith(id))) continue;
  console.log(`\n### ${variante.id} (${variante.thema})`);
  if (variante.stamm) console.log(variante.stamm);
  console.log(variante.text);
  if (variante.tabelle) console.log(variante.tabelle.map((zeile) => zeile.join(" | ")).join("\n"));
  for (const item of variante.items) {
    const frage = item.frage ? ` ${item.frage.replace(/\n+/g, " / ")}` : "";
    const rechnung = "rechnung" in item && item.rechnung ? `   [${String(item.rechnung)}]` : "";
    console.log(`  ${item.id})${frage} => ${JSON.stringify(item.loesung)}${rechnung}`);
  }
  for (const schritt of variante.loesungsweg) console.log(`  - ${schritt}`);
}
