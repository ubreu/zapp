import { describe, expect, test } from "vitest";
import { kalenderwoche, plusTage, tagVon, tageBis, wochentag } from "./datum";

describe("tagVon", () => {
  test("liefert den Kalendertag der Ortszeit", () => {
    expect(tagVon(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05");
  });

  test("füllt Monat und Tag mit Nullen auf", () => {
    expect(tagVon(new Date(2027, 2, 8, 0, 0))).toBe("2027-03-08");
  });
});

describe("plusTage", () => {
  test("zählt über den Jahreswechsel", () => {
    expect(plusTage("2026-12-30", 3)).toBe("2027-01-02");
  });

  test("zählt rückwärts über den Monatswechsel", () => {
    expect(plusTage("2027-03-01", -1)).toBe("2027-02-28");
  });
});

describe("tageBis", () => {
  test("vom ersten Tag bis zur Prüfung sind es 68 Tage", () => {
    expect(tageBis("2026-12-30", "2027-03-08")).toBe(68);
  });

  test("ist negativ, wenn das Ziel vorbei ist", () => {
    expect(tageBis("2027-03-10", "2027-03-08")).toBe(-2);
  });
});

describe("kalenderwoche", () => {
  test("der 30. Dezember 2026 liegt in der Woche 53 von 2026", () => {
    expect(kalenderwoche("2026-12-30")).toBe("2026-W53");
  });

  test("der 3. Januar 2027 (Sonntag) gehört noch zur Woche 53 von 2026", () => {
    expect(kalenderwoche("2027-01-03")).toBe("2026-W53");
  });

  test("der 4. Januar 2027 (Montag) beginnt die Woche 1", () => {
    expect(kalenderwoche("2027-01-04")).toBe("2027-W01");
  });

  test("der Prüfungstag ist ein Montag in Woche 10", () => {
    expect(kalenderwoche("2027-03-08")).toBe("2027-W10");
  });
});

describe("wochentag", () => {
  test("Montag ist 0, Sonntag ist 6", () => {
    expect(wochentag("2027-03-08")).toBe(0);
    expect(wochentag("2027-01-03")).toBe(6);
  });
});
