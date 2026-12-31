import { describe, expect, test } from "vitest";
import type { Bewertung, Tagesstand } from "../modell/typen";
import { gesamtbewertung, sterneFuer, sternBedingungen } from "./sterne";

function tag(ergebnisse: Bewertung[], wiederholungen: number[] = [], erledigt = true): Tagesstand {
  const plan = ergebnisse.map((_, i) => `u${i}`);
  return {
    erledigt,
    plan,
    wiederholungen: wiederholungen.map((i) => `u${i}`),
    ergebnis: Object.fromEntries(ergebnisse.map((bewertung, i) => [`u${i}`, bewertung])),
    weg: {},
  };
}

const R = "richtig";
const T = "teilweise";
const F = "falsch";

describe("sterneFuer", () => {
  test("ein nicht abgeschlossener Tag gibt keinen Stern", () => {
    expect(sterneFuer(tag([R, R, R, R, R], [], false))).toBe(0);
  });

  test("ein Stern für die abgeschlossene Tageseinheit", () => {
    expect(sterneFuer(tag([F, F, F, R, R]))).toBe(1);
  });

  test("ein zweiter Stern ab vier Aufgaben richtig oder teilweise richtig", () => {
    expect(sterneFuer(tag([R, T, T, R, F]))).toBe(2);
  });

  test("ohne Wiederholung gibt es den dritten Stern nur, wenn alles richtig ist", () => {
    expect(sterneFuer(tag([R, R, R, R, T]))).toBe(2);
    expect(sterneFuer(tag([R, R, R, R, R]))).toBe(3);
  });

  test("mit Wiederholung gibt es den dritten Stern für eine richtig gelöste Wiederholung", () => {
    expect(sterneFuer(tag([R, T, R, R, F], [0, 4]))).toBe(3);
  });

  test("eine nur teilweise richtige Wiederholung gibt den dritten Stern nicht", () => {
    expect(sterneFuer(tag([R, R, R, R, T], [4]))).toBe(2);
  });

  test("an einem Tag mit Wiederholung reicht alles andere richtig nicht", () => {
    expect(sterneFuer(tag([R, R, R, R, F], [4]))).toBe(2);
  });

  test("die Wiederholung zählt auch, wenn der zweite Stern fehlt", () => {
    expect(sterneFuer(tag([R, F, F, R, R], [0]))).toBe(2);
  });
});

describe("sternBedingungen", () => {
  test("nennt für jeden Stern, ob er erreicht ist", () => {
    const bedingungen = sternBedingungen(tag([R, R, R, R, T], [4]));
    expect(bedingungen.map((b) => b.erreicht)).toEqual([true, true, false]);
    expect(bedingungen[2]?.text).toBe("Eine Wiederholung richtig gelöst");
  });

  test("ohne Wiederholung verlangt der dritte Stern alle Aufgaben richtig", () => {
    expect(sternBedingungen(tag([R, R, R, R, R]))[2]?.text).toBe("Alle 5 Aufgaben richtig");
  });
});

describe("gesamtbewertung", () => {
  test("alle Items richtig ist richtig", () => {
    expect(gesamtbewertung([R, R, R])).toBe(R);
  });

  test("mindestens die Hälfte der Punkte ist teilweise", () => {
    expect(gesamtbewertung([R, R, F, F])).toBe(T);
    expect(gesamtbewertung([R, T, F])).toBe(T);
    expect(gesamtbewertung([T])).toBe(T);
  });

  test("weniger als die Hälfte ist falsch", () => {
    expect(gesamtbewertung([R, F, F])).toBe(F);
    expect(gesamtbewertung([F])).toBe(F);
  });
});
