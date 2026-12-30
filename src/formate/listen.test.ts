import { describe, expect, test } from "vitest";
import type { ItemVon } from "../modell/typen";
import { auswahl, zuordnung } from "./auswahl";
import { mehrereZahlen, zahlenliste } from "./listen";

describe("zahlenliste", () => {
  const item: ItemVon<"zahlenliste"> = {
    id: "a",
    format: "zahlenliste",
    loesung: [14, 23, 32, 41, 50],
  };

  test("alle Zahlen in beliebiger Reihenfolge ist richtig", () => {
    expect(zahlenliste.pruefe(item, ["50", "14", "41", "23", "32"]).bewertung).toBe("richtig");
  });

  test("doppelt genannte Zahlen zählen einmal", () => {
    expect(zahlenliste.pruefe(item, ["14", "14", "23", "32", "41", "50"]).bewertung).toBe("richtig");
  });

  test("leere Einträge werden übergangen", () => {
    expect(zahlenliste.pruefe(item, ["14", "23", "32", "41", "50", ""]).bewertung).toBe("richtig");
  });

  test("nennt fehlende Zahlen", () => {
    const ergebnis = zahlenliste.pruefe(item, ["14", "23", "32"]);
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toBe("Es fehlen: 41, 50.");
  });

  test("nennt überzählige Zahlen", () => {
    const ergebnis = zahlenliste.pruefe(item, ["14", "23", "32", "41", "50", "5"]);
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toBe("Zu viel: 5.");
  });

  test("nennt fehlende und überzählige Zahlen zusammen", () => {
    const ergebnis = zahlenliste.pruefe(item, ["14", "23", "32", "41", "55"]);
    expect(ergebnis.hinweis).toBe("Es fehlt: 50. Zu viel: 55.");
  });

  test("mehr Fehler als Treffer ist falsch", () => {
    expect(zahlenliste.pruefe(item, ["14", "15", "16"]).bewertung).toBe("falsch");
  });

  test("ist vollständig, sobald eine lesbare Zahl eingetragen ist", () => {
    expect(zahlenliste.vollstaendig(item, [""])).toBe(false);
    expect(zahlenliste.vollstaendig(item, ["14", ""])).toBe(true);
  });

  test("zeigt die Lösung aufsteigend sortiert", () => {
    expect(zahlenliste.loesungstext({ ...item, loesung: [50, 14, 1200] })).toBe("14, 50, 1'200");
  });

  test("die Lösung selbst ist richtig", () => {
    expect(zahlenliste.pruefe(item, zahlenliste.muster(item)).bewertung).toBe("richtig");
  });
});

describe("mehrere_zahlen", () => {
  const item: ItemVon<"mehrere_zahlen"> = {
    id: "a",
    format: "mehrere_zahlen",
    felder: ["A", "B", "C"],
    loesung: [63, 127, 255],
  };

  test("alle Felder richtig ist richtig", () => {
    expect(mehrereZahlen.pruefe(item, ["63", "127", "255"]).bewertung).toBe("richtig");
  });

  test("mindestens die Hälfte richtig ist teilweise richtig und nennt die falschen Felder", () => {
    const ergebnis = mehrereZahlen.pruefe(item, ["63", "127", "250"]);
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toBe("Noch nicht richtig: C.");
  });

  test("weniger als die Hälfte richtig ist falsch", () => {
    expect(mehrereZahlen.pruefe(item, ["63", "1", "2"]).bewertung).toBe("falsch");
  });

  test("vertauschte Werte sind falsch", () => {
    expect(mehrereZahlen.pruefe(item, ["255", "63", "127"]).bewertung).toBe("falsch");
  });

  test("ist erst vollständig, wenn jedes Feld eine Zahl enthält", () => {
    expect(mehrereZahlen.vollstaendig(item, ["63", "127", ""])).toBe(false);
    expect(mehrereZahlen.vollstaendig(item, ["63", "127", "255"])).toBe(true);
  });

  test("beginnt mit einem leeren Eintrag pro Feld", () => {
    expect(mehrereZahlen.leer(item)).toEqual(["", "", ""]);
  });

  test("zeigt die Lösung mit den Feldnamen", () => {
    expect(mehrereZahlen.loesungstext(item)).toBe("A = 63, B = 127, C = 255");
  });

  test("die Lösung selbst ist richtig", () => {
    expect(mehrereZahlen.pruefe(item, mehrereZahlen.muster(item)).bewertung).toBe("richtig");
  });
});

describe("auswahl", () => {
  const item: ItemVon<"auswahl"> = {
    id: "a",
    format: "auswahl",
    optionen: ["richtig", "falsch"],
    loesung: 1,
  };

  test("die richtige Option ist richtig", () => {
    expect(auswahl.pruefe(item, 1).bewertung).toBe("richtig");
  });

  test("eine andere Option ist falsch", () => {
    expect(auswahl.pruefe(item, 0).bewertung).toBe("falsch");
  });

  test("ist erst mit einer gewählten Option vollständig", () => {
    expect(auswahl.vollstaendig(item, null)).toBe(false);
    expect(auswahl.vollstaendig(item, 0)).toBe(true);
  });

  test("zeigt den Text der richtigen Option", () => {
    expect(auswahl.loesungstext(item)).toBe("falsch");
  });

  test("die Lösung selbst ist richtig", () => {
    expect(auswahl.pruefe(item, auswahl.muster(item)).bewertung).toBe("richtig");
  });
});

describe("zuordnung", () => {
  const item: ItemVon<"zuordnung"> = {
    id: "a",
    format: "zuordnung",
    elemente: ["kleine", "Hund", "rennt", "über"],
    kategorien: ["Nomen", "Verb", "Adjektiv", "nichts davon"],
    loesung: ["Adjektiv", "Nomen", "Verb", "nichts davon"],
  };

  test("alles richtig zugeordnet ist richtig", () => {
    const antwort = ["Adjektiv", "Nomen", "Verb", "nichts davon"];
    expect(zuordnung.pruefe(item, antwort).bewertung).toBe("richtig");
  });

  test("mindestens die Hälfte richtig ist teilweise richtig und nennt die falschen Wörter", () => {
    const ergebnis = zuordnung.pruefe(item, ["Adjektiv", "Nomen", "Verb", "Verb"]);
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toBe("Noch nicht richtig: «über».");
  });

  test("weniger als die Hälfte richtig ist falsch", () => {
    const antwort = ["Nomen", "Verb", "Verb", "Verb"];
    expect(zuordnung.pruefe(item, antwort).bewertung).toBe("falsch");
  });

  test("ist erst vollständig, wenn jedes Wort eine Kategorie hat", () => {
    expect(zuordnung.vollstaendig(item, ["Adjektiv", null, "Verb", "Verb"])).toBe(false);
    expect(zuordnung.vollstaendig(item, ["Adjektiv", "Nomen", "Verb", "Verb"])).toBe(true);
  });

  test("beginnt ohne Zuordnungen", () => {
    expect(zuordnung.leer(item)).toEqual([null, null, null, null]);
  });

  test("zeigt die Lösung Wort für Wort", () => {
    expect(zuordnung.loesungstext(item)).toBe(
      "kleine: Adjektiv, Hund: Nomen, rennt: Verb, über: nichts davon",
    );
  });

  test("die Lösung selbst ist richtig", () => {
    expect(zuordnung.pruefe(item, zuordnung.muster(item)).bewertung).toBe("richtig");
  });
});
