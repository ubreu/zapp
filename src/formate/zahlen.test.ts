import { describe, expect, test } from "vitest";
import { formatiereZahl, gleich, parseZahl, tippe } from "./zahlen";

describe("parseZahl", () => {
  test.each([
    ["12", 12],
    ["3.5", 3.5],
    ["3,5", 3.5],
    ["12'500", 12500],
    ["12’500", 12500],
    ["1'234'567.25", 1234567.25],
    [" 7 ", 7],
    ["0.35", 0.35],
    [".5", 0.5],
    ["5.", 5],
    ["007", 7],
  ])("liest %j als %d", (eingabe, erwartet) => {
    expect(parseZahl(eingabe)).toBe(erwartet);
  });

  test.each([[""], ["   "], ["abc"], ["1.2.3"], ["1,2,3"], ["."], ["'"], ["12a"], ["1e3"]])(
    "lehnt %j ab",
    (eingabe) => {
      expect(parseZahl(eingabe)).toBeNull();
    },
  );
});

describe("gleich", () => {
  test("gleicht Rundungsfehler der Gleitkommarechnung aus", () => {
    expect(gleich(0.1 + 0.2, 0.3)).toBe(true);
  });

  test("unterscheidet nahe beieinander liegende Resultate", () => {
    expect(gleich(6.898, 6.899)).toBe(false);
  });

  test("unterscheidet grosse Zahlen, die sich um 1 unterscheiden", () => {
    expect(gleich(1234567, 1234568)).toBe(false);
  });
});

describe("formatiereZahl", () => {
  test.each([
    [12, "12"],
    [3.5, "3.5"],
    [12500, "12'500"],
    [1234567.25, "1'234'567.25"],
    [0.35, "0.35"],
    [0.1 + 0.2, "0.3"],
    [1000, "1'000"],
  ])("schreibt %d als %j", (zahl, erwartet) => {
    expect(formatiereZahl(zahl)).toBe(erwartet);
  });
});

describe("tippe", () => {
  test("hängt eine Ziffer an", () => {
    expect(tippe("12", "3")).toBe("123");
  });

  test("setzt einen Dezimalpunkt", () => {
    expect(tippe("12", ".")).toBe("12.");
  });

  test("lässt keinen zweiten Dezimalpunkt zu", () => {
    expect(tippe("1.2", ".")).toBe("1.2");
  });

  test("beginnt eine Dezimalzahl mit 0, wenn das Feld leer ist", () => {
    expect(tippe("", ".")).toBe("0.");
  });

  test("löscht das letzte Zeichen", () => {
    expect(tippe("12.5", "loeschen")).toBe("12.");
  });

  test("löschen im leeren Feld ändert nichts", () => {
    expect(tippe("", "loeschen")).toBe("");
  });

  test("begrenzt die Länge auf 12 Zeichen", () => {
    expect(tippe("123456789012", "3")).toBe("123456789012");
  });

  test("ignoriert den Dezimalpunkt in Feldern für ganze Zahlen", () => {
    expect(tippe("12", ".", { ganzzahl: true })).toBe("12");
  });
});
