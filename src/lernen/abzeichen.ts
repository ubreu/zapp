import type { Serie } from "../modell/typen";

export type Abzeichen = {
  id: string;
  name: string;
  /** Was das Kind dafür tun muss, als Aufforderung. */
  bedingung: string;
  /** Tage in Folge. */
  schwelle: number;
};

/** Die Serien-Abzeichen. Die übrigen Gruppen folgen in Etappe 6. */
export const ABZEICHEN: Abzeichen[] = [3, 5, 10, 20, 30, 50].map((tage) => ({
  id: `serie-${tage}`,
  name: `${tage} Tage in Folge`,
  bedingung: `Übe ${tage} Tage in Folge.`,
  schwelle: tage,
}));

export function erreichteAbzeichen(serie: Serie): string[] {
  return ABZEICHEN.filter((abzeichen) => serie.aktuell >= abzeichen.schwelle).map((a) => a.id);
}
