import type { Serie } from "../modell/typen";
import { kalenderwoche, plusTage } from "./datum";

export type Serienstand = Serie & {
  /** Verpasste Tage, die ein Joker überbrückt hat. */
  ueberbrueckt: string[];
};

/**
 * Tage in Folge bis heute. Pro Kalenderwoche überbrückt ein Joker einen verpassten Tag:
 * Die Serie bleibt erhalten, der Tag zählt aber nicht mit. Ist heute noch nicht geübt,
 * bleibt die Serie von gestern stehen.
 */
export function berechneSerie(
  tage: Record<string, { erledigt: boolean }>,
  heute: string,
): Serienstand {
  const erledigt = Object.keys(tage)
    .filter((tag) => tage[tag]?.erledigt && tag <= heute)
    .sort();
  const stand: Serienstand = { aktuell: 0, laengste: 0, jokerWoche: null, ueberbrueckt: [] };
  const erster = erledigt[0];
  if (erster === undefined) return stand;

  const geuebt = new Set(erledigt);
  for (let tag = erster; tag <= heute; tag = plusTage(tag, 1)) {
    if (geuebt.has(tag)) {
      stand.aktuell += 1;
      stand.laengste = Math.max(stand.laengste, stand.aktuell);
    } else if (tag < heute && stand.aktuell > 0) {
      const woche = kalenderwoche(tag);
      if (stand.jokerWoche === woche) {
        stand.aktuell = 0;
      } else {
        stand.jokerWoche = woche;
        stand.ueberbrueckt.push(tag);
      }
    }
  }
  return stand;
}
