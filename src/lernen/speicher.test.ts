import { describe, expect, test } from "vitest";
import { leererFortschritt } from "./fortschritt";
import { SCHLUESSEL, SCHLUESSEL_DEFEKT, ladeFortschritt, speichereFortschritt } from "./speicher";
import { beginneTag, merkeItem, schliesseUebung } from "./tag";
import { deutsch, mathe } from "./testhilfen";
import { bildeUebungen } from "./uebungen";

function speicher(inhalt: Record<string, string> = {}) {
  const daten = new Map(Object.entries(inhalt));
  return {
    daten,
    getItem: (schluessel: string) => daten.get(schluessel) ?? null,
    setItem: (schluessel: string, wert: string) => void daten.set(schluessel, wert),
  };
}

const UEBUNGEN = bildeUebungen([mathe("p-1", "M4"), mathe("k-1", "M1"), deutsch("s-1", "D1")]);

function gefuellt() {
  let stand = beginneTag(leererFortschritt(), UEBUNGEN, "2027-01-06");
  stand = schliesseUebung(stand, "2027-01-06", "p-1", { a: "richtig" }, "ja");
  return merkeItem(stand, "2027-01-06", "s-1", "a", "falsch", 0);
}

describe("Speicherung", () => {
  test("ohne gespeicherten Stand beginnt der Fortschritt leer", () => {
    expect(ladeFortschritt(speicher())).toEqual(leererFortschritt());
  });

  test("ein gespeicherter Stand kommt unverändert zurück", () => {
    const ablage = speicher();
    speichereFortschritt(ablage, gefuellt());
    expect(ladeFortschritt(ablage)).toEqual(gefuellt());
  });

  test("der Stand liegt unter einem einzigen Schlüssel", () => {
    const ablage = speicher();
    speichereFortschritt(ablage, gefuellt());
    expect([...ablage.daten.keys()]).toEqual([SCHLUESSEL]);
  });

  test("ein unlesbarer Stand wird beiseitegelegt und der Fortschritt beginnt leer", () => {
    const ablage = speicher({ [SCHLUESSEL]: "{kein json" });
    expect(ladeFortschritt(ablage)).toEqual(leererFortschritt());
    expect(ablage.daten.get(SCHLUESSEL_DEFEKT)).toBe("{kein json");
  });

  test("ein Stand mit falscher Form wird beiseitegelegt", () => {
    const kaputt = JSON.stringify({ ...gefuellt(), sterne: { "2027-01-06": 7 } });
    const ablage = speicher({ [SCHLUESSEL]: kaputt });
    expect(ladeFortschritt(ablage)).toEqual(leererFortschritt());
    expect(ablage.daten.get(SCHLUESSEL_DEFEKT)).toBe(kaputt);
  });

  test("ein Stand einer neueren Version wird nicht überschrieben", () => {
    const neuer = JSON.stringify({ ...gefuellt(), version: 99 });
    const ablage = speicher({ [SCHLUESSEL]: neuer });
    ladeFortschritt(ablage);
    expect(ablage.daten.get(SCHLUESSEL_DEFEKT)).toBe(neuer);
  });

  test("meldet, wenn das Speichern scheitert", () => {
    const voll = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(speichereFortschritt(voll, gefuellt())).toBe(false);
    expect(speichereFortschritt(speicher(), gefuellt())).toBe(true);
  });
});
