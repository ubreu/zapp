// Kleine Helfer für die Vorlagen: Zahlen glätten und so schreiben wie in den Originalen.

/** Entfernt Rundungsreste der Gleitkommazahlen: 0.1 + 0.2 wird 0.3. */
export function glatt(zahl: number): number {
  return Number(zahl.toFixed(9));
}

/** Anzahl Nachkommastellen, z.B. 2 bei 0.25. */
export function stellen(zahl: number): number {
  const [, nach = ""] = String(glatt(zahl)).split(".");
  return nach.length;
}

export function istGanz(zahl: number): boolean {
  return Number.isInteger(glatt(zahl));
}

/** Schreibt 6898 als «6'898». Nachkommastellen bleiben, wie sie sind. */
export function tausender(zahl: number): string {
  const [vor = "", nach] = String(glatt(zahl)).split(".");
  const gruppiert = vor.replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return nach === undefined ? gruppiert : `${gruppiert}.${nach}`;
}

/** Platzhalter für einen Bruch im Aufgabentext. */
export function bruch(zaehler: number, nenner: number): string {
  return `{{bruch ${zaehler} ${nenner}}}`;
}

/** Platzhalter für eine gemischte Zahl, z.B. 6 5/8. */
export function gemischt(ganze: number, zaehler: number, nenner: number): string {
  return `{{bruch ${ganze} ${zaehler} ${nenner}}}`;
}

export function ggT(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : ggT(b, a % b);
}

export function kgV(a: number, b: number): number {
  return (a / ggT(a, b)) * b;
}

export function kuerze(zaehler: number, nenner: number): { zaehler: number; nenner: number } {
  const teiler = ggT(zaehler, nenner);
  return { zaehler: zaehler / teiler, nenner: nenner / teiler };
}

const ZAHLWOERTER = [
  "null", "ein", "zwei", "drei", "vier", "fünf", "sechs",
  "sieben", "acht", "neun", "zehn", "elf", "zwölf",
];

/** Zahlwort bis zwölf («ein», «zwei», …), darüber die Ziffern. */
export function zahlwort(zahl: number): string {
  return ZAHLWOERTER[zahl] ?? String(zahl);
}

/** «1 Tag», «18 Tage». */
export function mehrzahl(anzahl: number, einzahl: string, mehrzahlform: string): string {
  return `${tausender(anzahl)} ${anzahl === 1 ? einzahl : mehrzahlform}`;
}
