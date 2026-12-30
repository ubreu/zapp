import { musterantwort, pruefe } from "../formate";
import { inBasis, istEinheit, vergleichbar } from "../formate/einheiten";
import { textListe } from "../formate/text";
import { platzhalterFehler } from "../text/zerlegen";
import { aufgabeSchema } from "./schema";
import type { Aufgabe, Item } from "./typen";

const THEMEN = { mathe: /^M([1-9]|1[0-2])$/, deutsch: /^D([1-9]|1[01])$/ };

function ggT(a: number, b: number): number {
  return b === 0 ? a : ggT(b, a % b);
}

function pruefeItem(item: Item): string[] {
  const fehler: string[] = [];

  switch (item.format) {
    case "groesse":
      if (!istEinheit(item.loesung.einheit)) {
        fehler.push(`Unbekannte Einheit «${item.loesung.einheit}».`);
      }
      break;
    case "zwei_einheiten": {
      const { gross, klein } = item.loesung;
      for (const { einheit } of [gross, klein]) {
        if (!istEinheit(einheit)) fehler.push(`Unbekannte Einheit «${einheit}».`);
      }
      if (fehler.length > 0) break;
      if (!vergleichbar(gross.einheit, klein.einheit)) {
        fehler.push(`Die Einheiten ${gross.einheit} und ${klein.einheit} passen nicht zusammen.`);
        break;
      }
      const faktor = inBasis(1, gross.einheit) / inBasis(1, klein.einheit);
      if (faktor <= 1) {
        fehler.push(`${gross.einheit} muss die grössere Einheit sein als ${klein.einheit}.`);
      } else if (!Number.isInteger(gross.wert) || klein.wert >= faktor) {
        fehler.push("Die Lösung ist nicht fertig umgewandelt.");
      }
      break;
    }
    case "uhrzeit":
      if (item.loesung.h > 23 || item.loesung.min > 59) {
        fehler.push(`Die Uhrzeit ${item.loesung.h}:${item.loesung.min} gibt es nicht.`);
      }
      break;
    case "dauer":
      if (item.loesung.min > 59) fehler.push("Die Lösung hat mehr als 59 Minuten.");
      break;
    case "bruch":
      if (item.loesung.nenner === 0) fehler.push("Der Nenner ist 0.");
      else if (ggT(item.loesung.zaehler, item.loesung.nenner) !== 1) {
        fehler.push("Die Lösung ist nicht gekürzt.");
      }
      break;
    case "zahlenliste":
      item.loesung.forEach((zahl, i) => {
        if (item.loesung.indexOf(zahl) !== i) {
          fehler.push(`Die Lösung enthält die Zahl ${zahl} doppelt.`);
        }
      });
      break;
    case "mehrere_zahlen":
      if (item.felder.length !== item.loesung.length) {
        fehler.push("felder und loesung sind nicht gleich lang.");
      }
      break;
    case "auswahl":
      if (item.loesung >= item.optionen.length) {
        fehler.push(`Die Lösung ${item.loesung} zeigt auf keine Option.`);
      }
      break;
    case "zuordnung":
      if (item.elemente.length !== item.loesung.length) {
        fehler.push("elemente und loesung sind nicht gleich lang.");
      }
      for (const kategorie of new Set(item.loesung)) {
        if (!item.kategorien.includes(kategorie)) {
          fehler.push(`Die Kategorie «${kategorie}» steht nicht zur Auswahl.`);
        }
      }
      break;
    case "text_liste":
      for (const { antwort } of item.falsch ?? []) {
        if (textListe.pruefe(item, antwort).bewertung !== "falsch") {
          fehler.push(`Die als falsch genannte Antwort «${antwort}» wird nicht als falsch erkannt.`);
        }
      }
      break;
    case "markieren": {
      const stellen = item.loesung.map((m) => m.stelle);
      for (const { stelle, korrektur } of item.loesung) {
        if (stelle >= item.stellen.length) {
          fehler.push(`Stelle ${stelle} liegt ausserhalb des Satzes.`);
        }
        if (stellen.indexOf(stelle) !== stellen.lastIndexOf(stelle)) {
          fehler.push(`Stelle ${stelle} kommt in der Lösung mehrfach vor.`);
        }
        if (item.korrekturen && !item.korrekturen.includes(korrektur)) {
          fehler.push(`Die Korrektur «${korrektur}» steht nicht zur Auswahl.`);
        }
      }
      break;
    }
    case "zahl":
    case "selbstkontrolle":
      break;
  }

  // Abnahmekriterium: Die offizielle Lösung muss als richtig erkannt werden.
  if (
    item.format !== "selbstkontrolle" &&
    pruefe(item, musterantwort(item)).bewertung !== "richtig"
  ) {
    fehler.push("Die eigene Lösung wird nicht als richtig erkannt.");
  }

  return [...new Set(fehler)];
}

function pruefeAufgabe(aufgabe: Aufgabe): string[] {
  const fehler: string[] = [];

  if (!THEMEN[aufgabe.fach].test(aufgabe.thema)) {
    fehler.push(`Thema «${aufgabe.thema}» gehört nicht zum Fach ${aufgabe.fach}.`);
  }
  if (
    aufgabe.quelle.art === "original" &&
    (aufgabe.quelle.jahr === undefined || aufgabe.quelle.nummer === undefined)
  ) {
    fehler.push("Originalaufgaben brauchen Jahr und Nummer in der Quelle.");
  }

  const texte: [string, string | undefined][] = [
    ["stamm", aufgabe.stamm],
    ["text", aufgabe.text],
    ...aufgabe.loesungsweg.map((s, i): [string, string] => [`loesungsweg.${i}`, s]),
    ...aufgabe.items.map((item, i): [string, string | undefined] => [`items.${i}.frage`, item.frage]),
  ];
  for (const [feld, inhalt] of texte) {
    for (const platzhalter of platzhalterFehler(inhalt ?? "")) {
      fehler.push(`Fehlerhafter Platzhalter ${platzhalter} in ${feld}.`);
    }
  }

  const spalten = aufgabe.tabelle?.[0]?.length ?? 0;
  aufgabe.tabelle?.forEach((zeile, i) => {
    if (zeile.length !== spalten) {
      fehler.push(`Tabelle: Zeile ${i + 1} hat ${zeile.length} statt ${spalten} Spalten.`);
    }
  });

  const itemIds = new Set<string>();
  for (const item of aufgabe.items) {
    if (itemIds.has(item.id)) fehler.push(`Item-ID «${item.id}» ist doppelt vergeben.`);
    itemIds.add(item.id);
    fehler.push(...pruefeItem(item).map((f) => `Item ${item.id}: ${f}`));
  }

  return fehler;
}

function nameVon(roh: unknown, index: number): string {
  if (typeof roh === "object" && roh !== null && "id" in roh && typeof roh.id === "string") {
    return roh.id;
  }
  return `Aufgabe ${index + 1}`;
}

/**
 * Prüft Aufgaben gegen das Schema und auf innere Widersprüche.
 * Liefert eine Liste lesbarer Fehler. Eine leere Liste heisst: alles in Ordnung.
 */
export function validiereAufgaben(daten: unknown): string[] {
  if (!Array.isArray(daten)) return ["Die Daten müssen eine Liste von Aufgaben sein."];

  const fehler: string[] = [];
  const ids = new Set<string>();
  daten.forEach((roh: unknown, index) => {
    const name = nameVon(roh, index);
    const ergebnis = aufgabeSchema.safeParse(roh);
    if (!ergebnis.success) {
      for (const problem of ergebnis.error.issues) {
        fehler.push(`${name}: ${problem.path.join(".")}: ${problem.message}`);
      }
      return;
    }
    const aufgabe = ergebnis.data;
    if (ids.has(aufgabe.id)) fehler.push(`${aufgabe.id}: Aufgaben-ID ist doppelt vergeben.`);
    ids.add(aufgabe.id);
    fehler.push(...pruefeAufgabe(aufgabe).map((f) => `${aufgabe.id}: ${f}`));
  });
  return fehler;
}
