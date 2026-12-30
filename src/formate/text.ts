import type { FormatDef } from "./format";

/** Gleicht Schreibweisen an, die beim Vergleich keine Rolle spielen. */
export function normalisiere(text: string): string {
  return text
    .normalize("NFC")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/ß/g, "ss")
    .replace(/[’`´]/g, "'");
}

export const textListe: FormatDef<"text_liste"> = {
  leer: () => "",
  vollstaendig: (_item, antwort) => antwort.trim() !== "",
  pruefe: (item, antwort) => {
    const richtige = [item.loesung, ...(item.akzeptiert ?? [])];
    const tolerierte = item.toleriert ?? [];
    const falsche = item.falsch ?? [];
    const toleriertHinweis = `Das wird toleriert. Die Musterlösung ist «${item.loesung}».`;

    const genau = (text: string) => normalisiere(text);
    const ohneGrossKlein = (text: string) => normalisiere(text).toLowerCase();
    const schluessel = item.grossKlein === "ignorieren" ? ohneGrossKlein : genau;

    const eingabe = schluessel(antwort);
    if (richtige.some((r) => schluessel(r) === eingabe)) return { bewertung: "richtig" };
    if (tolerierte.some((t) => schluessel(t) === eingabe)) {
      return { bewertung: "richtig", hinweis: toleriertHinweis };
    }

    // Als falsch genannte Antworten bleiben falsch, auch wenn nur die Grossschreibung abweicht.
    const klein = ohneGrossKlein(antwort);
    const genannt = falsche.find((f) => ohneGrossKlein(f.antwort) === klein);
    if (genannt) return { bewertung: "falsch", hinweis: genannt.hinweis };

    if ([...richtige, ...tolerierte].some((r) => ohneGrossKlein(r) === klein)) {
      return { bewertung: "teilweise", hinweis: "Achte auf die Gross- und Kleinschreibung." };
    }
    return { bewertung: "offen" };
  },
  muster: (item) => item.loesung,
  loesungstext: (item) =>
    item.akzeptiert?.length ? `${item.loesung} (auch: ${item.akzeptiert.join(", ")})` : item.loesung,
};

export const selbstkontrolle: FormatDef<"selbstkontrolle"> = {
  leer: () => null,
  vollstaendig: () => true,
  pruefe: () => ({ bewertung: "offen" }),
  muster: () => null,
  loesungstext: (item) => item.loesung,
};
