import type { Aufgabe } from "../modell/typen";

/** Schritte einer Teilaufgabe beginnen im Lösungsweg mit ihrem Buchstaben: "a) …". */
/** "a) " oder, bei geteilten Teilaufgaben, "a1) " am Anfang eines Schritts. */
const KENNUNG = /^([a-z]\d?)\)\s+/;

/**
 * Der eine Tipp zu einer Mathe-Frage: der erste Schritt ihres Lösungswegs. Mehr Hilfe
 * gibt es nicht. Wäre der erste Schritt schon der ganze Weg, gibt es keinen Tipp.
 */
export function tippFuer(aufgabe: Aufgabe, itemId: string): string | null {
  if (aufgabe.fach !== "mathe") return null;
  const gekennzeichnet = aufgabe.loesungsweg.some((schritt) => KENNUNG.test(schritt));
  const schritte = gekennzeichnet
    ? aufgabe.loesungsweg
        .filter((schritt) => KENNUNG.exec(schritt)?.[1] === itemId)
        .map((schritt) => schritt.replace(KENNUNG, ""))
    : aufgabe.loesungsweg;
  return schritte.length > 1 ? (schritte[0] ?? null) : null;
}
