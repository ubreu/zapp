import { describe, expect, test } from "vitest";
import { ORIGINALE } from "../daten/originale";
import type { Aufgabe, Item } from "../modell/typen";
import { validiereAufgaben } from "../modell/validierung";
import { stellen } from "./hilfen";
import type { Inhalt, Vorlage } from "./vorlage";
import { alleVarianten, anzahlVarianten, bildeVarianten } from "./vorlage";
import { zufall } from "./zufall";

// Diese Tests gelten für jede Vorlage. Wer eine neue Vorlage schreibt, braucht keinen
// eigenen Test, solange sie in VORLAGEN steht.
//
// Nur ein Jahrgang, ohne die Dateien der anderen zu laden:
//   VORLAGEN_JAHR=2012 npx vitest run src/generatoren/vorlagen.test.ts

const jahr = process.env["VORLAGEN_JAHR"];
const VORLAGEN: Vorlage[] = jahr
  ? ((await import(`./vorlagen/mathe-${jahr}.ts`)) as Record<string, Vorlage[]>)[`VORLAGEN_${jahr}`] ?? []
  : (await import("./index")).VORLAGEN;

const SAATEN = Array.from({ length: 60 }, (_, i) => i + 1);

function originalVon(id: string): Aufgabe {
  const original = ORIGINALE.find((aufgabe) => aufgabe.id === id);
  if (!original) throw new Error(`Es gibt keine Originalaufgabe ${id}.`);
  return original;
}

function alsAufgabe(inhalt: Inhalt, original: Aufgabe, id: string): Aufgabe {
  const { bild: _bild, stamm: _stamm, tabelle: _tabelle, ...rest } = original;
  return { ...rest, ...inhalt, id, quelle: { ...original.quelle, art: "variante" } };
}

/** Alle Zahlen, die in der Lösung eines Items stehen. */
function loesungszahlen(item: Item): number[] {
  const sammle = (wert: unknown): number[] => {
    if (typeof wert === "number") return [wert];
    if (Array.isArray(wert)) return wert.flatMap(sammle);
    if (typeof wert === "object" && wert !== null) return Object.values(wert).flatMap(sammle);
    return [];
  };
  return item.format === "auswahl" ? [] : sammle(item.loesung);
}

test("jede Originalaufgabe hat höchstens eine Vorlage", () => {
  const ids = VORLAGEN.map((muster) => muster.original);
  expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
});

describe.each(VORLAGEN.map((muster) => [muster.original, muster] as const))("Vorlage %s", (id, muster) => {
  const original = originalVon(id);

  test("gehört zu einer Mathematikaufgabe aus den Prüfungen", () => {
    expect(original.fach).toBe("mathe");
    expect(original.quelle.art).toBe("original");
  });

  test("ergibt mit den Originalzahlen genau die Originalaufgabe", () => {
    const { stamm, text, tabelle, items, loesungsweg } = original;
    expect(muster.vorbild()).toEqual({ stamm, text, tabelle, items, loesungsweg });
  });

  test("braucht kein Bild oder behält das Bild des Originals", () => {
    expect(original.bild === undefined || muster.mitBild).toBe(true);
  });

  test.each(SAATEN)("Saat %i: gültige Aufgabe mit schönen Resultaten", (saat) => {
    const inhalt = muster.ziehe(zufall(`${id}/test/${saat}`));
    const aufgabe = alsAufgabe(inhalt, original, `${id}-v${saat}`);

    // Schema, innere Widersprüche und Nachrechnen der Resultate.
    expect(validiereAufgaben([aufgabe])).toEqual([]);

    // Dieselben Items in derselben Form wie im Original.
    expect(inhalt.items.map((item) => [item.id, item.format])).toEqual(
      original.items.map((item) => [item.id, item.format]),
    );
    expect(inhalt.items.map((item) => "rechnung" in item && item.rechnung !== undefined)).toEqual(
      original.items.map((item) => "rechnung" in item && item.rechnung !== undefined),
    );

    // Keine Reste misslungener Rechnungen oder Textbausteine.
    expect(JSON.stringify(inhalt)).not.toMatch(/NaN|undefined|Infinity|null|\[object|\.\d{7,}/);

    // Schöne Resultate: nicht negativ, höchstens drei Nachkommastellen.
    for (const item of inhalt.items) {
      for (const zahl of loesungszahlen(item)) {
        expect(zahl, `${item.id}: ${zahl}`).toBeGreaterThanOrEqual(0);
        expect(stellen(zahl), `${item.id}: ${zahl}`).toBeLessThanOrEqual(3);
      }
    }
  });

  test("liefert genug verschiedene Varianten", () => {
    const anzahl = anzahlVarianten(muster, original);
    const varianten = bildeVarianten(muster, original, anzahl + 3);
    expect(new Set(varianten.map((variante) => JSON.stringify(variante.items))).size).toBeGreaterThanOrEqual(
      anzahl,
    );
  });
});

test("alle Varianten zusammen bestehen die Validierung und haben eigene IDs", () => {
  const varianten = alleVarianten(ORIGINALE, VORLAGEN);
  expect(validiereAufgaben([...ORIGINALE, ...varianten])).toEqual([]);
  expect(varianten.every((variante) => variante.quelle.art === "variante" && variante.geprueft)).toBe(true);
});
