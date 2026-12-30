import { describe, expect, test } from "vitest";
import { einheitenZurAuswahl, inBasis, istEinheit, vergleichbar } from "./einheiten";

describe("einheiten", () => {
  test("kennt die Einheiten aus den Prüfungen", () => {
    for (const e of ["mm", "cm", "m", "km", "g", "kg", "t", "ml", "dl", "l", "hl", "s", "min", "h", "Rp.", "Fr.", "cm²", "m²", "cm³", "km/h"]) {
      expect(istEinheit(e), e).toBe(true);
    }
  });

  test("kennt keine erfundenen Einheiten", () => {
    expect(istEinheit("Stück")).toBe(false);
  });

  test("Einheiten derselben Grösse sind vergleichbar", () => {
    expect(vergleichbar("m", "km")).toBe(true);
    expect(vergleichbar("l", "dm³")).toBe(true);
  });

  test("Einheiten verschiedener Grössen sind nicht vergleichbar", () => {
    expect(vergleichbar("m", "kg")).toBe(false);
    expect(vergleichbar("m", "m²")).toBe(false);
  });

  test("rechnet in eine gemeinsame Basis um", () => {
    expect(inBasis(350, "m")).toBe(inBasis(0.35, "km"));
    expect(inBasis(2, "hl")).toBe(inBasis(200, "l"));
    expect(inBasis(1.5, "h")).toBe(inBasis(90, "min"));
    expect(inBasis(1, "l")).toBe(inBasis(1, "dm³"));
    expect(inBasis(2.5, "Fr.")).toBe(inBasis(250, "Rp."));
    expect(inBasis(1, "ha")).toBe(inBasis(10000, "m²"));
  });

  test("bietet zur Auswahl die Einheiten derselben Reihe an", () => {
    expect(einheitenZurAuswahl("m")).toEqual(["mm", "cm", "dm", "m", "km"]);
    expect(einheitenZurAuswahl("l")).toEqual(["ml", "cl", "dl", "l", "hl"]);
    expect(einheitenZurAuswahl("cm³")).toEqual(["mm³", "cm³", "dm³", "m³"]);
  });
});
