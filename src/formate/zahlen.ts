/**
 * Liest eine eingetippte Zahl. Punkt und Komma gelten als Dezimaltrennzeichen,
 * Apostroph und Leerzeichen als Tausendertrenner.
 */
export function parseZahl(text: string): number | null {
  const bereinigt = text.replace(/['’\s]/g, "").replace(",", ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(bereinigt)) return null;
  return Number(bereinigt);
}

/** Liest eine ganze Zahl ohne Vorzeichen, z.B. Stunden oder einen Zähler. */
export function parseGanz(text: string): number | null {
  const bereinigt = text.trim();
  if (!/^\d+$/.test(bereinigt)) return null;
  return Number(bereinigt);
}

/** Vergleicht zwei Zahlen und gleicht dabei Rundungsfehler der Gleitkommarechnung aus. */
export function gleich(a: number, b: number): boolean {
  return Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
}

/**
 * Schweizer Schreibweise: Dezimalpunkt, Apostroph als Tausendertrenner.
 * Mit `stellen` wird auf eine feste Anzahl Dezimalstellen aufgefüllt (41.50).
 */
export function formatiereZahl(zahl: number, stellen?: number): string {
  const roh = stellen === undefined ? String(Number(zahl.toFixed(10))) : zahl.toFixed(stellen);
  const [ganze = "0", dezimalen] = roh.split(".");
  const gruppiert = ganze.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return dezimalen === undefined ? gruppiert : `${gruppiert}.${dezimalen}`;
}

export type Taste = "0" | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "." | "loeschen";

const MAX_LAENGE = 12;

/** Wendet eine Taste des Zahlenfelds auf den bisherigen Inhalt eines Felds an. */
export function tippe(wert: string, taste: Taste, optionen: { ganzzahl?: boolean } = {}): string {
  if (taste === "loeschen") return wert.slice(0, -1);
  if (wert.length >= MAX_LAENGE) return wert;
  if (taste === ".") {
    if (optionen.ganzzahl || wert.includes(".")) return wert;
    return wert === "" ? "0." : `${wert}.`;
  }
  return wert + taste;
}
