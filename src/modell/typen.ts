// Datenmodell nach Spezifikation, Abschnitt 8.
// Abweichung: `Item` ist eine Vereinigung pro Antwortformat statt `format: string` mit
// `loesung: unknown`. So prüft der Compiler, dass Lösung und Format zusammenpassen.

export type Bewertung = "richtig" | "teilweise" | "falsch";

export type Fach = "mathe" | "deutsch";

export type Quelle = {
  art: "original" | "variante" | "generiert";
  jahr?: number;
  nummer?: string;
};

export type Aufgabe = {
  id: string; // z.B. "m-2014-06" oder "d-2021-14-c"
  fach: Fach;
  thema: string; // M1 bis M12, D1 bis D11
  quelle: Quelle;
  umfang: "pruefung" | "kurz" | "set";
  schwierigkeit: 1 | 2 | 3;
  stamm?: string; // gemeinsamer Einleitungstext bei Teilaufgaben
  text: string; // Markdown, Brüche als {{bruch 3 4}}
  bild?: string; // Pfad zum PNG
  tabelle?: string[][]; // erste Zeile ist die Kopfzeile
  items: Item[];
  loesungsweg: string[]; // Schritte
  geprueft: boolean;
};

type ItemBasis = {
  id: string;
  frage?: string;
};

/**
 * Ausdruck mit den Zahlen der Aufgabe, der die Lösung ergeben muss, z.B. "224 - 196".
 * Die Validierung rechnet ihn nach. Er gilt bei `groesse` in der Einheit der Lösung,
 * bei `zwei_einheiten` in der kleineren Einheit, bei `uhrzeit` und `dauer` in Minuten.
 */
type Nachrechnung = { rechnung?: string };

export type Groesse = { wert: number; einheit: string };

/** Rechenergebnis. `einheit` wird fest neben dem Feld angezeigt. */
export type ZahlItem = ItemBasis & Nachrechnung & { format: "zahl"; loesung: number; einheit?: string };

/** Ergebnis mit Einheit, die das Kind selbst wählt. */
export type GroesseItem = ItemBasis & Nachrechnung & { format: "groesse"; loesung: Groesse };

/** "in kg und g": ganze grosse Einheit plus Rest in der kleinen Einheit. */
export type ZweiEinheitenItem = ItemBasis & Nachrechnung & {
  format: "zwei_einheiten";
  loesung: { gross: Groesse; klein: Groesse };
  /** Das Korrekturschema lässt auch eine einzige Einheit gelten (1.866 t oder 1866 kg). */
  auchEinzeln?: boolean;
};

export type Zeit = { h: number; min: number };
export type UhrzeitItem = ItemBasis & Nachrechnung & { format: "uhrzeit"; loesung: Zeit };
export type DauerItem = ItemBasis & Nachrechnung & { format: "dauer"; loesung: Zeit };

/** Die Lösung ist vollständig gekürzt. */
export type BruchItem = ItemBasis & Nachrechnung & {
  format: "bruch";
  loesung: { zaehler: number; nenner: number };
};

/** "Finde alle Zahlen": verglichen wird die Menge, die Reihenfolge ist egal. */
export type ZahlenlisteItem = ItemBasis & { format: "zahlenliste"; loesung: number[] };

/** Ein Feld pro Wert, z.B. A, B, C. `loesung[i]` gehört zu `felder[i]`. */
export type MehrereZahlenItem = ItemBasis & {
  format: "mehrere_zahlen";
  felder: string[];
  loesung: number[];
  rechnung?: string[]; // eine Rechnung pro Feld
};

/** `loesung` ist der Index der richtigen Option. */
export type AuswahlItem = ItemBasis & { format: "auswahl"; optionen: string[]; loesung: number };

/** `loesung[i]` ist die Kategorie von `elemente[i]`. */
export type ZuordnungItem = ItemBasis & {
  format: "zuordnung";
  elemente: string[];
  kategorien: string[];
  loesung: string[];
};

export type FalscheAntwort = { antwort: string; hinweis: string };

/**
 * Vergleich mit Listen aus dem Korrekturschema. `loesung` ist die Musterlösung und gilt
 * immer als richtig, `akzeptiert` sind weitere richtige Formen.
 */
export type TextListeItem = ItemBasis & {
  format: "text_liste";
  loesung: string;
  akzeptiert?: string[];
  toleriert?: string[];
  teilweise?: FalscheAntwort[]; // Antworten, für die das Korrekturschema Teilpunkte gibt
  falsch?: FalscheAntwort[];
  grossKlein?: "beachten" | "ignorieren"; // Vorgabe: "beachten"
  /**
   * Items mit derselben Gruppe verlangen verschiedene Antworten aus derselben Liste
   * ("Finde fünf Adjektive"). Eine Antwort gilt in der Gruppe nur einmal.
   */
  gruppe?: string;
};

export type Markierung = { stelle: number; korrektur: string; akzeptiert?: string[] };

/**
 * `stellen` sind die Wörter des Satzes.
 * Modus "wort": Ein Wort ist falsch, `stelle` ist sein Index.
 * Modus "luecke": Es fehlt etwas nach dem Wort mit Index `stelle` (z.B. ein Komma).
 * `korrekturen` sind die Auswahlmöglichkeiten. Fehlen sie, tippt das Kind die Korrektur ein.
 */
export type MarkierenItem = ItemBasis & {
  format: "markieren";
  modus: "wort" | "luecke";
  stellen: string[];
  korrekturen?: string[];
  loesung: Markierung[];
};

/** `loesung` ist die Musterlösung, das Kind bewertet sich selbst. */
export type SelbstkontrolleItem = ItemBasis & { format: "selbstkontrolle"; loesung: string };

export type Item =
  | ZahlItem
  | GroesseItem
  | ZweiEinheitenItem
  | UhrzeitItem
  | DauerItem
  | BruchItem
  | ZahlenlisteItem
  | MehrereZahlenItem
  | AuswahlItem
  | ZuordnungItem
  | TextListeItem
  | MarkierenItem
  | SelbstkontrolleItem;

export type Format = Item["format"];
export type ItemVon<F extends Format> = Extract<Item, { format: F }>;

/** Was das Kind eingibt. Zahlen bleiben Text, bis sie geprüft werden. */
export type AntwortTypen = {
  zahl: string;
  groesse: { wert: string; einheit: string | null };
  zwei_einheiten: { gross: string; klein: string };
  uhrzeit: { h: string; min: string };
  dauer: { h: string; min: string };
  bruch: { zaehler: string; nenner: string };
  zahlenliste: string[];
  mehrere_zahlen: string[];
  auswahl: number | null;
  zuordnung: (string | null)[];
  text_liste: string;
  markieren: { stelle: number; korrektur: string }[];
  selbstkontrolle: null;
};

/** "offen": Die App kann nicht entscheiden, das Kind bewertet anhand der Musterlösung selbst. */
export type Pruefergebnis = { bewertung: Bewertung | "offen"; hinweis?: string };

export type Versuch = { datum: string; bewertung: Bewertung };

/** Stand einer Übung im Leitner-System. Fach 1 bis 4, `faelligAm` als Tag "2027-01-15". */
export type Lernstand = { fach: number; faelligAm: string; versuche: Versuch[] };

/** Antwort auf "Könnte jemand anderes deinen Weg auf dem Papier nachvollziehen?" */
export type Selbsturteil = "ja" | "teilweise" | "nein";

/** Eine angefangene Übung, damit sie nach einem Unterbruch an derselben Stelle weitergeht. */
export type LaufendeUebung = {
  uebung: string;
  ergebnisse: Record<string, Bewertung>; // pro Item
  antworten: Record<string, AntwortTypen[Format]>; // pro Item
};

/**
 * Die Tageseinheit eines Tages. Abweichung von der Spezifikation: Der Tag merkt sich
 * seinen Plan, damit eine abgebrochene Einheit dieselben Aufgaben fortsetzt.
 */
export type Tagesstand = {
  erledigt: boolean;
  plan: string[]; // IDs der Übungen in der Reihenfolge des Tages
  wiederholungen: string[]; // welche davon fällige Wiederholungen sind
  ergebnis: Record<string, Bewertung>; // pro Übung
  weg: Record<string, Selbsturteil>; // pro Mathe-Prüfungsaufgabe
  laufend?: LaufendeUebung;
};

export type Serie = { aktuell: number; laengste: number; jokerWoche: string | null };

/**
 * Schlüssel von `aufgaben` sind IDs von Übungen (siehe lernen/uebungen.ts): die ID der
 * Aufgabe oder, bei aufgeteilten Deutsch-Sets, "d-2013-08/2".
 */
export type Fortschritt = {
  version: number;
  aufgaben: Record<string, Lernstand>;
  tage: Record<string, Tagesstand>;
  serie: Serie;
  sterne: Record<string, 0 | 1 | 2 | 3>; // pro Tag
  abzeichen: Record<string, string>; // Abzeichen-ID und Datum des Erhalts
  abzeichenNeu: string[]; // erhalten, aber noch nicht eingeblendet
  elternBelohnungen: Record<string, string>; // Abzeichen-ID und frei wählbarer Text
};
