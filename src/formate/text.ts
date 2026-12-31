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

// Ob ein Satz mit Punkt, Ausrufezeichen oder ohne Zeichen endet, spielt keine Rolle.
const genau = (text: string) => normalisiere(text).replace(/[.!?]+$/, "").trimEnd();
const ohneGrossKlein = (text: string) => genau(text).toLowerCase();

/** Wie viele weitere richtige Formen neben der Musterlösung gezeigt werden. */
const MAX_WEITERE = 4;

/**
 * Ob die Antwort unter den bisherigen Antworten derselben Gruppe schon vorkommt.
 * Dasselbe Wort zählt in einer Gruppe nur einmal.
 */
export function schonGenannt(antwort: string, bisherige: string[]): boolean {
  const eingabe = ohneGrossKlein(antwort);
  return bisherige.some((bisher) => ohneGrossKlein(bisher) === eingabe);
}

export const textListe: FormatDef<"text_liste"> = {
  leer: () => "",
  vollstaendig: (_item, antwort) => antwort.trim() !== "",
  pruefe: (item, antwort) => {
    const richtige = [item.loesung, ...(item.akzeptiert ?? [])];
    const tolerierte = item.toleriert ?? [];
    const falsche = item.falsch ?? [];
    const toleriertHinweis = `Das wird toleriert. Die Musterlösung ist «${item.loesung}».`;

    const schluessel = item.grossKlein === "ignorieren" ? ohneGrossKlein : genau;

    const eingabe = schluessel(antwort);
    if (richtige.some((r) => schluessel(r) === eingabe)) return { bewertung: "richtig" };
    if (tolerierte.some((t) => schluessel(t) === eingabe)) {
      return { bewertung: "richtig", hinweis: toleriertHinweis };
    }

    // Im Korrekturschema genannte Antworten behalten ihre Bewertung, auch wenn nur die
    // Grossschreibung abweicht.
    const klein = ohneGrossKlein(antwort);
    const teilpunkte = item.teilweise?.find((t) => ohneGrossKlein(t.antwort) === klein);
    if (teilpunkte) return { bewertung: "teilweise", hinweis: teilpunkte.hinweis };
    const genannt = falsche.find((f) => ohneGrossKlein(f.antwort) === klein);
    if (genannt) return { bewertung: "falsch", hinweis: genannt.hinweis };

    if ([...richtige, ...tolerierte].some((r) => ohneGrossKlein(r) === klein)) {
      return { bewertung: "teilweise", hinweis: "Achte auf die Gross- und Kleinschreibung." };
    }
    return { bewertung: "offen" };
  },
  muster: (item) => item.loesung,
  loesungstext: (item) => {
    const weitere = item.akzeptiert ?? [];
    if (weitere.length === 0) return item.loesung;
    const gezeigt = weitere.slice(0, MAX_WEITERE).join(", ");
    return `${item.loesung} (auch: ${gezeigt}${weitere.length > MAX_WEITERE ? " …" : ""})`;
  },
};

export const selbstkontrolle: FormatDef<"selbstkontrolle"> = {
  leer: () => null,
  vollstaendig: () => true,
  pruefe: () => ({ bewertung: "offen" }),
  muster: () => null,
  loesungstext: (item) => item.loesung,
};
