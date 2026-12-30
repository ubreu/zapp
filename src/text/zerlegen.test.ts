import { describe, expect, test } from "vitest";
import { platzhalterFehler, zerlegeText } from "./zerlegen";

describe("zerlegeText", () => {
  test("einfacher Text ist ein Absatz mit einem Textstück", () => {
    expect(zerlegeText("Rechne aus.")).toEqual([[{ art: "text", text: "Rechne aus." }]]);
  });

  test("erkennt einen Bruch", () => {
    expect(zerlegeText("Addiere {{bruch 3 4}} und 0.5.")).toEqual([
      [
        { art: "text", text: "Addiere " },
        { art: "bruch", zaehler: 3, nenner: 4 },
        { art: "text", text: " und 0.5." },
      ],
    ]);
  });

  test("erkennt eine gemischte Zahl", () => {
    expect(zerlegeText("{{bruch 6 5 8}} kg")).toEqual([
      [
        { art: "bruch", ganze: 6, zaehler: 5, nenner: 8 },
        { art: "text", text: " kg" },
      ],
    ]);
  });

  test("erkennt fett gesetzten Text", () => {
    expect(zerlegeText("Das **Fahrrad** fehlt.")).toEqual([
      [
        { art: "text", text: "Das " },
        { art: "fett", text: "Fahrrad" },
        { art: "text", text: " fehlt." },
      ],
    ]);
  });

  test("eine Leerzeile trennt Absätze", () => {
    expect(zerlegeText("Erster Absatz.\n\nZweiter Absatz.")).toEqual([
      [{ art: "text", text: "Erster Absatz." }],
      [{ art: "text", text: "Zweiter Absatz." }],
    ]);
  });

  test("ein einzelner Zeilenwechsel wird zum Umbruch", () => {
    expect(zerlegeText("a) 12\nb) 15")).toEqual([
      [{ art: "text", text: "a) 12" }, { art: "umbruch" }, { art: "text", text: "b) 15" }],
    ]);
  });

  test("leerer Text ergibt keine Absätze", () => {
    expect(zerlegeText("  ")).toEqual([]);
  });

  test("unbekannte Platzhalter bleiben als Text stehen", () => {
    expect(zerlegeText("{{wurzel 9}}")).toEqual([[{ art: "text", text: "{{wurzel 9}}" }]]);
  });
});

describe("platzhalterFehler", () => {
  test("findet nichts in Text mit gültigen Brüchen", () => {
    expect(platzhalterFehler("{{bruch 3 4}} und {{bruch 6 5 8}}")).toEqual([]);
  });

  test("meldet unbekannte und falsch geschriebene Platzhalter", () => {
    expect(platzhalterFehler("{{bruch 3}} und {{wurzel 9}}")).toEqual([
      "{{bruch 3}}",
      "{{wurzel 9}}",
    ]);
  });

  test("meldet einen Bruch mit Nenner 0", () => {
    expect(platzhalterFehler("{{bruch 3 0}}")).toEqual(["{{bruch 3 0}}"]);
  });
});
