import { describe, expect, test } from "vitest";
import beispiele from "../daten/beispiele.json";
import { FORMATE } from "../formate";
import type { Aufgabe, Item } from "./typen";
import { validiereAufgaben } from "./validierung";

function aufgabe(aenderung: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    id: "m-test-01",
    fach: "mathe",
    thema: "M3",
    quelle: { art: "generiert" },
    umfang: "kurz",
    schwierigkeit: 1,
    text: "Rechne geschickt: 25 · 37 · 4",
    items: [{ id: "a", format: "zahl", loesung: 3700 }],
    loesungsweg: ["25 · 4 = 100", "100 · 37 = 3700"],
    geprueft: false,
    ...aenderung,
  };
}

function mitItem(item: Record<string, unknown>): Record<string, unknown> {
  return aufgabe({ items: [{ id: "a", ...item }] });
}

function fehlerVon(...aufgaben: unknown[]): string {
  return validiereAufgaben(aufgaben).join("\n");
}

describe("validiereAufgaben: Schema", () => {
  test("eine gültige Aufgabe hat keine Fehler", () => {
    expect(validiereAufgaben([aufgabe()])).toEqual([]);
  });

  test("meldet, wenn die Daten keine Liste sind", () => {
    expect(validiereAufgaben({})).not.toEqual([]);
  });

  test("meldet ein fehlendes Pflichtfeld mit Aufgaben-ID und Feld", () => {
    const { loesungsweg: _weg, ...ohne } = aufgabe();
    expect(fehlerVon(ohne)).toMatch(/m-test-01.*loesungsweg/);
  });

  test("meldet ein unbekanntes Feld", () => {
    expect(fehlerVon(aufgabe({ loesungweg: [] }))).toMatch(/loesungweg/);
  });

  test("meldet ein unbekanntes Antwortformat", () => {
    expect(fehlerVon(mitItem({ format: "freitext", loesung: "x" }))).toMatch(/items\.0/);
  });

  test("meldet eine Lösung, die nicht zum Format passt", () => {
    expect(fehlerVon(mitItem({ format: "zahl", loesung: "3700" }))).toMatch(/items\.0\.loesung/);
  });

  test("meldet eine Schwierigkeit ausserhalb von 1 bis 3", () => {
    expect(fehlerVon(aufgabe({ schwierigkeit: 4 }))).toMatch(/schwierigkeit/);
  });
});

describe("validiereAufgaben: Zusammenhänge", () => {
  test("meldet doppelte Aufgaben-IDs", () => {
    expect(fehlerVon(aufgabe(), aufgabe())).toMatch(/m-test-01.*doppelt/);
  });

  test("meldet doppelte Item-IDs innerhalb einer Aufgabe", () => {
    const doppelt = aufgabe({
      items: [
        { id: "a", format: "zahl", loesung: 1 },
        { id: "a", format: "zahl", loesung: 2 },
      ],
    });
    expect(fehlerVon(doppelt)).toMatch(/Item-ID.*doppelt/);
  });

  test("meldet eine Aufgabe ohne Items", () => {
    expect(fehlerVon(aufgabe({ items: [] }))).toMatch(/items/);
  });

  test("meldet ein Thema, das nicht zum Fach gehört", () => {
    expect(fehlerVon(aufgabe({ thema: "D3" }))).toMatch(/Thema/);
    expect(fehlerVon(aufgabe({ thema: "M13" }))).toMatch(/Thema/);
  });

  test("verlangt bei Originalaufgaben Jahr und Nummer", () => {
    expect(fehlerVon(aufgabe({ quelle: { art: "original" } }))).toMatch(/Jahr und Nummer/);
    expect(
      validiereAufgaben([aufgabe({ quelle: { art: "original", jahr: 2014, nummer: "6" } })]),
    ).toEqual([]);
  });

  test("meldet einen fehlerhaften Platzhalter im Text", () => {
    expect(fehlerVon(aufgabe({ text: "Kürze {{bruch 6}}." }))).toMatch(/\{\{bruch 6\}\}/);
  });

  test("meldet eine Tabelle mit ungleich langen Zeilen", () => {
    const tabelle = [
      ["Ware", "Preis"],
      ["Brot", "4.50", "zu viel"],
    ];
    expect(fehlerVon(aufgabe({ tabelle }))).toMatch(/Tabelle/);
  });

  test("meldet eine Lösung, die sich nicht eingeben lässt", () => {
    // Das Zahlenfeld kennt kein Minuszeichen.
    expect(fehlerVon(mitItem({ format: "zahl", loesung: -5 }))).toMatch(/eigene Lösung/);
  });

  test("groesse: meldet eine unbekannte Einheit", () => {
    const item = { format: "groesse", loesung: { wert: 3, einheit: "Meter" } };
    expect(fehlerVon(mitItem(item))).toMatch(/Einheit.*Meter/);
  });

  test("zwei_einheiten: meldet Einheiten, die nicht zusammenpassen", () => {
    const loesung = { gross: { wert: 6, einheit: "kg" }, klein: { wert: 898, einheit: "m" } };
    expect(fehlerVon(mitItem({ format: "zwei_einheiten", loesung }))).toMatch(/kg.*m/);
  });

  test("zwei_einheiten: meldet eine nicht fertig umgewandelte Lösung", () => {
    const loesung = { gross: { wert: 5, einheit: "kg" }, klein: { wert: 1898, einheit: "g" } };
    expect(fehlerVon(mitItem({ format: "zwei_einheiten", loesung }))).toMatch(/umgewandelt/);
  });

  test("uhrzeit: meldet eine Uhrzeit, die es nicht gibt", () => {
    expect(fehlerVon(mitItem({ format: "uhrzeit", loesung: { h: 25, min: 10 } }))).toMatch(/Uhrzeit/);
  });

  test("dauer: meldet mehr als 59 Minuten", () => {
    expect(fehlerVon(mitItem({ format: "dauer", loesung: { h: 1, min: 75 } }))).toMatch(/Minuten/);
  });

  test("bruch: meldet eine ungekürzte Lösung", () => {
    const item = { format: "bruch", loesung: { zaehler: 6, nenner: 8 } };
    expect(fehlerVon(mitItem(item))).toMatch(/gekürzt/);
  });

  test("bruch: meldet Nenner 0", () => {
    const item = { format: "bruch", loesung: { zaehler: 1, nenner: 0 } };
    expect(fehlerVon(mitItem(item))).toMatch(/Nenner/);
  });

  test("zahlenliste: meldet doppelte Zahlen in der Lösung", () => {
    expect(fehlerVon(mitItem({ format: "zahlenliste", loesung: [14, 23, 14] }))).toMatch(/doppelt/);
  });

  test("mehrere_zahlen: meldet, wenn Felder und Lösungen nicht gleich viele sind", () => {
    const item = { format: "mehrere_zahlen", felder: ["A", "B"], loesung: [1] };
    expect(fehlerVon(mitItem(item))).toMatch(/felder/);
  });

  test("auswahl: meldet eine Lösung, die auf keine Option zeigt", () => {
    const item = { format: "auswahl", optionen: ["richtig", "falsch"], loesung: 2 };
    expect(fehlerVon(mitItem(item))).toMatch(/Option/);
  });

  test("zuordnung: meldet eine Kategorie, die nicht zur Auswahl steht", () => {
    const item = {
      format: "zuordnung",
      elemente: ["Hund"],
      kategorien: ["Nomen", "Verb"],
      loesung: ["Adjektiv"],
    };
    expect(fehlerVon(mitItem(item))).toMatch(/Adjektiv/);
  });

  test("zuordnung: meldet, wenn Elemente und Lösungen nicht gleich viele sind", () => {
    const item = {
      format: "zuordnung",
      elemente: ["Hund", "rennt"],
      kategorien: ["Nomen", "Verb"],
      loesung: ["Nomen"],
    };
    expect(fehlerVon(mitItem(item))).toMatch(/elemente/);
  });

  test("markieren: meldet eine Stelle ausserhalb des Satzes", () => {
    const item = {
      format: "markieren",
      modus: "wort",
      stellen: ["Das", "Fahrad"],
      loesung: [{ stelle: 2, korrektur: "Fahrrad" }],
    };
    expect(fehlerVon(mitItem(item))).toMatch(/Stelle 2/);
  });

  test("markieren: meldet eine Korrektur, die nicht zur Auswahl steht", () => {
    const item = {
      format: "markieren",
      modus: "luecke",
      stellen: ["Komm", "wir", "gehen."],
      korrekturen: [","],
      loesung: [{ stelle: 0, korrektur: ";" }],
    };
    expect(fehlerVon(mitItem(item))).toMatch(/Auswahl/);
  });

  test("text_liste: meldet eine als falsch genannte Antwort, die als richtig durchgeht", () => {
    const item = {
      format: "text_liste",
      loesung: "liest",
      grossKlein: "ignorieren",
      falsch: [{ antwort: "Liest", hinweis: "klein schreiben" }],
    };
    expect(fehlerVon(mitItem(item))).toMatch(/«Liest».*falsch/);
  });
});

describe("Beispieldaten", () => {
  test("bestehen die Validierung", () => {
    expect(validiereAufgaben(beispiele)).toEqual([]);
  });

  test("zeigen jedes Antwortformat mindestens einmal", () => {
    const verwendet = new Set(
      (beispiele as Aufgabe[]).flatMap((a) => a.items.map((item: Item) => item.format)),
    );
    expect([...verwendet].sort()).toEqual(Object.keys(FORMATE).sort());
  });
});
