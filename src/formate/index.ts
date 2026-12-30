import type { AntwortTypen, Format, Item, Pruefergebnis } from "../modell/typen";
import { auswahl, zuordnung } from "./auswahl";
import { bruch } from "./bruch";
import type { FormatDef } from "./format";
import { groesse, zweiEinheiten } from "./groesse";
import { mehrereZahlen, zahlenliste } from "./listen";
import { markieren } from "./markieren";
import { selbstkontrolle, textListe } from "./text";
import { zahl } from "./zahl";
import { dauer, uhrzeit } from "./zeit";

export const FORMATE: { [F in Format]: FormatDef<F> } = {
  zahl,
  groesse,
  zwei_einheiten: zweiEinheiten,
  uhrzeit,
  dauer,
  bruch,
  zahlenliste,
  mehrere_zahlen: mehrereZahlen,
  auswahl,
  zuordnung,
  text_liste: textListe,
  markieren,
  selbstkontrolle,
};

/** Eine Antwort in irgendeinem Format. Sie muss zum Format des Items passen. */
export type Antwort = AntwortTypen[Format];

function logik(item: Item): FormatDef<Format> {
  return FORMATE[item.format] as unknown as FormatDef<Format>;
}

export function leereAntwort(item: Item): Antwort {
  return logik(item).leer(item);
}

export function istVollstaendig(item: Item, antwort: Antwort): boolean {
  return logik(item).vollstaendig(item, antwort);
}

export function pruefe(item: Item, antwort: Antwort): Pruefergebnis {
  return logik(item).pruefe(item, antwort);
}

export function musterantwort(item: Item): Antwort {
  return logik(item).muster(item);
}

export function loesungstext(item: Item): string {
  return logik(item).loesungstext(item);
}
