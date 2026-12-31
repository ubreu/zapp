import { describe, expect, test } from "vitest";
import { berechneSerie } from "./serie";

function tage(...erledigt: string[]): Record<string, { erledigt: boolean }> {
  return Object.fromEntries(erledigt.map((tag) => [tag, { erledigt: true }]));
}

// Der 4. Januar 2027 ist ein Montag, der 10. Januar ein Sonntag.

describe("berechneSerie", () => {
  test("ohne erledigte Tage ist die Serie 0", () => {
    expect(berechneSerie({}, "2027-01-04")).toMatchObject({ aktuell: 0, laengste: 0 });
  });

  test("zählt die Tage in Folge bis heute", () => {
    const serie = berechneSerie(tage("2027-01-04", "2027-01-05", "2027-01-06"), "2027-01-06");
    expect(serie.aktuell).toBe(3);
  });

  test("ein angefangener, nicht erledigter Tag zählt nicht", () => {
    const stand = { ...tage("2027-01-04"), "2027-01-05": { erledigt: false } };
    expect(berechneSerie(stand, "2027-01-05").aktuell).toBe(1);
  });

  test("heute noch nicht geübt unterbricht die Serie nicht", () => {
    const serie = berechneSerie(tage("2027-01-04", "2027-01-05"), "2027-01-06");
    expect(serie.aktuell).toBe(2);
  });

  test("ein verpasster Tag wird vom Joker der Woche überbrückt", () => {
    const serie = berechneSerie(tage("2027-01-04", "2027-01-06"), "2027-01-06");
    expect(serie.aktuell).toBe(2);
    expect(serie.jokerWoche).toBe("2027-W01");
    expect(serie.ueberbrueckt).toEqual(["2027-01-05"]);
  });

  test("ein zweiter verpasster Tag in derselben Woche beendet die Serie", () => {
    const serie = berechneSerie(
      tage("2027-01-04", "2027-01-06", "2027-01-08"),
      "2027-01-08",
    );
    expect(serie.aktuell).toBe(1);
    expect(serie.ueberbrueckt).toEqual(["2027-01-05"]);
  });

  test("in der nächsten Woche gibt es einen neuen Joker", () => {
    // Verpasst: Dienstag 5.1. (Woche 1) und Montag 11.1. (Woche 2).
    const serie = berechneSerie(
      tage("2027-01-04", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-09", "2027-01-10", "2027-01-12"),
      "2027-01-12",
    );
    expect(serie.aktuell).toBe(7);
    expect(serie.jokerWoche).toBe("2027-W02");
  });

  test("zwei verpasste Tage hintereinander in derselben Woche beenden die Serie", () => {
    const serie = berechneSerie(tage("2027-01-04", "2027-01-05"), "2027-01-08");
    expect(serie.aktuell).toBe(0);
  });

  test("gestern verpasst und der Joker ist noch da: Die Serie lebt weiter", () => {
    const serie = berechneSerie(tage("2027-01-04", "2027-01-05"), "2027-01-07");
    expect(serie.aktuell).toBe(2);
    expect(serie.ueberbrueckt).toEqual(["2027-01-06"]);
  });

  test("merkt sich die längste Serie", () => {
    const serie = berechneSerie(
      tage("2027-01-04", "2027-01-05", "2027-01-06", "2027-01-09", "2027-01-10"),
      "2027-01-10",
    );
    expect(serie.aktuell).toBe(2);
    expect(serie.laengste).toBe(3);
  });

  test("ist die Serie zu Ende, brauchen weitere verpasste Tage keinen Joker", () => {
    const serie = berechneSerie(tage("2027-01-04"), "2027-01-20");
    expect(serie.aktuell).toBe(0);
    expect(serie.ueberbrueckt).toEqual(["2027-01-05"]);
    expect(serie.jokerWoche).toBe("2027-W01");
  });
});
