import { describe, expect, test } from "vitest";
import {
  SCHLUESSEL_PRUEFSTAND,
  alsDatei,
  bereinige,
  istFrei,
  ladePruefstand,
  leererPruefstand,
  setzeNotiz,
  setzeStatus,
  speicherePruefstand,
  verbinde,
  wendeAn,
} from "./pruefstand";
import { deutsch, mathe } from "./testhilfen";

const ORIGINAL = mathe("m-2011-01", "M1");
const GENERIERT = deutsch("d-gen-01", "D2", { quelle: { art: "generiert" }, geprueft: false });

function ablage(inhalt?: string) {
  const daten = new Map<string, string>();
  if (inhalt !== undefined) daten.set(SCHLUESSEL_PRUEFSTAND, inhalt);
  return {
    getItem: (schluessel: string) => daten.get(schluessel) ?? null,
    setItem: (schluessel: string, wert: string) => void daten.set(schluessel, wert),
  };
}

const LEER = leererPruefstand();

describe("Freigabe", () => {
  test("ohne Eintrag gilt, was in der Aufgabe steht", () => {
    expect(istFrei(ORIGINAL, LEER)).toBe(true);
    expect(istFrei(GENERIERT, LEER)).toBe(false);
  });

  test("sperren nimmt eine Aufgabe aus dem Pool, freigeben nimmt sie auf", () => {
    const stand = setzeStatus(setzeStatus(LEER, LEER, "m-2011-01", "gesperrt"), LEER, "d-gen-01", "frei");
    expect(istFrei(ORIGINAL, stand)).toBe(false);
    expect(istFrei(GENERIERT, stand)).toBe(true);
  });

  test("der bisherige Stand bleibt unverändert", () => {
    const vorher = leererPruefstand();
    setzeStatus(vorher, LEER, "m-2011-01", "gesperrt");
    expect(vorher).toEqual(leererPruefstand());
  });

  test("der Status bleibt beim Ändern der Notiz erhalten und umgekehrt", () => {
    const gesperrt = setzeStatus(LEER, LEER, "m-2011-01", "gesperrt");
    const mitNotiz = setzeNotiz(gesperrt, LEER, "m-2011-01", "Lösung prüfen");
    expect(mitNotiz.aufgaben["m-2011-01"]).toEqual({ status: "gesperrt", notiz: "Lösung prüfen" });
    expect(setzeStatus(mitNotiz, LEER, "m-2011-01", "frei").aufgaben["m-2011-01"]).toEqual({
      status: "frei",
      notiz: "Lösung prüfen",
    });
  });

  test("eine Notiz ändert nichts an der Freigabe", () => {
    expect(istFrei(GENERIERT, setzeNotiz(LEER, LEER, "d-gen-01", "noch ansehen"))).toBe(false);
  });
});

describe("Pool", () => {
  test("wendeAn setzt geprueft nach dem Prüfstand", () => {
    const stand = setzeStatus(setzeStatus(LEER, LEER, "m-2011-01", "gesperrt"), LEER, "d-gen-01", "frei");
    const pool = wendeAn([ORIGINAL, GENERIERT], stand);
    expect(pool.map((a) => [a.id, a.geprueft])).toEqual([
      ["m-2011-01", false],
      ["d-gen-01", true],
    ]);
  });

  test("ohne Einträge bleiben die Aufgaben dieselben Objekte", () => {
    const pool = wendeAn([ORIGINAL, GENERIERT], LEER);
    expect(pool[0]).toBe(ORIGINAL);
    expect(pool[1]).toBe(GENERIERT);
  });
});

describe("Stand aus dem Repository und Stand auf dem Gerät", () => {
  const repo = setzeNotiz(setzeStatus(LEER, LEER, "d-gen-01", "frei"), LEER, "d-gen-01", "im Januar geprüft");

  test("der Stand auf dem Gerät geht vor", () => {
    const lokal = setzeStatus(LEER, repo, "d-gen-01", "gesperrt");
    expect(istFrei(GENERIERT, verbinde(repo, lokal))).toBe(false);
  });

  test("eine Änderung auf dem Gerät übernimmt, was im Repository zur Aufgabe steht", () => {
    const lokal = setzeStatus(LEER, repo, "d-gen-01", "gesperrt");
    expect(lokal.aufgaben["d-gen-01"]).toEqual({ status: "gesperrt", notiz: "im Januar geprüft" });
  });

  test("eine Notiz aus dem Repository lässt sich auf dem Gerät löschen", () => {
    const lokal = setzeNotiz(LEER, repo, "d-gen-01", "  ");
    expect(verbinde(repo, lokal).aufgaben["d-gen-01"]).toEqual({ status: "frei" });
  });

  test("Einträge, die nur im Repository stehen, gelten weiter", () => {
    const lokal = setzeNotiz(LEER, repo, "m-2011-01", "Notiz");
    const beide = verbinde(repo, lokal);
    expect(istFrei(GENERIERT, beide)).toBe(true);
    expect(beide.aufgaben["m-2011-01"]).toEqual({ notiz: "Notiz" });
    expect(Object.keys(lokal.aufgaben)).toEqual(["m-2011-01"]);
  });
});

describe("Bereinigen für den Export", () => {
  test("ein Status, der der Aufgabe entspricht, fällt weg", () => {
    const stand = setzeStatus(setzeStatus(LEER, LEER, "m-2011-01", "frei"), LEER, "d-gen-01", "frei");
    expect(bereinige(stand, [ORIGINAL, GENERIERT]).aufgaben).toEqual({ "d-gen-01": { status: "frei" } });
  });

  test("eine Notiz bleibt, auch wenn der Status wegfällt", () => {
    const stand = setzeNotiz(setzeStatus(LEER, LEER, "m-2011-01", "frei"), LEER, "m-2011-01", "Tippfehler");
    expect(bereinige(stand, [ORIGINAL]).aufgaben).toEqual({ "m-2011-01": { notiz: "Tippfehler" } });
  });

  test("leere Einträge fallen weg", () => {
    const stand = setzeNotiz(setzeNotiz(LEER, LEER, "m-2011-01", "x"), LEER, "m-2011-01", "");
    expect(stand.aufgaben).toEqual({ "m-2011-01": {} });
    expect(bereinige(stand, [ORIGINAL])).toEqual(LEER);
  });

  test("Einträge zu Aufgaben, die dieser Stand der App nicht kennt, bleiben", () => {
    const stand = setzeStatus(LEER, LEER, "d-gen-99", "frei");
    expect(bereinige(stand, [ORIGINAL]).aufgaben).toEqual({ "d-gen-99": { status: "frei" } });
  });
});

describe("Speicher", () => {
  test("ohne gespeicherten Stand ist der Prüfstand leer", () => {
    expect(ladePruefstand(ablage())).toEqual(leererPruefstand());
  });

  test("ein gespeicherter Stand kommt unverändert zurück", () => {
    const speicher = ablage();
    const stand = setzeNotiz(setzeStatus(LEER, LEER, "m-2011-01", "gesperrt"), LEER, "m-2011-01", "falsch abgetippt");
    expect(speicherePruefstand(speicher, stand)).toBe(true);
    expect(ladePruefstand(speicher)).toEqual(stand);
  });

  test("ein unlesbarer Stand zählt als leer", () => {
    expect(ladePruefstand(ablage("kein JSON"))).toEqual(leererPruefstand());
    expect(ladePruefstand(ablage('{"version":1,"aufgaben":{"x":{"status":"vielleicht"}}}'))).toEqual(
      leererPruefstand(),
    );
  });

  test("ein voller Speicher meldet den Fehler", () => {
    const voll = {
      getItem: () => null,
      setItem: () => {
        throw new Error("voll");
      },
    };
    expect(speicherePruefstand(voll, leererPruefstand())).toBe(false);
  });
});

describe("Export", () => {
  test("die Datei ist lesbares JSON mit sortierten Aufgaben", () => {
    const stand = setzeStatus(setzeStatus(LEER, LEER, "m-2011-01", "gesperrt"), LEER, "d-gen-01", "frei");
    const text = alsDatei(stand);
    expect(JSON.parse(text)).toEqual(stand);
    expect(text.indexOf("d-gen-01")).toBeLessThan(text.indexOf("m-2011-01"));
    expect(text.endsWith("\n")).toBe(true);
  });
});
