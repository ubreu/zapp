import type { Fach } from "./typen";

/** Kurze Namen der Themen (Spezifikation, Abschnitte 3 und 4). */
export const THEMEN: Record<string, string> = {
  M1: "Grössen und Einheiten",
  M2: "Brüche und Dezimalzahlen",
  M3: "Geschickt rechnen",
  M4: "Proportionalität",
  M5: "Geschwindigkeit, Weg, Zeit",
  M6: "Leistung und Zufluss",
  M7: "Textaufgaben",
  M8: "Zahlen und Ziffern",
  M9: "Muster und Folgen",
  M10: "Tabellen und Daten",
  M11: "Brüche am Zahlenstrahl",
  M12: "Geometrie",
  D1: "Wortarten",
  D2: "Verbformen bilden",
  D3: "Verbformen bestimmen",
  D4: "Zeitformen",
  D5: "Lückenwörter",
  D6: "Wortfamilien",
  D7: "Wortschatz",
  D8: "Richtige Variante",
  D9: "Satzzeichen",
  D10: "Satzglieder",
  D11: "Bezüge und Mehrdeutigkeit",
};

export const FAECHER: Record<Fach, string> = { mathe: "Mathematik", deutsch: "Deutsch" };

export function themaName(thema: string): string {
  return THEMEN[thema] ?? thema;
}
