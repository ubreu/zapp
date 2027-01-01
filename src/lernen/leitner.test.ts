import { describe, expect, test } from "vitest";
import type { Lernstand } from "../modell/typen";
import { istFaellig, nachVersuch } from "./leitner";

const HEUTE = "2027-01-10";

function stand(fach: number, faelligAm = HEUTE): Lernstand {
  return { fach, faelligAm, versuche: [{ datum: "2027-01-01", bewertung: "richtig" }] };
}

describe("nachVersuch", () => {
  test("eine neue Aufgabe, die auf Anhieb richtig ist, kommt ins Fach 3 und nach 7 Tagen wieder", () => {
    const neu = nachVersuch(undefined, "richtig", HEUTE);
    expect(neu.fach).toBe(3);
    expect(neu.faelligAm).toBe("2027-01-17");
  });

  test("eine neue Aufgabe bleibt bei falsch im Fach 1 und kommt am nächsten Tag wieder", () => {
    const neu = nachVersuch(undefined, "falsch", HEUTE);
    expect(neu.fach).toBe(1);
    expect(neu.faelligAm).toBe("2027-01-11");
  });

  test.each([
    [1, 2, "2027-01-13"],
    [2, 3, "2027-01-17"],
    [3, 4, "2027-01-24"],
  ])("richtig rückt von Fach %i ins Fach %i vor", (von, nach, faellig) => {
    const neu = nachVersuch(stand(von), "richtig", HEUTE);
    expect(neu.fach).toBe(nach);
    expect(neu.faelligAm).toBe(faellig);
  });

  test("im letzten Fach bleibt die Aufgabe bei richtig und kommt nach 14 Tagen wieder", () => {
    const neu = nachVersuch(stand(4), "richtig", HEUTE);
    expect(neu.fach).toBe(4);
    expect(neu.faelligAm).toBe("2027-01-24");
  });

  test("falsch geht zurück ins erste Fach", () => {
    const neu = nachVersuch(stand(4), "falsch", HEUTE);
    expect(neu.fach).toBe(1);
    expect(neu.faelligAm).toBe("2027-01-11");
  });

  test("teilweise bleibt im Fach", () => {
    const neu = nachVersuch(stand(3), "teilweise", HEUTE);
    expect(neu.fach).toBe(3);
    expect(neu.faelligAm).toBe("2027-01-17");
  });

  test("hängt den Versuch an die bisherigen an", () => {
    const neu = nachVersuch(stand(2), "falsch", HEUTE);
    expect(neu.versuche).toEqual([
      { datum: "2027-01-01", bewertung: "richtig" },
      { datum: HEUTE, bewertung: "falsch" },
    ]);
  });
});

describe("istFaellig", () => {
  test("am Fälligkeitstag und danach", () => {
    expect(istFaellig(stand(2, "2027-01-10"), HEUTE)).toBe(true);
    expect(istFaellig(stand(2, "2027-01-08"), HEUTE)).toBe(true);
  });

  test("vorher nicht", () => {
    expect(istFaellig(stand(2, "2027-01-11"), HEUTE)).toBe(false);
  });
});
