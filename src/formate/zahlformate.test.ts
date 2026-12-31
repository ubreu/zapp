import { describe, expect, test } from "vitest";
import type { ItemVon } from "../modell/typen";
import { bruch } from "./bruch";
import { groesse, zweiEinheiten } from "./groesse";
import { zahl } from "./zahl";
import { dauer, uhrzeit } from "./zeit";

describe("zahl", () => {
  const item: ItemVon<"zahl"> = { id: "a", format: "zahl", loesung: 12500.5 };

  test("richtiges Resultat ist richtig", () => {
    expect(zahl.pruefe(item, "12500.5").bewertung).toBe("richtig");
  });

  test("Komma und Tausendertrenner werden verstanden", () => {
    expect(zahl.pruefe(item, "12'500,5").bewertung).toBe("richtig");
  });

  test("anderes Resultat ist falsch", () => {
    expect(zahl.pruefe(item, "12500").bewertung).toBe("falsch");
  });

  test("unlesbare Eingabe ist falsch", () => {
    expect(zahl.pruefe(item, "1.2.3").bewertung).toBe("falsch");
  });

  test("ist erst mit einer lesbaren Zahl vollständig", () => {
    expect(zahl.vollstaendig(item, "")).toBe(false);
    expect(zahl.vollstaendig(item, "0.")).toBe(true);
  });

  test("zeigt die Lösung mit der Einheit der Aufgabe", () => {
    expect(zahl.loesungstext({ ...item, loesung: 250, einheit: "m" })).toBe("250 m");
  });

  test("zeigt Frankenbeträge mit Rappen zweistellig", () => {
    expect(zahl.loesungstext({ ...item, loesung: 41.5, einheit: "Fr." })).toBe("41.50 Fr.");
    expect(zahl.loesungstext({ ...item, loesung: 1250, einheit: "Fr." })).toBe("1'250 Fr.");
  });
});

describe("groesse", () => {
  const item: ItemVon<"groesse"> = {
    id: "a",
    format: "groesse",
    loesung: { wert: 350, einheit: "m" },
  };

  test("Wert mit der Einheit der Lösung ist richtig", () => {
    expect(groesse.pruefe(item, { wert: "350", einheit: "m" }).bewertung).toBe("richtig");
  });

  test("gleichwertige Angabe in anderer Einheit ist richtig", () => {
    expect(groesse.pruefe(item, { wert: "0.35", einheit: "km" }).bewertung).toBe("richtig");
    expect(groesse.pruefe(item, { wert: "35000", einheit: "cm" }).bewertung).toBe("richtig");
  });

  test("richtige Zahl mit falscher Einheit ist falsch, mit Hinweis auf die Einheit", () => {
    const ergebnis = groesse.pruefe(item, { wert: "350", einheit: "km" });
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toMatch(/Einheit/);
  });

  test("falscher Wert ist falsch, ohne Hinweis auf die Einheit", () => {
    const ergebnis = groesse.pruefe(item, { wert: "305", einheit: "m" });
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toBeUndefined();
  });

  test("ist erst mit Zahl und Einheit vollständig", () => {
    expect(groesse.vollstaendig(item, { wert: "350", einheit: null })).toBe(false);
    expect(groesse.vollstaendig(item, { wert: "", einheit: "m" })).toBe(false);
    expect(groesse.vollstaendig(item, { wert: "350", einheit: "m" })).toBe(true);
  });

  test("zeigt die Lösung mit Einheit", () => {
    expect(groesse.loesungstext(item)).toBe("350 m");
  });

  test("zeigt Frankenbeträge mit Rappen zweistellig", () => {
    const preis = { ...item, loesung: { wert: 1.2, einheit: "Fr." } };
    expect(groesse.loesungstext(preis)).toBe("1.20 Fr.");
    expect(groesse.loesungstext({ ...item, loesung: { wert: 135, einheit: "Fr." } })).toBe("135 Fr.");
  });
});

describe("zwei_einheiten", () => {
  const item: ItemVon<"zwei_einheiten"> = {
    id: "a",
    format: "zwei_einheiten",
    loesung: { gross: { wert: 6, einheit: "kg" }, klein: { wert: 898, einheit: "g" } },
  };

  test("beide Felder richtig ist richtig", () => {
    expect(zweiEinheiten.pruefe(item, { gross: "6", klein: "898" }).bewertung).toBe("richtig");
  });

  test("die Dezimalform im ersten Feld ist falsch, mit Hinweis auf die verlangte Form", () => {
    const ergebnis = zweiEinheiten.pruefe(item, { gross: "6.898", klein: "" });
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toMatch(/kg und g/);
  });

  test("nicht umgewandelte Angabe ist teilweise richtig, mit Hinweis zum Umwandeln", () => {
    const ergebnis = zweiEinheiten.pruefe(item, { gross: "5", klein: "1898" });
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toMatch(/1 kg = 1'000 g/);
  });

  test("anderer Wert ist falsch, ohne Hinweis", () => {
    const ergebnis = zweiEinheiten.pruefe(item, { gross: "6", klein: "889" });
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toBeUndefined();
  });

  test("ein leeres Feld zählt als 0", () => {
    const glatt: ItemVon<"zwei_einheiten"> = {
      ...item,
      loesung: { gross: { wert: 3, einheit: "h" }, klein: { wert: 0, einheit: "min" } },
    };
    expect(zweiEinheiten.pruefe(glatt, { gross: "3", klein: "" }).bewertung).toBe("richtig");
  });

  test("ist vollständig, sobald ein Feld ausgefüllt ist", () => {
    expect(zweiEinheiten.vollstaendig(item, { gross: "", klein: "" })).toBe(false);
    expect(zweiEinheiten.vollstaendig(item, { gross: "6", klein: "" })).toBe(true);
  });

  test("zeigt die Lösung in beiden Einheiten", () => {
    expect(zweiEinheiten.loesungstext(item)).toBe("6 kg 898 g");
  });

  describe("wenn das Korrekturschema auch eine einzige Einheit gelten lässt", () => {
    const grosszuegig: ItemVon<"zwei_einheiten"> = { ...item, auchEinzeln: true };

    test("die Dezimalform in der grossen Einheit ist richtig und nennt die verlangte Form", () => {
      const ergebnis = zweiEinheiten.pruefe(grosszuegig, { gross: "6.898", klein: "" });
      expect(ergebnis.bewertung).toBe("richtig");
      expect(ergebnis.hinweis).toMatch(/6 kg 898 g/);
    });

    test("alles in der kleinen Einheit ist richtig und nennt die verlangte Form", () => {
      const ergebnis = zweiEinheiten.pruefe(grosszuegig, { gross: "", klein: "6898" });
      expect(ergebnis.bewertung).toBe("richtig");
      expect(ergebnis.hinweis).toMatch(/6 kg 898 g/);
    });

    test("die verlangte Form ist richtig, ohne Hinweis", () => {
      const ergebnis = zweiEinheiten.pruefe(grosszuegig, { gross: "6", klein: "898" });
      expect(ergebnis).toEqual({ bewertung: "richtig" });
    });

    test("eine in beiden Feldern nicht fertig umgewandelte Angabe bleibt teilweise richtig", () => {
      const ergebnis = zweiEinheiten.pruefe(grosszuegig, { gross: "5", klein: "1898" });
      expect(ergebnis.bewertung).toBe("teilweise");
    });

    test("ein anderer Wert bleibt falsch", () => {
      expect(zweiEinheiten.pruefe(grosszuegig, { gross: "6.9", klein: "" }).bewertung).toBe("falsch");
      expect(zweiEinheiten.pruefe(grosszuegig, { gross: "", klein: "6890" }).bewertung).toBe("falsch");
    });
  });
});

describe("uhrzeit", () => {
  const item: ItemVon<"uhrzeit"> = { id: "a", format: "uhrzeit", loesung: { h: 15, min: 23 } };

  test("richtige Uhrzeit ist richtig", () => {
    expect(uhrzeit.pruefe(item, { h: "15", min: "23" }).bewertung).toBe("richtig");
  });

  test("führende Nullen stören nicht", () => {
    const frueh: ItemVon<"uhrzeit"> = { ...item, loesung: { h: 7, min: 5 } };
    expect(uhrzeit.pruefe(frueh, { h: "07", min: "05" }).bewertung).toBe("richtig");
  });

  test("andere Uhrzeit ist falsch", () => {
    expect(uhrzeit.pruefe(item, { h: "15", min: "32" }).bewertung).toBe("falsch");
  });

  test("eine Uhrzeit, die es nicht gibt, ist falsch, mit Hinweis", () => {
    const ergebnis = uhrzeit.pruefe(item, { h: "14", min: "83" });
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toMatch(/Uhrzeit/);
  });

  test("ist erst mit Stunden und Minuten vollständig", () => {
    expect(uhrzeit.vollstaendig(item, { h: "15", min: "" })).toBe(false);
    expect(uhrzeit.vollstaendig(item, { h: "15", min: "23" })).toBe(true);
  });

  test("zeigt die Lösung mit zweistelligen Minuten", () => {
    expect(uhrzeit.loesungstext({ ...item, loesung: { h: 7, min: 5 } })).toBe("7:05 Uhr");
  });
});

describe("dauer", () => {
  const item: ItemVon<"dauer"> = { id: "a", format: "dauer", loesung: { h: 2, min: 15 } };

  test("richtige Dauer ist richtig", () => {
    expect(dauer.pruefe(item, { h: "2", min: "15" }).bewertung).toBe("richtig");
  });

  test("gleich lange Dauer mit mehr als 59 Minuten ist teilweise richtig, mit Hinweis", () => {
    const ergebnis = dauer.pruefe(item, { h: "1", min: "75" });
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toMatch(/60 min = 1 h/);
  });

  test("andere Dauer ist falsch", () => {
    expect(dauer.pruefe(item, { h: "2", min: "45" }).bewertung).toBe("falsch");
  });

  test("ein leeres Feld zählt als 0", () => {
    const kurz: ItemVon<"dauer"> = { ...item, loesung: { h: 0, min: 45 } };
    expect(dauer.pruefe(kurz, { h: "", min: "45" }).bewertung).toBe("richtig");
  });

  test("zeigt die Lösung in Stunden und Minuten", () => {
    expect(dauer.loesungstext(item)).toBe("2 h 15 min");
  });
});

describe("bruch", () => {
  const item: ItemVon<"bruch"> = {
    id: "a",
    format: "bruch",
    loesung: { zaehler: 3, nenner: 4 },
  };

  test("gekürzter Bruch ist richtig", () => {
    expect(bruch.pruefe(item, { zaehler: "3", nenner: "4" }).bewertung).toBe("richtig");
  });

  test("ungekürzter Bruch ist teilweise richtig, mit Hinweis aufs Kürzen", () => {
    const ergebnis = bruch.pruefe(item, { zaehler: "18", nenner: "24" });
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toMatch(/[Kk]ürze/);
  });

  test("anderer Bruch ist falsch", () => {
    expect(bruch.pruefe(item, { zaehler: "4", nenner: "3" }).bewertung).toBe("falsch");
  });

  test("Nenner 0 ist falsch, mit Hinweis", () => {
    const ergebnis = bruch.pruefe(item, { zaehler: "3", nenner: "0" });
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toMatch(/Nenner/);
  });

  test("ist erst mit Zähler und Nenner vollständig", () => {
    expect(bruch.vollstaendig(item, { zaehler: "3", nenner: "" })).toBe(false);
    expect(bruch.vollstaendig(item, { zaehler: "3", nenner: "4" })).toBe(true);
  });

  test("zeigt die Lösung in der Bruchschreibweise der Aufgabentexte", () => {
    expect(bruch.loesungstext(item)).toBe("{{bruch 3 4}}");
  });
});

describe("Musterantwort", () => {
  test("die Lösung selbst wird in jedem Zahlenformat als richtig erkannt", () => {
    const z: ItemVon<"zahl"> = { id: "a", format: "zahl", loesung: 0.35 };
    const g: ItemVon<"groesse"> = { id: "a", format: "groesse", loesung: { wert: 3.5, einheit: "km" } };
    const ze: ItemVon<"zwei_einheiten"> = {
      id: "a",
      format: "zwei_einheiten",
      loesung: { gross: { wert: 6, einheit: "kg" }, klein: { wert: 898, einheit: "g" } },
    };
    const u: ItemVon<"uhrzeit"> = { id: "a", format: "uhrzeit", loesung: { h: 7, min: 5 } };
    const d: ItemVon<"dauer"> = { id: "a", format: "dauer", loesung: { h: 2, min: 15 } };
    const b: ItemVon<"bruch"> = { id: "a", format: "bruch", loesung: { zaehler: 5, nenner: 8 } };

    expect(zahl.pruefe(z, zahl.muster(z)).bewertung).toBe("richtig");
    expect(groesse.pruefe(g, groesse.muster(g)).bewertung).toBe("richtig");
    expect(zweiEinheiten.pruefe(ze, zweiEinheiten.muster(ze)).bewertung).toBe("richtig");
    expect(uhrzeit.pruefe(u, uhrzeit.muster(u)).bewertung).toBe("richtig");
    expect(dauer.pruefe(d, dauer.muster(d)).bewertung).toBe("richtig");
    expect(bruch.pruefe(b, bruch.muster(b)).bewertung).toBe("richtig");
  });
});
