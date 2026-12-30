import { describe, expect, test } from "vitest";
import type { Item } from "../modell/typen";
import { FORMATE, istVollstaendig, leereAntwort, loesungstext, musterantwort, pruefe } from "./index";

describe("Format-Registry", () => {
  test("enthält genau die Formate aus Abschnitt 6 der Spezifikation", () => {
    expect(Object.keys(FORMATE).sort()).toEqual(
      [
        "zahl",
        "groesse",
        "zwei_einheiten",
        "uhrzeit",
        "dauer",
        "bruch",
        "zahlenliste",
        "mehrere_zahlen",
        "auswahl",
        "zuordnung",
        "text_liste",
        "markieren",
        "selbstkontrolle",
      ].sort(),
    );
  });

  test("wählt die Logik anhand des Formats des Items", () => {
    const item: Item = { id: "a", format: "bruch", loesung: { zaehler: 3, nenner: 4 } };
    expect(leereAntwort(item)).toEqual({ zaehler: "", nenner: "" });
    expect(istVollstaendig(item, { zaehler: "6", nenner: "" })).toBe(false);
    expect(pruefe(item, { zaehler: "6", nenner: "8" }).bewertung).toBe("teilweise");
    expect(pruefe(item, musterantwort(item)).bewertung).toBe("richtig");
    expect(loesungstext(item)).toBe("{{bruch 3 4}}");
  });
});
