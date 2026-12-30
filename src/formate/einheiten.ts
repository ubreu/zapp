// Jede Reihe ist eine Auswahl, die dem Kind zusammen angeboten wird. Reihen mit derselben
// Grösse lassen sich ineinander umrechnen (Liter und Kubikdezimeter). Die Faktoren beziehen
// sich auf die kleinste Einheit der Grösse und sind ganzzahlig.

type Reihe = { groesse: string; einheiten: Record<string, number> };

const REIHEN: Reihe[] = [
  { groesse: "laenge", einheiten: { mm: 1, cm: 10, dm: 100, m: 1000, km: 1e6 } },
  { groesse: "masse", einheiten: { mg: 1, g: 1000, kg: 1e6, t: 1e9 } },
  { groesse: "volumen", einheiten: { ml: 1000, cl: 1e4, dl: 1e5, l: 1e6, hl: 1e8 } },
  { groesse: "volumen", einheiten: { "mm³": 1, "cm³": 1000, "dm³": 1e6, "m³": 1e9 } },
  {
    groesse: "flaeche",
    einheiten: { "mm²": 1, "cm²": 100, "dm²": 1e4, "m²": 1e6, a: 1e8, ha: 1e10, "km²": 1e12 },
  },
  { groesse: "zeit", einheiten: { s: 1, min: 60, h: 3600, d: 86400 } },
  { groesse: "geld", einheiten: { "Rp.": 1, "Fr.": 100 } },
  { groesse: "geschwindigkeit", einheiten: { "km/h": 1000, "m/s": 3600 } },
];

function reiheVon(einheit: string): Reihe | undefined {
  return REIHEN.find((r) => Object.hasOwn(r.einheiten, einheit));
}

export function istEinheit(einheit: string): boolean {
  return reiheVon(einheit) !== undefined;
}

/** Messen beide Einheiten dieselbe Grösse? */
export function vergleichbar(a: string, b: string): boolean {
  const ra = reiheVon(a);
  const rb = reiheVon(b);
  return ra !== undefined && rb !== undefined && ra.groesse === rb.groesse;
}

/** Rechnet in die kleinste Einheit der Grösse um. */
export function inBasis(wert: number, einheit: string): number {
  const faktor = reiheVon(einheit)?.einheiten[einheit];
  if (faktor === undefined) throw new Error(`Unbekannte Einheit: ${einheit}`);
  return Number((wert * faktor).toPrecision(12));
}

/** Die Einheiten, die dem Kind zur Auswahl stehen, wenn die Lösung `einheit` verwendet. */
export function einheitenZurAuswahl(einheit: string): string[] {
  return Object.keys(reiheVon(einheit)?.einheiten ?? {});
}
