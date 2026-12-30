import type { FormatDef } from "./format";
import { parseGanz } from "./zahlen";

export const bruch: FormatDef<"bruch"> = {
  leer: () => ({ zaehler: "", nenner: "" }),
  vollstaendig: (_item, antwort) =>
    parseGanz(antwort.zaehler) !== null && parseGanz(antwort.nenner) !== null,
  pruefe: (item, antwort) => {
    const zaehler = parseGanz(antwort.zaehler);
    const nenner = parseGanz(antwort.nenner);
    const soll = item.loesung;
    if (zaehler === null || nenner === null) return { bewertung: "falsch" };
    if (nenner === 0) return { bewertung: "falsch", hinweis: "Der Nenner darf nicht 0 sein." };
    if (zaehler * soll.nenner !== soll.zaehler * nenner) return { bewertung: "falsch" };
    if (zaehler !== soll.zaehler) {
      return {
        bewertung: "teilweise",
        hinweis: "Der Wert stimmt. Kürze den Bruch so weit wie möglich.",
      };
    }
    return { bewertung: "richtig" };
  },
  muster: (item) => ({ zaehler: String(item.loesung.zaehler), nenner: String(item.loesung.nenner) }),
  loesungstext: (item) => `{{bruch ${item.loesung.zaehler} ${item.loesung.nenner}}}`,
};
