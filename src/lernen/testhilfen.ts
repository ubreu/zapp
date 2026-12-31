import type { Aufgabe, Bewertung, Fortschritt, Item, Lernstand } from "../modell/typen";
import { leererFortschritt } from "./fortschritt";

// Bausteine für Tests. Nicht Teil der App.

export function auswahlItem(id: string): Item {
  return { id, format: "auswahl", optionen: ["falsch", "richtig"], loesung: 1 };
}

export function items(anzahl: number): Item[] {
  return Array.from({ length: anzahl }, (_, i) => auswahlItem(String.fromCharCode(97 + i)));
}

export function mathe(id: string, thema: string, teil: Partial<Aufgabe> = {}): Aufgabe {
  return {
    id,
    fach: "mathe",
    thema,
    quelle: { art: "original", jahr: 2011, nummer: "1" },
    umfang: "pruefung",
    schwierigkeit: 2,
    text: `Aufgabe ${id}`,
    items: [{ id: "a", format: "zahl", loesung: 7 }],
    loesungsweg: ["3 + 4 = 7"],
    geprueft: true,
    ...teil,
  };
}

export function deutsch(id: string, thema: string, teil: Partial<Aufgabe> = {}): Aufgabe {
  return {
    id,
    fach: "deutsch",
    thema,
    quelle: { art: "original", jahr: 2011, nummer: "1" },
    umfang: "set",
    schwierigkeit: 2,
    text: `Set ${id}`,
    items: items(3),
    loesungsweg: ["Regel"],
    geprueft: true,
    ...teil,
  };
}

export function stand(fach: number, faelligAm: string, letzte: Bewertung = "richtig"): Lernstand {
  return { fach, faelligAm, versuche: [{ datum: "2027-01-01", bewertung: letzte }] };
}

export function fortschritt(teil: Partial<Fortschritt> = {}): Fortschritt {
  return { ...leererFortschritt(), ...teil };
}
