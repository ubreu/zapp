import type { FormatDef } from "./format";
import { parseGanz } from "./zahlen";

export const uhrzeit: FormatDef<"uhrzeit"> = {
  leer: () => ({ h: "", min: "" }),
  vollstaendig: (_item, antwort) =>
    parseGanz(antwort.h) !== null && parseGanz(antwort.min) !== null,
  pruefe: (item, antwort) => {
    const h = parseGanz(antwort.h);
    const min = parseGanz(antwort.min);
    if (h === null || min === null) return { bewertung: "falsch" };
    if (h > 23 || min > 59) {
      return { bewertung: "falsch", hinweis: "Diese Uhrzeit gibt es nicht." };
    }
    return { bewertung: h === item.loesung.h && min === item.loesung.min ? "richtig" : "falsch" };
  },
  muster: (item) => ({ h: String(item.loesung.h), min: String(item.loesung.min) }),
  loesungstext: ({ loesung }) => `${loesung.h}:${String(loesung.min).padStart(2, "0")} Uhr`,
};

function oderNull(text: string): number | null {
  return text.trim() === "" ? 0 : parseGanz(text);
}

export const dauer: FormatDef<"dauer"> = {
  leer: () => ({ h: "", min: "" }),
  vollstaendig: (_item, antwort) => {
    const felder = [antwort.h, antwort.min].filter((f) => f.trim() !== "");
    return felder.length > 0 && felder.every((f) => parseGanz(f) !== null);
  },
  pruefe: (item, antwort) => {
    const h = oderNull(antwort.h);
    const min = oderNull(antwort.min);
    if (h === null || min === null) return { bewertung: "falsch" };
    if (h * 60 + min !== item.loesung.h * 60 + item.loesung.min) return { bewertung: "falsch" };
    if (min > 59) {
      return {
        bewertung: "teilweise",
        hinweis: "Die Dauer stimmt, ist aber nicht fertig umgewandelt: 60 min = 1 h.",
      };
    }
    return { bewertung: "richtig" };
  },
  muster: (item) => ({ h: String(item.loesung.h), min: String(item.loesung.min) }),
  loesungstext: ({ loesung }) => {
    if (loesung.h === 0) return `${loesung.min} min`;
    if (loesung.min === 0) return `${loesung.h} h`;
    return `${loesung.h} h ${loesung.min} min`;
  },
};
