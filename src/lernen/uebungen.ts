import type { Aufgabe, Item } from "../modell/typen";

/**
 * Was die Tageseinheit als eine Aufgabe zeigt: eine Mathe-Aufgabe oder ein Deutsch-Set
 * mit höchstens fünf Items. Lange Sets aus den Prüfungen werden in Portionen geteilt.
 */
export type Uebung = {
  /** ID der Aufgabe, bei Portionen mit Nummer: "d-2013-08/2". */
  id: string;
  art: "pruefung" | "kurz" | "set";
  /** Die Aufgabe, bei Portionen mit einem Teil ihrer Items. */
  aufgabe: Aufgabe;
};

const MAX_ITEMS = 5;
const KURZE_THEMEN = ["M1", "M2", "M3"];

function art(aufgabe: Aufgabe): Uebung["art"] {
  if (aufgabe.fach === "deutsch") return "set";
  return aufgabe.umfang === "kurz" || KURZE_THEMEN.includes(aufgabe.thema) ? "kurz" : "pruefung";
}

/** Items derselben Gruppe verlangen verschiedene Antworten und gehören zusammen. */
function bloecke(items: Item[]): Item[][] {
  const ergebnis: Item[][] = [];
  let gruppe: string | undefined;
  for (const item of items) {
    const eigene = item.format === "text_liste" ? item.gruppe : undefined;
    const letzter = ergebnis[ergebnis.length - 1];
    if (letzter && eigene !== undefined && eigene === gruppe) letzter.push(item);
    else ergebnis.push([item]);
    gruppe = eigene;
  }
  return ergebnis;
}

/** Teilt in möglichst gleich grosse Portionen mit höchstens fünf Items. */
function portionen(items: Item[]): Item[][] {
  if (items.length <= MAX_ITEMS) return [items];
  const anzahl = Math.ceil(items.length / MAX_ITEMS);
  const groesse = Math.ceil(items.length / anzahl);
  const ergebnis: Item[][] = [];
  for (const block of bloecke(items)) {
    const letzte = ergebnis[ergebnis.length - 1];
    if (letzte && letzte.length + block.length <= groesse) letzte.push(...block);
    else ergebnis.push([...block]);
  }
  return ergebnis;
}

export function bildeUebungen(aufgaben: Aufgabe[]): Uebung[] {
  return aufgaben
    .filter((aufgabe) => aufgabe.geprueft)
    .flatMap((aufgabe): Uebung[] => {
      const teile = aufgabe.fach === "deutsch" ? portionen(aufgabe.items) : [aufgabe.items];
      if (teile.length === 1) return [{ id: aufgabe.id, art: art(aufgabe), aufgabe }];
      return teile.map((items, i) => ({
        id: `${aufgabe.id}/${i + 1}`,
        art: art(aufgabe),
        aufgabe: { ...aufgabe, items },
      }));
    });
}
