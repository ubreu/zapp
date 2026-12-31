import { describe, expect, test } from "vitest";
import type { ItemVon } from "../modell/typen";
import { markieren } from "./markieren";
import { schonGenannt, selbstkontrolle, textListe } from "./text";

describe("text_liste", () => {
  const item: ItemVon<"text_liste"> = {
    id: "a",
    format: "text_liste",
    loesung: "backte",
    akzeptiert: ["hat gebacken"],
    toleriert: ["buk"],
    falsch: [{ antwort: "backtete", hinweis: "Das Präteritum hat nur ein -te." }],
  };

  test("die Musterlösung ist richtig", () => {
    expect(textListe.pruefe(item, "backte").bewertung).toBe("richtig");
  });

  test("eine akzeptierte Form ist richtig", () => {
    expect(textListe.pruefe(item, "hat gebacken").bewertung).toBe("richtig");
  });

  test("eine tolerierte Form ist richtig und nennt die Musterlösung", () => {
    const ergebnis = textListe.pruefe(item, "buk");
    expect(ergebnis.bewertung).toBe("richtig");
    expect(ergebnis.hinweis).toMatch(/backte/);
  });

  test("eine im Korrekturschema als falsch genannte Antwort ist falsch, mit ihrem Hinweis", () => {
    const ergebnis = textListe.pruefe(item, "backtete");
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toBe("Das Präteritum hat nur ein -te.");
  });

  test("eine Antwort aus keiner Liste bleibt offen für die Selbstkontrolle", () => {
    expect(textListe.pruefe(item, "bäckt").bewertung).toBe("offen");
  });

  test("Leerzeichen am Rand und doppelte Leerzeichen werden ignoriert", () => {
    expect(textListe.pruefe(item, "  hat   gebacken ").bewertung).toBe("richtig");
  });

  test("Gross- und Kleinschreibung zählt ohne andere Vorgabe: Abweichung ist teilweise richtig", () => {
    const ergebnis = textListe.pruefe(item, "Backte");
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toMatch(/Gross- und Kleinschreibung/);
  });

  test("mit der Vorgabe «ignorieren» spielt Gross- und Kleinschreibung keine Rolle", () => {
    const locker: ItemVon<"text_liste"> = { ...item, grossKlein: "ignorieren" };
    expect(textListe.pruefe(locker, "BACKTE").bewertung).toBe("richtig");
    expect(textListe.pruefe(locker, "Backtete").bewertung).toBe("falsch");
  });

  test("ß und ss gelten als gleich", () => {
    const strasse: ItemVon<"text_liste"> = { id: "a", format: "text_liste", loesung: "Strasse" };
    expect(textListe.pruefe(strasse, "Straße").bewertung).toBe("richtig");
  });

  test("eine Antwort mit Teilpunkten im Korrekturschema ist teilweise richtig, mit ihrem Hinweis", () => {
    const satz: ItemVon<"text_liste"> = {
      id: "a",
      format: "text_liste",
      loesung: "Sergio hat den Brief vorzeigen können.",
      teilweise: [
        {
          antwort: "Sergio hat den Brief vorzeigen gekonnt.",
          hinweis: "Nach einem Infinitiv steht «können», nicht «gekonnt».",
        },
      ],
    };
    const ergebnis = textListe.pruefe(satz, "Sergio hat den Brief vorzeigen gekonnt.");
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toBe("Nach einem Infinitiv steht «können», nicht «gekonnt».");
  });

  test("ein fehlendes oder anderes Satzschlusszeichen spielt keine Rolle", () => {
    const satz: ItemVon<"text_liste"> = {
      id: "a",
      format: "text_liste",
      loesung: "Mein Sohn stahl das Velo.",
    };
    expect(textListe.pruefe(satz, "Mein Sohn stahl das Velo").bewertung).toBe("richtig");
    expect(textListe.pruefe(satz, "Mein Sohn stahl das Velo!").bewertung).toBe("richtig");
  });

  test("ist erst mit Text vollständig", () => {
    expect(textListe.vollstaendig(item, "   ")).toBe(false);
    expect(textListe.vollstaendig(item, "b")).toBe(true);
  });

  test("zeigt die Musterlösung und weitere akzeptierte Formen", () => {
    expect(textListe.loesungstext(item)).toBe("backte (auch: hat gebacken)");
  });

  test("zeigt höchstens vier weitere akzeptierte Formen", () => {
    const viele = { ...item, akzeptiert: ["eins", "zwei", "drei", "vier", "fünf", "sechs"] };
    expect(textListe.loesungstext(viele)).toBe("backte (auch: eins, zwei, drei, vier …)");
  });

  test("die Lösung selbst ist richtig", () => {
    expect(textListe.pruefe(item, textListe.muster(item)).bewertung).toBe("richtig");
  });
});

describe("schonGenannt", () => {
  test("erkennt eine Antwort, die in der Gruppe schon gegeben wurde", () => {
    expect(schonGenannt("hochmütig", ["gutmütig", "hochmütig"])).toBe(true);
  });

  test("Gross- und Kleinschreibung, Leerzeichen und Satzzeichen ändern daran nichts", () => {
    expect(schonGenannt(" Gutmütig. ", ["gutmütig"])).toBe(true);
  });

  test("eine neue Antwort ist nicht genannt", () => {
    expect(schonGenannt("sanftmütig", ["gutmütig", "hochmütig"])).toBe(false);
    expect(schonGenannt("sanftmütig", [])).toBe(false);
  });
});

describe("selbstkontrolle", () => {
  const item: ItemVon<"selbstkontrolle"> = {
    id: "a",
    format: "selbstkontrolle",
    loesung: "«sie» kann sich auf Lea oder auf Anna beziehen.",
  };

  test("bleibt immer offen, das Kind bewertet selbst", () => {
    expect(selbstkontrolle.pruefe(item, null).bewertung).toBe("offen");
  });

  test("braucht keine Eingabe", () => {
    expect(selbstkontrolle.vollstaendig(item, null)).toBe(true);
  });

  test("zeigt die Musterlösung", () => {
    expect(selbstkontrolle.loesungstext(item)).toBe(item.loesung);
  });
});

describe("markieren, Modus wort", () => {
  const item: ItemVon<"markieren"> = {
    id: "a",
    format: "markieren",
    modus: "wort",
    stellen: ["Er", "fuhr", "mit", "dem", "Fahrad", "zur", "Schule."],
    loesung: [{ stelle: 4, korrektur: "Fahrrad" }],
  };

  test("richtige Stelle mit richtiger Korrektur ist richtig", () => {
    expect(markieren.pruefe(item, [{ stelle: 4, korrektur: "Fahrrad" }]).bewertung).toBe("richtig");
  });

  test("richtige Stelle mit falscher Korrektur ist falsch, mit Hinweis", () => {
    const ergebnis = markieren.pruefe(item, [{ stelle: 4, korrektur: "Fahrat" }]);
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toMatch(/Stelle.*gefunden/);
  });

  test("falsche Stelle ist falsch", () => {
    expect(markieren.pruefe(item, [{ stelle: 1, korrektur: "fur" }]).bewertung).toBe("falsch");
  });

  test("eine zusätzlich markierte richtige Stelle kostet den Treffer", () => {
    const ergebnis = markieren.pruefe(item, [
      { stelle: 4, korrektur: "Fahrrad" },
      { stelle: 1, korrektur: "fur" },
    ]);
    expect(ergebnis.bewertung).toBe("falsch");
    expect(ergebnis.hinweis).toMatch(/1 Stelle markiert, die schon richtig war/);
  });

  test("weitere akzeptierte Korrekturen gelten", () => {
    const mitVariante: ItemVon<"markieren"> = {
      ...item,
      loesung: [{ stelle: 4, korrektur: "Fahrrad", akzeptiert: ["Velo"] }],
    };
    expect(markieren.pruefe(mitVariante, [{ stelle: 4, korrektur: "Velo" }]).bewertung).toBe(
      "richtig",
    );
  });

  test("Satzzeichen am markierten Wort gehören nicht zur Korrektur", () => {
    const mitKomma: ItemVon<"markieren"> = {
      ...item,
      stellen: ["Er", "nahm", "das", "Fahrad,", "weil", "es", "regnete."],
      loesung: [{ stelle: 3, korrektur: "Fahrrad" }],
    };
    expect(markieren.pruefe(mitKomma, [{ stelle: 3, korrektur: "Fahrrad" }]).bewertung).toBe(
      "richtig",
    );
    expect(markieren.pruefe(mitKomma, [{ stelle: 3, korrektur: "Fahrrad," }]).bewertung).toBe(
      "richtig",
    );
    expect(markieren.loesungstext(mitKomma)).toBe("Er nahm das **Fahrrad**, weil es regnete.");
  });

  test("ein Satz ohne Fehler ist richtig, wenn nichts markiert wurde", () => {
    const fehlerfrei: ItemVon<"markieren"> = { ...item, loesung: [] };
    expect(markieren.pruefe(fehlerfrei, []).bewertung).toBe("richtig");
    expect(markieren.pruefe(fehlerfrei, [{ stelle: 1, korrektur: "fur" }]).bewertung).toBe("falsch");
  });

  test("ist nicht vollständig, solange einer markierten Stelle die Korrektur fehlt", () => {
    expect(markieren.vollstaendig(item, [{ stelle: 4, korrektur: " " }])).toBe(false);
    expect(markieren.vollstaendig(item, [{ stelle: 4, korrektur: "Fahrrad" }])).toBe(true);
    expect(markieren.vollstaendig(item, [])).toBe(true);
  });

  test("zeigt den berichtigten Satz", () => {
    expect(markieren.loesungstext(item)).toBe("Er fuhr mit dem **Fahrrad** zur Schule.");
  });

  test("die Lösung selbst ist richtig", () => {
    expect(markieren.pruefe(item, markieren.muster(item)).bewertung).toBe("richtig");
  });
});

describe("markieren, Modus luecke", () => {
  const item: ItemVon<"markieren"> = {
    id: "a",
    format: "markieren",
    modus: "luecke",
    stellen: ["Als", "es", "regnete", "rannten", "wir", "heim", "weil", "wir", "froren."],
    korrekturen: [","],
    loesung: [
      { stelle: 2, korrektur: "," },
      { stelle: 5, korrektur: "," },
    ],
  };

  test("alle Satzzeichen an der richtigen Stelle ist richtig", () => {
    const antwort = [
      { stelle: 5, korrektur: "," },
      { stelle: 2, korrektur: "," },
    ];
    expect(markieren.pruefe(item, antwort).bewertung).toBe("richtig");
  });

  test("die Hälfte gefunden ist teilweise richtig", () => {
    const ergebnis = markieren.pruefe(item, [{ stelle: 2, korrektur: "," }]);
    expect(ergebnis.bewertung).toBe("teilweise");
    expect(ergebnis.hinweis).toMatch(/1 von 2/);
  });

  test("ein überzähliges Satzzeichen hebt einen Treffer auf", () => {
    const antwort = [
      { stelle: 2, korrektur: "," },
      { stelle: 5, korrektur: "," },
      { stelle: 0, korrektur: "," },
    ];
    expect(markieren.pruefe(item, antwort).bewertung).toBe("teilweise");
  });

  test("zeigt den Satz mit den gesetzten Zeichen", () => {
    expect(markieren.loesungstext(item)).toBe(
      "Als es regnete**,** rannten wir heim**,** weil wir froren.",
    );
  });
});
