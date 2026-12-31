import { inBasis, istEinheit, vergleichbar } from "./einheiten";
import type { Groesse } from "../modell/typen";
import type { FormatDef } from "./format";
import { formatiereZahl, gleich, parseZahl } from "./zahlen";

/** Frankenbeträge mit Rappen stehen zweistellig da: 1.20 Fr. */
function zeige({ wert, einheit }: Groesse): string {
  const mitRappen = einheit === "Fr." && !Number.isInteger(wert);
  return `${formatiereZahl(wert, mitRappen ? 2 : undefined)} ${einheit}`;
}

export const groesse: FormatDef<"groesse"> = {
  leer: () => ({ wert: "", einheit: null }),
  vollstaendig: (_item, antwort) => parseZahl(antwort.wert) !== null && antwort.einheit !== null,
  pruefe: (item, antwort) => {
    const wert = parseZahl(antwort.wert);
    const { einheit } = antwort;
    if (wert === null || einheit === null || !istEinheit(einheit)) return { bewertung: "falsch" };
    const soll = item.loesung;
    if (
      vergleichbar(einheit, soll.einheit) &&
      gleich(inBasis(wert, einheit), inBasis(soll.wert, soll.einheit))
    ) {
      return { bewertung: "richtig" };
    }
    if (gleich(wert, soll.wert)) {
      return { bewertung: "falsch", hinweis: "Die Zahl stimmt. Prüfe die Einheit." };
    }
    return { bewertung: "falsch" };
  },
  muster: (item) => ({ wert: String(item.loesung.wert), einheit: item.loesung.einheit }),
  loesungstext: (item) => zeige(item.loesung),
};

export const zweiEinheiten: FormatDef<"zwei_einheiten"> = {
  leer: () => ({ gross: "", klein: "" }),
  vollstaendig: (_item, antwort) => {
    const felder = [antwort.gross, antwort.klein].filter((f) => f.trim() !== "");
    return felder.length > 0 && felder.every((f) => parseZahl(f) !== null);
  },
  pruefe: (item, antwort) => {
    const { gross: sollGross, klein: sollKlein } = item.loesung;
    const gross = antwort.gross.trim() === "" ? 0 : parseZahl(antwort.gross);
    const klein = antwort.klein.trim() === "" ? 0 : parseZahl(antwort.klein);
    if (gross === null || klein === null) return { bewertung: "falsch" };
    if (gleich(gross, sollGross.wert) && gleich(klein, sollKlein.wert)) {
      return { bewertung: "richtig" };
    }

    const summe = inBasis(gross, sollGross.einheit) + inBasis(klein, sollKlein.einheit);
    const sollSumme =
      inBasis(sollGross.wert, sollGross.einheit) + inBasis(sollKlein.wert, sollKlein.einheit);
    if (!gleich(summe, sollSumme)) return { bewertung: "falsch" };

    if (item.auchEinzeln && (gross === 0 || klein === 0)) {
      return {
        bewertung: "richtig",
        hinweis:
          `Das gilt in der Prüfung auch. Verlangt ist die Form ` +
          `«${zweiEinheiten.loesungstext(item)}».`,
      };
    }

    if (!Number.isInteger(gross)) {
      return {
        bewertung: "falsch",
        hinweis:
          `Verlangt ist das Ergebnis in ${sollGross.einheit} und ${sollKlein.einheit}: ` +
          `ganze ${sollGross.einheit} ins erste Feld, den Rest in ${sollKlein.einheit} ins zweite. ` +
          `Eine Dezimalzahl wie «${antwort.gross.trim()} ${sollGross.einheit}» gilt hier nicht.`,
      };
    }
    const faktor = inBasis(1, sollGross.einheit) / inBasis(1, sollKlein.einheit);
    return {
      bewertung: "teilweise",
      hinweis:
        `Der Wert stimmt, ist aber nicht fertig umgewandelt: ` +
        `1 ${sollGross.einheit} = ${formatiereZahl(faktor)} ${sollKlein.einheit}.`,
    };
  },
  muster: (item) => ({
    gross: String(item.loesung.gross.wert),
    klein: String(item.loesung.klein.wert),
  }),
  loesungstext: ({ loesung: { gross, klein } }) =>
    `${formatiereZahl(gross.wert)} ${gross.einheit} ${formatiereZahl(klein.wert)} ${klein.einheit}`,
};
