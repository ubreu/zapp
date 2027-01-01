import type { Bewertung, Lernstand } from "../modell/typen";
import { plusTage } from "./datum";

/** Tage bis zur nächsten Wiederholung, pro Fach (Spezifikation, Abschnitt 5). */
export const ABSTAENDE = [1, 3, 7, 14];

/** Ab diesem Fach gilt eine Aufgabe als sicher gelöst. */
export const SICHER_AB_FACH = 3;

/**
 * Der Stand nach einem Versuch. Jede Aufgabe beginnt im Fach 1. Richtig rückt ein Fach vor,
 * falsch geht zurück ins erste Fach, teilweise bleibt im Fach.
 *
 * Eine neue Aufgabe, die auf Anhieb richtig ist, gilt als sicher und überspringt die frühen
 * Fächer. So bleiben die wenigen Wiederholungen pro Tag für das, was noch nicht sitzt.
 */
export function nachVersuch(
  stand: Lernstand | undefined,
  bewertung: Bewertung,
  heute: string,
): Lernstand {
  const bisher = stand?.fach ?? 1;
  const fach =
    bewertung === "richtig"
      ? stand === undefined
        ? SICHER_AB_FACH
        : Math.min(bisher + 1, ABSTAENDE.length)
      : bewertung === "falsch"
        ? 1
        : bisher;
  return {
    fach,
    faelligAm: plusTage(heute, ABSTAENDE[fach - 1] ?? 1),
    versuche: [...(stand?.versuche ?? []), { datum: heute, bewertung }],
  };
}

export function istFaellig(stand: Lernstand, heute: string): boolean {
  return stand.faelligAm <= heute;
}
