import type { AntwortTypen, Format, ItemVon, Pruefergebnis } from "../modell/typen";

/** Die Logik eines Antwortformats, ohne Oberfläche. */
export type FormatDef<F extends Format> = {
  /** Antwort vor der ersten Eingabe. */
  leer: (item: ItemVon<F>) => AntwortTypen[F];
  /** Kann die Antwort geprüft werden? Steuert den Knopf "Prüfen". */
  vollstaendig: (item: ItemVon<F>, antwort: AntwortTypen[F]) => boolean;
  pruefe: (item: ItemVon<F>, antwort: AntwortTypen[F]) => Pruefergebnis;
  /** Die offizielle Lösung als Antwort. Sie muss "richtig" ergeben (ausser bei Selbstkontrolle). */
  muster: (item: ItemVon<F>) => AntwortTypen[F];
  /** Die Lösung zum Anzeigen, in der Schreibweise der Aufgabentexte. */
  loesungstext: (item: ItemVon<F>) => string;
};

/** Bewertung, wenn eine Antwort aus mehreren gleichwertigen Teilen besteht. */
export function bewerteAnteil(richtige: number, total: number): "richtig" | "teilweise" | "falsch" {
  if (richtige === total) return "richtig";
  if (richtige > 0 && richtige * 2 >= total) return "teilweise";
  return "falsch";
}
