import { describe, expect, test } from "vitest";
import { ausZahl, gleicherWert, werteAus, zeige } from "./rechnung";

const ergibt = (ausdruck: string, zahl: number) => gleicherWert(werteAus(ausdruck), ausZahl(zahl));

describe("werteAus", () => {
  test("rechnet Punkt vor Strich", () => {
    expect(ergibt("2 + 3 * 4", 14)).toBe(true);
    expect(ergibt("20 - 12 / 4", 17)).toBe(true);
  });

  test("beachtet Klammern", () => {
    expect(ergibt("(2 + 3) * 4", 20)).toBe(true);
    expect(ergibt("2 * (3 + (4 - 1))", 12)).toBe(true);
  });

  test("rechnet von links nach rechts", () => {
    expect(ergibt("100 / 5 / 2", 10)).toBe(true);
    expect(ergibt("10 - 4 - 3", 3)).toBe(true);
  });

  test("rechnet mit Dezimalzahlen ohne Rundungsfehler", () => {
    expect(ergibt("0.1 + 0.2", 0.3)).toBe(true);
    expect(ergibt("24 * 18.5", 444)).toBe(true);
  });

  test("rechnet mit Brüchen genau", () => {
    expect(gleicherWert(werteAus("1/3 + 1/6"), werteAus("1/2"))).toBe(true);
    expect(ergibt("1/3 * 3", 1)).toBe(true);
  });

  test("versteht die Zeichen aus den Aufgaben", () => {
    expect(ergibt("25 · 37 · 4", 3700)).toBe(true);
    expect(ergibt("117 : 4", 29.25)).toBe(true);
    expect(ergibt("10 − 3", 7)).toBe(true);
  });

  test("versteht ein Minus als Vorzeichen", () => {
    expect(ergibt("-3 + 5", 2)).toBe(true);
    expect(ergibt("4 * -2 + 10", 2)).toBe(true);
  });

  test("rechnet Aufgabe 1 der Prüfung 2011 nach", () => {
    // 6 5/8 kg + (24 · 18.5 g) − (12 33/40 kg : 75), in Gramm
    expect(ergibt("(6 + 5/8) * 1000 + 24 * 18.5 - (12 + 33/40) * 1000 / 75", 6898)).toBe(true);
  });

  test.each([["2 +"], ["(2 + 3"], ["2 3"], ["2 ** 3"], ["abc"], [""], ["1.2.3"], ["2 + 3)"]])(
    "lehnt %j ab",
    (ausdruck) => {
      expect(() => werteAus(ausdruck)).toThrow();
    },
  );

  test("lehnt eine Division durch 0 ab", () => {
    expect(() => werteAus("5 / (2 - 2)")).toThrow(/durch 0/);
  });
});

describe("zeige", () => {
  test("schreibt ganze Zahlen ohne Bruch", () => {
    expect(zeige(werteAus("12 / 4"))).toBe("3");
  });

  test("schreibt endliche Dezimalzahlen als Dezimalzahl", () => {
    expect(zeige(werteAus("117 / 4"))).toBe("29.25");
  });

  test("schreibt alles andere als gekürzten Bruch", () => {
    expect(zeige(werteAus("4 / 6"))).toBe("2/3");
  });
});
