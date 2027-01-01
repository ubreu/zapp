// Prüft den Aufgabenpool: Schema, innere Widersprüche, Nachrechnen der Mathe-Resultate,
// Bilddateien und Dateinamen.
//
//   npm run validiere                                    Originale, Varianten und Zusatzpool
//   npm run validiere -- src/daten/original/mathe-2011.json   nur diese Datei
//   npm run validiere -- src/daten/zusatz/deutsch-d06.json    nur diese Datei
//
// Endet mit Code 1, wenn es Fehler gibt.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { basename, join } from "node:path";
import type { Aufgabe } from "../src/modell/typen";
import { VORLAGEN } from "../src/generatoren";
import { alleVarianten } from "../src/generatoren/vorlage";
import { ohneRechnung, validiereAufgaben } from "../src/modell/validierung";

const ORDNER = "src/daten/original";
const ZUSATZ = "src/daten/zusatz";
const FAECHER: Record<string, { fach: string; kuerzel: string }> = {
  mathe: { fach: "mathe", kuerzel: "m" },
  deutsch: { fach: "deutsch", kuerzel: "d" },
};

const jsonIn = (ordner: string) =>
  existsSync(ordner)
    ? readdirSync(ordner)
        .filter((name) => name.endsWith(".json"))
        .sort()
        .map((name) => join(ordner, name))
    : [];

const allesPruefen = process.argv.length <= 2;
const dateien = allesPruefen ? [...jsonIn(ORDNER), ...jsonIn(ZUSATZ)] : process.argv.slice(2);

const fehler: string[] = [];
const alle: Aufgabe[] = [];

for (const datei of dateien) {
  const name = basename(datei);
  let daten: unknown;
  try {
    daten = JSON.parse(readFileSync(datei, "utf8"));
  } catch (grund) {
    fehler.push(`${name}: Die Datei lässt sich nicht lesen: ${String(grund)}`);
    continue;
  }

  const eigene = validiereAufgaben(daten);
  fehler.push(...eigene.map((f) => `${name}: ${f}`));
  if (eigene.length > 0 || !Array.isArray(daten)) continue;
  const aufgaben = daten as Aufgabe[];
  alle.push(...aufgaben);

  const zusatz = /^deutsch-d(\d{2})\.json$/.exec(name);
  if (zusatz) {
    // Zusatzpool: deutsch-d06.json enthält dz-06-01, dz-06-02, … zum Thema D6.
    const thema = `D${Number(zusatz[1])}`;
    const muster = new RegExp(`^dz-${zusatz[1]}-\\d{2}$`);
    for (const aufgabe of aufgaben) {
      if (aufgabe.fach !== "deutsch" || aufgabe.thema !== thema) {
        fehler.push(`${name}: ${aufgabe.id}: Fach und Thema müssen Deutsch und ${thema} sein.`);
      }
      if (aufgabe.quelle.art !== "generiert" || aufgabe.geprueft) {
        fehler.push(`${name}: ${aufgabe.id}: Quelle muss «generiert» sein und «geprueft» false.`);
      }
      if (!muster.test(aufgabe.id)) {
        fehler.push(`${name}: ${aufgabe.id}: Die ID muss die Form dz-${zusatz[1]}-NN haben.`);
      }
      if (aufgabe.umfang !== "set" || aufgabe.items.length > 5) {
        fehler.push(`${name}: ${aufgabe.id}: Ein Zusatz-Set hat den Umfang «set» und höchstens fünf Items.`);
      }
      if (JSON.stringify(aufgabe).includes("ß")) {
        fehler.push(`${name}: ${aufgabe.id}: Enthält ein Eszett, in der Schweiz steht «ss».`);
      }
    }
    const items = aufgaben.reduce((summe, aufgabe) => summe + aufgabe.items.length, 0);
    console.log(`${name}: ${aufgaben.length} Sets, ${items} Items`);
    continue;
  }

  // Dateiname, Fach, Jahr und ID müssen zusammenpassen: mathe-2011.json enthält m-2011-03.
  const treffer = /^(mathe|deutsch)-(\d{4})\.json$/.exec(name);
  const art = treffer?.[1] ? FAECHER[treffer[1]] : undefined;
  if (!treffer || !art) {
    fehler.push(`${name}: Der Dateiname muss mathe-JJJJ.json, deutsch-JJJJ.json oder deutsch-dNN.json lauten.`);
    continue;
  }
  const jahr = Number(treffer[2]);
  const idMuster = new RegExp(`^${art.kuerzel}-${jahr}-\\d{2}$`);
  for (const aufgabe of aufgaben) {
    if (aufgabe.fach !== art.fach) fehler.push(`${name}: ${aufgabe.id}: Fach passt nicht zur Datei.`);
    if (aufgabe.quelle.art !== "original" || aufgabe.quelle.jahr !== jahr) {
      fehler.push(`${name}: ${aufgabe.id}: Quelle muss «original» mit Jahr ${jahr} sein.`);
    }
    if (!idMuster.test(aufgabe.id)) {
      fehler.push(`${name}: ${aufgabe.id}: Die ID muss die Form ${art.kuerzel}-${jahr}-NN haben.`);
    }
    if (aufgabe.bild && !existsSync(join("public", aufgabe.bild))) {
      fehler.push(`${name}: ${aufgabe.id}: Das Bild public/${aufgabe.bild} fehlt.`);
    }
  }

  const items = aufgaben.reduce((summe, aufgabe) => summe + aufgabe.items.length, 0);
  console.log(`${name}: ${aufgaben.length} Aufgaben, ${items} Items`);
}

// Die Varianten entstehen aus den Vorlagen. Sie werden geprüft, wenn alles geprüft wird.
if (allesPruefen) {
  const originale = alle.filter((aufgabe) => aufgabe.quelle.art === "original");
  try {
    const varianten = alleVarianten(originale, VORLAGEN);
    fehler.push(...validiereAufgaben(varianten).map((f) => `Varianten: ${f}`));
    alle.push(...varianten);
    console.log(`Varianten: ${varianten.length} Aufgaben aus ${VORLAGEN.length} Vorlagen`);
  } catch (grund) {
    fehler.push(`Varianten: ${grund instanceof Error ? grund.message : String(grund)}`);
  }
}

// IDs müssen über alle Dateien hinweg eindeutig sein.
const gesehen = new Set<string>();
for (const { id } of alle) {
  if (gesehen.has(id)) fehler.push(`${id}: Aufgaben-ID kommt in mehreren Dateien vor.`);
  gesehen.add(id);
}

// Pro Thema: Originale + Varianten + Zusatzpool.
const proThema = new Map<string, number>();
for (const { thema } of alle) proThema.set(thema, (proThema.get(thema) ?? 0) + 1);
const themen = [...proThema]
  .sort(([a], [b]) => a.localeCompare(b, "de", { numeric: true }))
  .map(([thema, anzahl]) => `${thema}: ${anzahl}`);
if (themen.length > 0) console.log(`Themen: ${themen.join(", ")}`);

const offen = ohneRechnung(alle);
if (offen.length > 0) {
  console.log(`Ohne Nachrechnung (${offen.length}): ${offen.join(", ")}`);
}

if (fehler.length > 0) {
  console.error(`\n${fehler.length} Fehler:`);
  for (const f of fehler) console.error(`  ${f}`);
  process.exit(1);
}
console.log(`\nKeine Fehler in ${alle.length} Aufgaben.`);
