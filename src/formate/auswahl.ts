import { bewerteAnteil, type FormatDef } from "./format";

export const auswahl: FormatDef<"auswahl"> = {
  leer: () => null,
  vollstaendig: (_item, antwort) => antwort !== null,
  pruefe: (item, antwort) => ({ bewertung: antwort === item.loesung ? "richtig" : "falsch" }),
  muster: (item) => item.loesung,
  loesungstext: (item) => item.optionen[item.loesung] ?? "",
};

export const zuordnung: FormatDef<"zuordnung"> = {
  leer: (item) => item.elemente.map(() => null),
  vollstaendig: (item, antwort) => item.elemente.every((_element, i) => antwort[i] != null),
  pruefe: (item, antwort) => {
    const falsche = item.elemente.filter((_element, i) => antwort[i] !== item.loesung[i]);
    const bewertung = bewerteAnteil(item.elemente.length - falsche.length, item.elemente.length);
    if (bewertung === "richtig") return { bewertung };
    return {
      bewertung,
      hinweis: `Noch nicht richtig: ${falsche.map((element) => `«${element}»`).join(", ")}.`,
    };
  },
  muster: (item) => [...item.loesung],
  loesungstext: (item) =>
    item.elemente.map((element, i) => `${element}: ${item.loesung[i] ?? ""}`).join(", "),
};
