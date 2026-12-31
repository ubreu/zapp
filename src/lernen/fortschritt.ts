import type { Fortschritt } from "../modell/typen";

export const VERSION = 1;

export function leererFortschritt(): Fortschritt {
  return {
    version: VERSION,
    aufgaben: {},
    tage: {},
    serie: { aktuell: 0, laengste: 0, jokerWoche: null },
    sterne: {},
    abzeichen: {},
    abzeichenNeu: [],
    elternBelohnungen: {},
  };
}
