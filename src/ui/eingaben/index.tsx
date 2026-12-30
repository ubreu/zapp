import type { ComponentType } from "react";
import type { Antwort } from "../../formate";
import type { Format, Item } from "../../modell/typen";
import { AuswahlEingabe, ZuordnungEingabe } from "./auswahl";
import type { EingabeProps } from "./bausteine";
import { MarkierenEingabe, SelbstkontrolleEingabe, TextListeEingabe } from "./text";
import {
  BruchEingabe,
  DauerEingabe,
  GroesseEingabe,
  MehrereZahlenEingabe,
  UhrzeitEingabe,
  ZahlEingabe,
  ZahlenlisteEingabe,
  ZweiEinheitenEingabe,
} from "./zahlen";

const EINGABEN: { [F in Format]: ComponentType<EingabeProps<F>> } = {
  zahl: ZahlEingabe,
  groesse: GroesseEingabe,
  zwei_einheiten: ZweiEinheitenEingabe,
  uhrzeit: UhrzeitEingabe,
  dauer: DauerEingabe,
  bruch: BruchEingabe,
  zahlenliste: ZahlenlisteEingabe,
  mehrere_zahlen: MehrereZahlenEingabe,
  auswahl: AuswahlEingabe,
  zuordnung: ZuordnungEingabe,
  text_liste: TextListeEingabe,
  markieren: MarkierenEingabe,
  selbstkontrolle: SelbstkontrolleEingabe,
};

/** Die Eingabe passend zum Format des Items. */
export function Eingabe(props: {
  item: Item;
  antwort: Antwort;
  onChange: (antwort: Antwort) => void;
  gesperrt: boolean;
}) {
  const Komponente = EINGABEN[props.item.format] as unknown as ComponentType<EingabeProps<Format>>;
  return <Komponente {...props} />;
}
