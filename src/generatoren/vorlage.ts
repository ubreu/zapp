import type { Aufgabe } from "../modell/typen";
import { type Zufall, zufall } from "./zufall";

/** Was eine Vorlage aus ihren Zahlen macht. Alles Übrige kommt von der Originalaufgabe. */
export type Inhalt = Pick<Aufgabe, "text" | "items" | "loesungsweg"> &
  Partial<Pick<Aufgabe, "stamm" | "tabelle">>;

/**
 * Parametrisierte Fassung einer Originalaufgabe (Spezifikation, Abschnitt 7).
 * `P` sind die Zahlen, die sich ändern dürfen.
 */
export type Definition<P> = {
  /** ID der Originalaufgabe, z.B. "m-2011-04". */
  original: string;
  /** Die Zahlen der Originalaufgabe. Mit ihnen muss `baue` genau das Original ergeben. */
  werte: P;
  /** Neue Zahlen, die die Randbedingungen erfüllen (schöne Resultate, plausible Grössen). */
  ziehe(zufall: Zufall): P;
  /** Text, Items und Lösungsweg zu den Zahlen. */
  baue(werte: P): Inhalt;
  /** Anzahl Varianten. Ohne Angabe gilt die Vorgabe für die Art der Aufgabe. */
  anzahl?: number;
  /** Das Bild des Originals passt auch zu neuen Zahlen (es enthält selbst keine). */
  mitBild?: boolean;
};

export type Vorlage = {
  original: string;
  anzahl?: number;
  mitBild: boolean;
  /** Der Inhalt mit den Zahlen der Originalaufgabe. */
  vorbild(): Inhalt;
  /** Ein Inhalt mit neuen Zahlen. */
  ziehe(zufall: Zufall): Inhalt;
};

export function vorlage<P>(definition: Definition<P>): Vorlage {
  return {
    original: definition.original,
    ...(definition.anzahl === undefined ? {} : { anzahl: definition.anzahl }),
    mitBild: definition.mitBild ?? false,
    vorbild: () => definition.baue(definition.werte),
    ziehe: (quelle) => definition.baue(definition.ziehe(quelle)),
  };
}

const MAX_ANLAEUFE = 200;

/**
 * Die ersten `anzahl` Varianten einer Vorlage. Die Saat hängt nur von der ID und der
 * Nummer ab: Variante 2 bleibt dieselbe, auch wenn später mehr Varianten dazukommen.
 */
export function bildeVarianten(muster: Vorlage, original: Aufgabe, anzahl: number): Aufgabe[] {
  const kern = (inhalt: Inhalt) => JSON.stringify([inhalt.stamm, inhalt.text, inhalt.tabelle, inhalt.items]);
  const vergeben = new Set([kern(original)]);
  const varianten: Aufgabe[] = [];

  for (let nummer = 1; nummer <= anzahl; nummer++) {
    let inhalt: Inhalt | undefined;
    for (let anlauf = 0; anlauf < MAX_ANLAEUFE && inhalt === undefined; anlauf++) {
      const versuch = muster.ziehe(zufall(`${original.id}#${nummer}#${anlauf}`));
      if (!vergeben.has(kern(versuch))) inhalt = versuch;
    }
    if (inhalt === undefined) {
      throw new Error(`${original.id}: Für Variante ${nummer} fanden sich keine neuen Zahlen.`);
    }
    vergeben.add(kern(inhalt));

    const { art: _art, ...herkunft } = original.quelle;
    varianten.push({
      id: `${original.id}-v${nummer}`,
      fach: original.fach,
      thema: original.thema,
      quelle: { art: "variante", ...herkunft },
      umfang: original.umfang,
      schwierigkeit: original.schwierigkeit,
      ...(inhalt.stamm === undefined ? {} : { stamm: inhalt.stamm }),
      text: inhalt.text,
      ...(muster.mitBild && original.bild !== undefined ? { bild: original.bild } : {}),
      ...(inhalt.tabelle === undefined ? {} : { tabelle: inhalt.tabelle }),
      items: inhalt.items,
      loesungsweg: inhalt.loesungsweg,
      geprueft: true,
    });
  }
  return varianten;
}

const KURZE_THEMEN = ["M1", "M2", "M3"];

/**
 * Wie viele Varianten eine Vorlage ohne eigene Angabe liefert. Kurzaufgaben gibt es in
 * den Prüfungen nur wenige, darum braucht es von ihnen mehr (Spezifikation, Abschnitt 7).
 */
export function anzahlVarianten(muster: Vorlage, original: Aufgabe): number {
  if (muster.anzahl !== undefined) return muster.anzahl;
  return original.umfang === "kurz" || KURZE_THEMEN.includes(original.thema) ? 5 : 2;
}

/** Die Varianten zu den Vorlagen, in der Reihenfolge der Originale. */
export function alleVarianten(originale: Aufgabe[], vorlagen: Vorlage[]): Aufgabe[] {
  return originale.flatMap((original) => {
    const muster = vorlagen.find((kandidat) => kandidat.original === original.id);
    return muster ? bildeVarianten(muster, original, anzahlVarianten(muster, original)) : [];
  });
}
