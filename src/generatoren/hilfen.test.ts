import { expect, test } from "vitest";
import { bruch, gemischt, glatt, kuerze, mehrzahl, stellen, tausender, zahlwort } from "./hilfen";

test("glatt entfernt Rundungsreste der Gleitkommazahlen", () => {
  expect(glatt(0.1 + 0.2)).toBe(0.3);
  expect(glatt(12.32 * 56)).toBe(689.92);
});

test("stellen zählt die Nachkommastellen", () => {
  expect(stellen(12)).toBe(0);
  expect(stellen(0.25)).toBe(2);
  expect(stellen(0.1 + 0.2)).toBe(1);
});

test("tausender setzt den Apostroph ab vier Stellen und behält die Nachkommastellen", () => {
  expect(tausender(898)).toBe("898");
  expect(tausender(6898)).toBe("6'898");
  expect(tausender(1234567)).toBe("1'234'567");
  expect(tausender(12825.5)).toBe("12'825.5");
});

test("bruch und gemischt schreiben den Platzhalter der Aufgabentexte", () => {
  expect(bruch(3, 4)).toBe("{{bruch 3 4}}");
  expect(gemischt(6, 5, 8)).toBe("{{bruch 6 5 8}}");
});

test("kuerze kürzt vollständig", () => {
  expect(kuerze(30, 60)).toEqual({ zaehler: 1, nenner: 2 });
  expect(kuerze(8, 30)).toEqual({ zaehler: 4, nenner: 15 });
  expect(kuerze(7, 9)).toEqual({ zaehler: 7, nenner: 9 });
});

test("zahlwort schreibt die Zahlen bis zwölf aus", () => {
  expect(zahlwort(1)).toBe("ein");
  expect(zahlwort(4)).toBe("vier");
  expect(zahlwort(12)).toBe("zwölf");
  expect(zahlwort(13)).toBe("13");
});

test("mehrzahl wählt die Form nach der Anzahl", () => {
  expect(mehrzahl(1, "Tag", "Tage")).toBe("1 Tag");
  expect(mehrzahl(18, "Tag", "Tage")).toBe("18 Tage");
});
