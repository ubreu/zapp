import { describe, expect, test } from "vitest";
import { ABZEICHEN, erreichteAbzeichen } from "./abzeichen";

describe("Serien-Abzeichen", () => {
  test("es gibt sie für 3, 5, 10, 20, 30 und 50 Tage in Folge", () => {
    expect(ABZEICHEN.map((a) => a.id)).toEqual([
      "serie-3",
      "serie-5",
      "serie-10",
      "serie-20",
      "serie-30",
      "serie-50",
    ]);
  });

  test("jedes nennt seine Bedingung", () => {
    expect(ABZEICHEN[0]).toMatchObject({ name: "3 Tage in Folge", bedingung: "Übe 3 Tage in Folge." });
  });

  test("erreicht sind alle bis zur aktuellen Serie", () => {
    expect(erreichteAbzeichen({ aktuell: 2, laengste: 2, jokerWoche: null })).toEqual([]);
    expect(erreichteAbzeichen({ aktuell: 5, laengste: 5, jokerWoche: null })).toEqual([
      "serie-3",
      "serie-5",
    ]);
  });
});
