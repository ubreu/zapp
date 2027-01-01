/** Zufallszahlen mit fester Saat: Dieselbe Saat liefert immer dieselbe Aufgabe. */
export type Zufall = {
  /** Ganze Zahl von `min` bis `max`, beide eingeschlossen, in Schritten von `schritt`. */
  ganz(min: number, max: number, schritt?: number): number;
  aus<T>(liste: readonly T[]): T;
  mische<T>(liste: readonly T[]): T[];
  /**
   * Wiederholt `versuch`, bis er einen Wert liefert. So setzt eine Vorlage ihre
   * Randbedingungen durch: Zahlen ziehen, prüfen, bei Bedarf `null` zurückgeben.
   */
  suche<T>(versuch: () => T | null): T;
};

const MAX_VERSUCHE = 5000;

/** FNV-1a, damit auch Texte wie "m-2011-04#2" als Saat dienen. */
function streuwert(text: string): number {
  let wert = 2166136261;
  for (let i = 0; i < text.length; i++) {
    wert = Math.imul(wert ^ text.charCodeAt(i), 16777619);
  }
  return wert >>> 0;
}

export function zufall(saat: number | string): Zufall {
  let zustand = typeof saat === "number" ? saat >>> 0 : streuwert(saat);

  // mulberry32
  const naechste = (): number => {
    zustand = (zustand + 0x6d2b79f5) >>> 0;
    let t = zustand;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const ganz = (min: number, max: number, schritt = 1): number => {
    const anzahl = Math.floor((max - min) / schritt) + 1;
    return min + Math.floor(naechste() * anzahl) * schritt;
  };

  return {
    ganz,
    aus<T>(liste: readonly T[]): T {
      const wert = liste[ganz(0, liste.length - 1)];
      if (wert === undefined) throw new Error("Aus einer leeren Liste lässt sich nichts wählen.");
      return wert;
    },
    mische<T>(liste: readonly T[]): T[] {
      const kopie = [...liste];
      for (let i = kopie.length - 1; i > 0; i--) {
        const j = ganz(0, i);
        [kopie[i], kopie[j]] = [kopie[j] as T, kopie[i] as T];
      }
      return kopie;
    },
    suche<T>(versuch: () => T | null): T {
      for (let i = 0; i < MAX_VERSUCHE; i++) {
        const wert = versuch();
        if (wert !== null) return wert;
      }
      throw new Error(`Die Randbedingungen liessen sich in ${MAX_VERSUCHE} Versuchen nicht erfüllen.`);
    },
  };
}
