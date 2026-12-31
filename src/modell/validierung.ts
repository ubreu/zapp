import { musterantwort, pruefe } from "../formate";
import { inBasis, istEinheit, vergleichbar } from "../formate/einheiten";
import { schonGenannt, textListe } from "../formate/text";
import { platzhalterFehler } from "../text/zerlegen";
import { type Bruchzahl, ausZahl, gleicherWert, werteAus, zeige } from "./rechnung";
import { aufgabeSchema } from "./schema";
import type { Aufgabe, Item, ItemVon } from "./typen";

const THEMEN = { mathe: /^M([1-9]|1[0-2])$/, deutsch: /^D([1-9]|1[01])$/ };

function ggT(a: number, b: number): number {
  return b === 0 ? a : ggT(b, a % b);
}

/** Vergleicht eine Rechnung mit dem Wert, den sie ergeben muss. */
function rechneNach(rechnung: string, soll: Bruchzahl): string | null {
  let wert: Bruchzahl;
  try {
    wert = werteAus(rechnung);
  } catch (grund) {
    const meldung = grund instanceof Error ? grund.message : String(grund);
    return `Die Rechnung «${rechnung}» lässt sich nicht lesen: ${meldung}.`;
  }
  if (gleicherWert(wert, soll)) return null;
  return `Die Rechnung ergibt ${zeige(wert)}, die Lösung ist ${zeige(soll)}.`;
}

/** Was die Rechnung eines Items ergeben muss, je Rechnung mit einem Namen für die Meldung. */
function sollwerte(item: Item): { name: string; rechnung: string; soll: Bruchzahl }[] {
  if (item.format === "mehrere_zahlen") {
    return (item.rechnung ?? []).flatMap((rechnung, i) => {
      const soll = item.loesung[i];
      return soll === undefined ? [] : [{ name: `${item.felder[i]}: `, rechnung, soll: ausZahl(soll) }];
    });
  }
  if (!("rechnung" in item) || item.rechnung === undefined) return [];
  const { rechnung } = item;
  const eine = (soll: Bruchzahl) => [{ name: "", rechnung, soll }];
  switch (item.format) {
    case "zahl":
      return eine(ausZahl(item.loesung));
    case "groesse":
      return eine(ausZahl(item.loesung.wert));
    case "zwei_einheiten": {
      const { gross, klein } = item.loesung;
      if (!vergleichbar(gross.einheit, klein.einheit)) return [];
      const faktor = inBasis(1, gross.einheit) / inBasis(1, klein.einheit);
      return eine(ausZahl(Number((gross.wert * faktor + klein.wert).toPrecision(12))));
    }
    case "uhrzeit":
    case "dauer":
      return eine(ausZahl(item.loesung.h * 60 + item.loesung.min));
    case "bruch":
      if (item.loesung.nenner === 0) return [];
      return eine(werteAus(`${item.loesung.zaehler} / ${item.loesung.nenner}`));
  }
}

const BERECHENBAR = ["zahl", "groesse", "zwei_einheiten", "uhrzeit", "dauer", "bruch", "mehrere_zahlen"];

/**
 * Items von Mathe-Originalen, die sich nachrechnen liessen, aber keine Rechnung haben.
 * Kein Fehler, aber das Validierungsskript weist darauf hin.
 */
export function ohneRechnung(aufgaben: Aufgabe[]): string[] {
  return aufgaben
    .filter((aufgabe) => aufgabe.fach === "mathe" && aufgabe.quelle.art === "original")
    .flatMap((aufgabe) =>
      aufgabe.items
        .filter((item) => BERECHENBAR.includes(item.format) && !("rechnung" in item && item.rechnung))
        .map((item) => `${aufgabe.id} ${item.id}`),
    );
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
      if (item.rechnung && item.rechnung.length !== item.felder.length) {
        fehler.push("rechnung und felder sind nicht gleich lang.");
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
      for (const { antwort } of item.teilweise ?? []) {
        if (textListe.pruefe(item, antwort).bewertung !== "teilweise") {
          fehler.push(`Die Antwort «${antwort}» wird nicht als teilweise richtig erkannt.`);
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

  for (const { name, rechnung, soll } of sollwerte(item)) {
    const abweichung = rechneNach(rechnung, soll);
    if (abweichung) fehler.push(name + abweichung);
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
    ...(aufgabe.tabelle ?? []).flatMap((zeile, i) =>
      zeile.map((zelle, j): [string, string] => [`tabelle.${i}.${j}`, zelle]),
    ),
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
  fehler.push(...pruefeGruppen(aufgabe));

  return fehler;
}

/** Items einer Gruppe teilen sich eine Liste richtiger Antworten, jedes mit eigener Musterlösung. */
function pruefeGruppen(aufgabe: Aufgabe): string[] {
  const gruppen = new Map<string, ItemVon<"text_liste">[]>();
  for (const item of aufgabe.items) {
    if (item.format !== "text_liste" || item.gruppe === undefined) continue;
    gruppen.set(item.gruppe, [...(gruppen.get(item.gruppe) ?? []), item]);
  }

  const fehler: string[] = [];
  for (const [gruppe, items] of gruppen) {
    if (items.length < 2) fehler.push(`Gruppe «${gruppe}» hat nur ein Item.`);
    items.forEach((item, i) => {
      const fruehere = items.slice(0, i);
      if (schonGenannt(item.loesung, fruehere.map((f) => f.loesung))) {
        fehler.push(`Gruppe «${gruppe}»: Die Musterlösung «${item.loesung}» kommt mehrfach vor.`);
      }
      for (const anderes of items) {
        if (textListe.pruefe(anderes, item.loesung).bewertung !== "richtig") {
          fehler.push(
            `Gruppe «${gruppe}»: Die Musterlösung «${item.loesung}» gilt bei Item ${anderes.id} nicht als richtig.`,
          );
        }
      }
    });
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
