import type {
  AntwortTypen,
  Bewertung,
  Format,
  Fortschritt,
  Selbsturteil,
  Tagesstand,
} from "../modell/typen";
import { erreichteAbzeichen } from "./abzeichen";
import { planeTag } from "./auswahl";
import { nachVersuch } from "./leitner";
import { berechneSerie } from "./serie";
import { gesamtbewertung, sterneFuer } from "./sterne";
import type { Uebung } from "./uebungen";

// Der Ablauf eines Tages als Übergänge von einem Fortschritt zum nächsten.
// Keine Funktion verändert ihren Eingang.

/** Legt die Tageseinheit für heute an. Ein begonnener Tag behält seinen Plan. */
export function beginneTag(fortschritt: Fortschritt, uebungen: Uebung[], heute: string): Fortschritt {
  const bisher = fortschritt.tage[heute];
  if (bisher) {
    const plan = bisher.plan.filter((id) => uebungen.some((uebung) => uebung.id === id));
    if (plan.length === bisher.plan.length) return fortschritt;
    return mitTag(fortschritt, heute, schliesseTag({ ...bisher, plan }));
  }
  const tag: Tagesstand = {
    erledigt: false,
    ...planeTag(uebungen, fortschritt, heute),
    ergebnis: {},
    weg: {},
  };
  return { ...fortschritt, tage: { ...fortschritt.tage, [heute]: tag } };
}

/** Die Aufgabe, an der die Tageseinheit steht, mit ihrer Stelle im Plan. */
export function aktuelleUebung(
  fortschritt: Fortschritt,
  uebungen: Uebung[],
  heute: string,
): { uebung: Uebung; stelle: number } | null {
  const tag = fortschritt.tage[heute];
  if (!tag || tag.erledigt) return null;
  const stelle = tag.plan.findIndex((id) => tag.ergebnis[id] === undefined);
  const uebung = uebungen.find((kandidat) => kandidat.id === tag.plan[stelle]);
  return uebung ? { uebung, stelle } : null;
}

/** Hält die Antwort auf ein Item fest, damit die Aufgabe nach einem Unterbruch weitergeht. */
export function merkeItem(
  fortschritt: Fortschritt,
  heute: string,
  uebungId: string,
  itemId: string,
  bewertung: Bewertung,
  antwort: AntwortTypen[Format],
): Fortschritt {
  const tag = fortschritt.tage[heute];
  if (!tag) return fortschritt;
  const bisher = tag.laufend?.uebung === uebungId ? tag.laufend : undefined;
  const laufend = {
    uebung: uebungId,
    ergebnisse: { ...bisher?.ergebnisse, [itemId]: bewertung },
    antworten: { ...bisher?.antworten, [itemId]: antwort },
  };
  return { ...fortschritt, tage: { ...fortschritt.tage, [heute]: { ...tag, laufend } } };
}

function schliesseTag(tag: Tagesstand): Tagesstand {
  const erledigt = tag.plan.length > 0 && tag.plan.every((id) => tag.ergebnis[id] !== undefined);
  return { ...tag, erledigt };
}

/** Setzt den Tag ein und führt Sterne, Serie und Abzeichen nach, sobald er erledigt ist. */
function mitTag(fortschritt: Fortschritt, heute: string, tag: Tagesstand): Fortschritt {
  const tage = { ...fortschritt.tage, [heute]: tag };
  if (!tag.erledigt) return { ...fortschritt, tage };

  const { aktuell, laengste, jokerWoche } = berechneSerie(tage, heute);
  const serie = { aktuell, laengste, jokerWoche };
  const neue = erreichteAbzeichen(serie).filter((id) => fortschritt.abzeichen[id] === undefined);
  return {
    ...fortschritt,
    tage,
    serie,
    sterne: { ...fortschritt.sterne, [heute]: sterneFuer(tag) },
    abzeichen: { ...fortschritt.abzeichen, ...Object.fromEntries(neue.map((id) => [id, heute])) },
    abzeichenNeu: [...fortschritt.abzeichenNeu, ...neue],
  };
}

/**
 * Schliesst eine Aufgabe ab: Der Lernstand rückt nach den Bewertungen ihrer Items vor oder
 * zurück. Gehört sie zur Tageseinheit, zählt sie für den Tag. Aufgaben aus "Weiter üben"
 * zählen nur für den Lernstand.
 */
export function schliesseUebung(
  fortschritt: Fortschritt,
  heute: string,
  uebungId: string,
  ergebnisse: Record<string, Bewertung>,
  weg?: Selbsturteil,
): Fortschritt {
  const bewertung = gesamtbewertung(Object.values(ergebnisse));
  const mitLernstand: Fortschritt = {
    ...fortschritt,
    aufgaben: {
      ...fortschritt.aufgaben,
      [uebungId]: nachVersuch(fortschritt.aufgaben[uebungId], bewertung, heute),
    },
  };

  const tag = fortschritt.tage[heute];
  if (!tag || tag.erledigt || !tag.plan.includes(uebungId)) return mitLernstand;

  const { laufend: _laufend, ...rest } = tag;
  return mitTag(
    mitLernstand,
    heute,
    schliesseTag({
      ...rest,
      ergebnis: { ...tag.ergebnis, [uebungId]: bewertung },
      weg: weg === undefined ? tag.weg : { ...tag.weg, [uebungId]: weg },
    }),
  );
}

/** Wie viele Aufgaben heute ausserhalb der Tageseinheit gelöst wurden. */
export function zusatzHeute(fortschritt: Fortschritt, heute: string): number {
  const plan = fortschritt.tage[heute]?.plan ?? [];
  return Object.entries(fortschritt.aufgaben).filter(
    ([id, stand]) => !plan.includes(id) && stand.versuche.some((versuch) => versuch.datum === heute),
  ).length;
}

/** Nach dem Einblenden gelten neue Abzeichen als gezeigt. */
export function abzeichenGezeigt(fortschritt: Fortschritt): Fortschritt {
  return fortschritt.abzeichenNeu.length === 0 ? fortschritt : { ...fortschritt, abzeichenNeu: [] };
}
