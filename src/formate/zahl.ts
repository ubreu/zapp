import type { FormatDef } from "./format";
import { formatiereZahl, gleich, parseZahl } from "./zahlen";

export const zahl: FormatDef<"zahl"> = {
  leer: () => "",
  vollstaendig: (_item, antwort) => parseZahl(antwort) !== null,
  pruefe: (item, antwort) => {
    const wert = parseZahl(antwort);
    return { bewertung: wert !== null && gleich(wert, item.loesung) ? "richtig" : "falsch" };
  },
  muster: (item) => String(item.loesung),
  loesungstext: (item) => {
    const mitRappen = item.einheit === "Fr." && !Number.isInteger(item.loesung);
    const wert = formatiereZahl(item.loesung, mitRappen ? 2 : undefined);
    return item.einheit ? `${wert} ${item.einheit}` : wert;
  },
};
