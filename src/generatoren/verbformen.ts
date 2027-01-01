// Zusatzpool Deutsch, D2 (Verbformen bilden) und D3 (Verbformen bestimmen).
//
// Alle Formen stammen aus der Tabelle `daten/verben.json`: Präsens, Präteritum und Partizip II
// stehen dort ausgeschrieben, die zusammengesetzten Zeiten entstehen mit den Hilfsverben.
// Die Sets sind bei jedem Aufruf dieselben (feste Saat). `npm run verbsets` schreibt sie
// nach `daten/zusatz/deutsch-d02.json` und `deutsch-d03.json`.

import verbenJson from "../daten/verben.json";
import type { Aufgabe, FalscheAntwort, Item } from "../modell/typen";
import { type Zufall, zufall } from "./zufall";

/** 0 bis 5: ich, du, er/sie/es, wir, ihr, sie. */
export type Person = 0 | 1 | 2 | 3 | 4 | 5;
export type Zeit = "praesens" | "praeteritum" | "perfekt" | "plusquamperfekt" | "futur";
export type Hilfsverb = "haben" | "sein";
type EinfacheZeit = "praesens" | "praeteritum";

export type Verb = {
  infinitiv: string;
  /** Untrennbare Vorsilbe: Das Partizip II hat kein ge- (erhalten, nicht «ergehalten»). */
  vorsilbe?: string;
  /** Alle Formen folgen der Regel (Stamm, -te, ge-…-t). */
  regelmaessig: boolean;
  /** ich, du, er, wir, ihr, sie */
  praesens: string[];
  praeteritum: string[];
  /** Weitere richtige Formen neben der Hauptform, nach Pronomen: du fandest, du fandst. */
  varianten?: Partial<Record<EinfacheZeit, Record<string, string[]>>>;
  partizip: string;
  /** Hilfsverb für Perfekt und Plusquamperfekt. Wo zwei üblich sind, stehen beide. */
  hilfsverb: Hilfsverb[];
  /** Ergibt mit einer Person als Subjekt einen natürlichen Satz: «einen Brief» zu «schreiben». */
  ergaenzung: string;
};

export const VERBEN = verbenJson as Verb[];

export const ZEITEN: readonly Zeit[] = ["praesens", "praeteritum", "perfekt", "plusquamperfekt", "futur"];
export const ZEITNAMEN: Record<Zeit, string> = {
  praesens: "Präsens",
  praeteritum: "Präteritum",
  perfekt: "Perfekt",
  plusquamperfekt: "Plusquamperfekt",
  futur: "Futur",
};
export const PERSONEN: readonly string[] = [
  "1. Person Singular",
  "2. Person Singular",
  "3. Person Singular",
  "1. Person Plural",
  "2. Person Plural",
  "3. Person Plural",
];
export const PRONOMEN: readonly string[] = ["ich", "du", "er", "wir", "ihr", "sie"];
const ALLE_PERSONEN: readonly Person[] = [0, 1, 2, 3, 4, 5];

const HILFSVERBEN: Record<Hilfsverb, Record<EinfacheZeit, readonly string[]>> = {
  haben: {
    praesens: ["habe", "hast", "hat", "haben", "habt", "haben"],
    praeteritum: ["hatte", "hattest", "hatte", "hatten", "hattet", "hatten"],
  },
  sein: {
    praesens: ["bin", "bist", "ist", "sind", "seid", "sind"],
    praeteritum: ["war", "warst", "war", "waren", "wart", "waren"],
  },
};
const WERDEN: readonly string[] = ["werde", "wirst", "wird", "werden", "werdet", "werden"];

/**
 * Verben, die in den Originalen des Themas vorkommen (auch als Beispiel). Der Zusatzpool
 * verwendet keine Wörter der Originale, also fehlen sie im jeweiligen Thema.
 */
export const ORIGINALE_D2: readonly string[] = [
  "finden", "melden", "klingen", "rufen", "sitzen", "anbieten", "bewegen", // 2012
  "erhalten", "mögen", "laufen", "stehlen", "dürfen", "treten", // 2021
  "laden", "sein", "lassen", "schaffen", "setzen", // 2022
  "kommen", "ertragen", "treffen", "heissen", "empfehlen", "halten", // 2023
];
export const ORIGINALE_D3: readonly string[] = [
  "lieben", "erinnern", "sein", "aufwachen", "rufen", "verwandeln", // 2013
  "geraten", "bleiben", "spüren", "verlieren", "stehen", "gewinnen", "sehen", "werden", // 2014
];

function an<T>(liste: readonly T[], stelle: number): T {
  const wert = liste[stelle];
  if (wert === undefined) throw new Error(`Die Liste hat keine Stelle ${stelle}.`);
  return wert;
}

export function verb(infinitiv: string): Verb {
  const gefunden = VERBEN.find((v) => v.infinitiv === infinitiv);
  if (!gefunden) throw new Error(`«${infinitiv}» steht nicht in der Verbtabelle.`);
  return gefunden;
}

/** Alle richtigen Formen ohne Pronomen, die Hauptform zuerst: «hat gesungen», «fandest» und «fandst». */
export function formen(v: Verb, zeit: Zeit, person: Person): string[] {
  switch (zeit) {
    case "praesens":
    case "praeteritum":
      return [an(v[zeit], person), ...(v.varianten?.[zeit]?.[an(PRONOMEN, person)] ?? [])];
    case "perfekt":
      return v.hilfsverb.map((h) => `${an(HILFSVERBEN[h].praesens, person)} ${v.partizip}`);
    case "plusquamperfekt":
      return v.hilfsverb.map((h) => `${an(HILFSVERBEN[h].praeteritum, person)} ${v.partizip}`);
    case "futur":
      return [`${an(WERDEN, person)} ${v.infinitiv}`];
  }
}

/** «finden – fand – gefunden» */
export function stammformen(v: Verb): string {
  return `${v.infinitiv} – ${an(v.praeteritum, 2)} – ${v.partizip}`;
}

/**
 * Ob sich die Form zum Abfragen eignet. Nach einem s-Laut hat die 2. Person Singular des
 * Präteritums eine lange und eine kurze Form (du lasest, du last). Beide sind selten und
 * klingen fremd, in der Prüfung 2023 galt die kurze nur als «toleriert». Solche Formen
 * werden weder gefragt noch in Sätzen verwendet.
 */
export function eindeutig(v: Verb, zeit: Zeit, person: Person): boolean {
  return !(zeit === "praeteritum" && person === 1 && /(s|z|x|sch)$/.test(an(v.praeteritum, 0)));
}

const stammVon = (infinitiv: string) => (infinitiv.endsWith("en") ? infinitiv.slice(0, -2) : infinitiv.slice(0, -1));
/** Stamm auf d, t oder Konsonant + m/n: ein e vor der Endung (du wartest, er rechnet). */
const brauchtE = (stamm: string) => /[dt]$/.test(stamm) || /([^aeiouäöülrmnh]|ch)[mn]$/.test(stamm);
const aufSLaut = (stamm: string) => /(s|z|x)$/.test(stamm);

/**
 * Die Formen, die ein Verb hätte, wenn es regelmässig wäre: spielen, spielte, gespielt.
 * Dient der Kontrolle der Tabelle und liefert die typischen Fehler bei unregelmässigen
 * Verben («er gebt», «sie singte», «hat gesingt»).
 */
export function regelmaessigeFormen(
  infinitiv: string,
  vorsilbe?: string,
): { praesens: string[]; praeteritum: string[]; partizip: string } {
  const stamm = stammVon(infinitiv);
  const e = brauchtE(stamm) ? "e" : "";
  // sammeln: ich sammle
  const ich = infinitiv.endsWith("eln") ? `${stamm.slice(0, -2)}le` : `${stamm}e`;
  const du = aufSLaut(stamm) ? `${stamm}t` : `${stamm}${e}st`;
  const er = `${stamm}${e}t`;
  const praeteritum = `${stamm}${e}te`;
  const ohneGe = vorsilbe !== undefined || infinitiv.endsWith("ieren");
  return {
    praesens: [ich, du, er, infinitiv, er, infinitiv],
    praeteritum: ["", "st", "", "n", "t", "n"].map((endung) => praeteritum + endung),
    partizip: `${ohneGe ? "" : "ge"}${stamm}${e}t`,
  };
}

// ---------------------------------------------------------------------------------------
// D2: Verbformen bilden
// ---------------------------------------------------------------------------------------

const zusammengesetzt = (zeit: Zeit) => zeit === "perfekt" || zeit === "plusquamperfekt";

/** Zeitformen eines Sets. Über die Muster hinweg kommen alle fünf Zeiten vor. */
const ZEITMUSTER: readonly (readonly Zeit[])[] = [
  ["praesens", "praeteritum", "perfekt", "plusquamperfekt", "futur"],
  ["praesens", "praesens", "praeteritum", "praeteritum", "perfekt"],
  ["praesens", "praeteritum", "praeteritum", "perfekt", "plusquamperfekt"],
  ["praesens", "praeteritum", "praeteritum", "perfekt", "futur"],
];

type Frage = { v: Verb; zeit: Zeit; person: Person; pronomen: string };

/** Ob das Präsens etwas zu üben gibt: Vokalwechsel, e vor der Endung, s-Laut. */
function praesensLohnt(v: Verb): boolean {
  return an(v.praesens, 1) !== `${stammVon(v.infinitiv)}st`;
}

function punkteBilden({ v, zeit, person }: Frage): number {
  const regel = regelmaessigeFormen(v.infinitiv, v.vorsilbe);
  switch (zeit) {
    case "futur":
      return 1;
    case "praesens":
      return an(v.praesens, person) !== an(regel.praesens, person) || (person !== 0 && praesensLohnt(v)) ? 2 : 1;
    case "praeteritum":
      if (v.regelmaessig) return 1;
      // du fandest, ihr schlicht: starke Formen, die man selten hört
      return (person === 1 || person === 4) && !an(v.praeteritum, 0).endsWith("te") ? 3 : 2;
    case "perfekt":
      return v.regelmaessig ? 1 : 2;
    case "plusquamperfekt":
      return v.regelmaessig ? 2 : 3;
  }
}

/** Typische Fehler mit dem Hinweis, der die Regel nennt. */
function falscheFormen({ v, zeit, person, pronomen }: Frage): FalscheAntwort[] {
  const richtige = formen(v, zeit, person);
  const muster = `${pronomen} ${an(richtige, 0)}`;
  const kandidaten: { form: string; hinweis: string }[] = [];

  // Unregelmässiges Verb nach der Regel gebildet.
  if (!v.regelmaessig) {
    const regel = regelmaessigeFormen(v.infinitiv, v.vorsilbe);
    const merke = `«${v.infinitiv}» ist ein unregelmässiges Verb. Merke dir die Stammformen: ${stammformen(v)}.`;
    if (zeit === "praesens") {
      kandidaten.push({
        form: an(regel.praesens, person),
        hinweis: `«${v.infinitiv}» ist ein unregelmässiges Verb. Im Präsens heisst es «${muster}».`,
      });
      // «ihr spricht»: Stamm der 3. Person Singular in der 2. Person Plural
      const er = an(v.praesens, 2);
      if (person === 4 && er !== an(regel.praesens, 2)) {
        kandidaten.push({
          form: er,
          hinweis: `«${v.infinitiv}» ändert den Stamm nur im Singular (du ${an(v.praesens, 1)}, er ${er}). In der 2. Person Plural bleibt er wie im Infinitiv: ${muster}.`,
        });
      }
    } else if (zeit === "praeteritum") {
      kandidaten.push({ form: an(regel.praeteritum, person), hinweis: merke });
    } else if (zusammengesetzt(zeit)) {
      for (const form of richtige) {
        kandidaten.push({ form: form.replace(/ \S+$/, ` ${regel.partizip}`), hinweis: merke });
      }
    }
  }

  // Falsches Hilfsverb.
  const [hilfsverb] = v.hilfsverb;
  if (zusammengesetzt(zeit) && v.hilfsverb.length === 1 && hilfsverb) {
    const anderes: Verb = { ...v, hilfsverb: [hilfsverb === "haben" ? "sein" : "haben"] };
    kandidaten.push({
      form: an(formen(anderes, zeit, person), 0),
      hinweis: `«${v.infinitiv}» bildet das ${ZEITNAMEN[zeit]} mit «${hilfsverb}»: ${muster}.`,
    });
  }

  // Richtige Form, falsche Zeit.
  const andereZeit = (andere: Zeit, hinweis: string) => {
    for (const form of formen(v, andere, person)) kandidaten.push({ form, hinweis });
  };
  if (zeit === "praeteritum") {
    andereZeit("perfekt", `Das ist das Perfekt. Das Präteritum besteht aus einem einzigen Wort: ${muster}.`);
  } else if (zeit === "perfekt") {
    andereZeit(
      "praeteritum",
      `Das ist das Präteritum. Das Perfekt besteht aus «haben» oder «sein» im Präsens und dem Partizip II: ${muster}.`,
    );
  } else if (zeit === "plusquamperfekt") {
    andereZeit("perfekt", `Das ist das Perfekt. Im Plusquamperfekt steht das Hilfsverb im Präteritum: ${muster}.`);
  }

  const gesehen = new Set(richtige);
  return kandidaten.flatMap(({ form, hinweis }) => {
    if (gesehen.has(form)) return [];
    gesehen.add(form);
    return [
      { antwort: form, hinweis },
      { antwort: `${pronomen} ${form}`, hinweis },
    ];
  });
}

function itemBilden(frage: Frage, id: string): Item {
  const { v, zeit, person, pronomen } = frage;
  const richtige = formen(v, zeit, person);
  const falsch = falscheFormen(frage);
  return {
    id,
    frage: `${v.infinitiv} → ${ZEITNAMEN[zeit]}, ${an(PERSONEN, person)}: ${pronomen} ______`,
    format: "text_liste",
    loesung: an(richtige, 0),
    akzeptiert: [...richtige.slice(1), ...richtige.map((form) => `${pronomen} ${form}`)],
    ...(falsch.length > 0 ? { falsch } : {}),
  };
}

const ohneGeHinweis = (v: Verb) =>
  v.vorsilbe
    ? ` Wegen der Vorsilbe ${v.vorsilbe}- hat das Partizip II kein ge-.`
    : v.infinitiv.endsWith("ieren")
      ? " Verben auf -ieren haben im Partizip II kein ge-."
      : "";

/** Ein Satz des Lösungswegs zu einer Frage. */
function erklaere({ v, zeit, person, pronomen }: Frage): string {
  const alle = formen(v, zeit, person).map((form) => `«${pronomen} ${form}»`);
  const loesung = an(alle, 0);
  const stamm = `Stammformen: ${stammformen(v)}`;
  switch (zeit) {
    case "praesens": {
      const regel = regelmaessigeFormen(v.infinitiv, v.vorsilbe).praesens;
      const anhang = v.regelmaessig ? "" : ` (${stamm})`;
      if (an(v.praesens, person) !== an(regel, person)) {
        return `«${v.infinitiv}» ist unregelmässig und ändert im Präsens den Stamm: ${loesung}${anhang}.`;
      }
      const stammRegel = stammVon(v.infinitiv);
      if (brauchtE(stammRegel) && (person === 1 || person === 2 || person === 4)) {
        return `Bei «${v.infinitiv}» kommt ein e vor die Endung, damit sie sich aussprechen lässt: ${loesung}${anhang}.`;
      }
      if (aufSLaut(stammRegel) && person === 1) {
        return `Der Stamm von «${v.infinitiv}» endet auf einen s-Laut, deshalb kommt nur -t dazu: ${loesung}${anhang}.`;
      }
      const wechsel = ALLE_PERSONEN.find((p) => an(v.praesens, p) !== an(regel, p));
      if (wechsel !== undefined) {
        return `«${v.infinitiv}» ändert den Stamm nur im Singular (${an(PRONOMEN, wechsel)} ${an(v.praesens, wechsel)}), hier bleibt er wie im Infinitiv: ${loesung}${anhang}.`;
      }
      if (!v.regelmaessig) {
        return `«${v.infinitiv}» wird im Präsens wie ein regelmässiges Verb gebeugt: ${loesung}${anhang}.`;
      }
      const auch = alle.length > 1 ? ` Auch ${alle.slice(1).join(" und ")} ist richtig.` : "";
      return `«${v.infinitiv}» ist regelmässig: ${loesung}.${auch}`;
    }
    case "praeteritum": {
      if (v.regelmaessig) return `«${v.infinitiv}» ist regelmässig: ${loesung}.`;
      const auch = alle.length > 1 ? `, auch ${alle.slice(1).join(" und ")} ist richtig` : "";
      return `«${v.infinitiv}» ist unregelmässig (${stamm}): ${loesung}${auch}.`;
    }
    case "perfekt":
    case "plusquamperfekt": {
      const hilfsverb = v.hilfsverb.map((h) => `«${h}»`).join(" oder ");
      const partizip = v.regelmaessig ? "" : ` (${stamm})`;
      const beide = alle.length > 1 ? "Beides gilt: " : "";
      return `${ZEITNAMEN[zeit]} von «${v.infinitiv}» mit ${hilfsverb}${partizip}: ${beide}${alle.join(" und ")}.${ohneGeHinweis(v)}`;
    }
    case "futur":
      return `Futur von «${v.infinitiv}»: ${loesung}.`;
  }
}

function loesungswegBilden(fragen: Frage[]): string[] {
  const von = (...zeiten: Zeit[]) => fragen.filter((f) => zeiten.includes(f.zeit));
  const schritt = (regel: string, eigene: Frage[]) =>
    eigene.length > 0 ? [`${regel} ${eigene.map(erklaere).join(" ")}`] : [];

  const vergangenheit = von("perfekt", "plusquamperfekt");
  const zeiten = new Set(vergangenheit.map((f) => f.zeit));
  const regelVergangenheit =
    zeiten.size === 2
      ? "Perfekt: Hilfsverb im Präsens (hat, ist) und Partizip II. Plusquamperfekt: Hilfsverb im Präteritum (hatte, war) und Partizip II."
      : zeiten.has("plusquamperfekt")
        ? "Das Plusquamperfekt besteht aus dem Präteritum von «haben» oder «sein» (hatte, war) und dem Partizip II."
        : "Das Perfekt besteht aus dem Präsens von «haben» oder «sein» und dem Partizip II.";

  return [
    // Die Regel steht nur bei den zusammengesetzten Zeiten: Der Weg soll auf dem iPad ohne
    // langes Scrollen lesbar bleiben.
    ...schritt("Präsens:", von("praesens")),
    ...schritt("Präteritum:", von("praeteritum")),
    ...schritt(regelVergangenheit, vergangenheit),
    ...schritt("Das Futur besteht aus dem Präsens von «werden» und dem Infinitiv.", von("futur")),
  ];
}

const stufe = (punkte: number, leicht: number, schwer: number): 1 | 2 | 3 =>
  punkte <= leicht ? 1 : punkte >= schwer ? 3 : 2;

const BUCHSTABEN = ["a", "b", "c", "d", "e"];
const nummer = (i: number) => String(i + 1).padStart(2, "0");

function fragenBilden(z: Zufall, verben: Verb[], muster: readonly Zeit[]): Frage[] {
  // Präsens zuerst an Verben vergeben, bei denen es etwas zu üben gibt.
  const frei = [...verben];
  const zeiten = z.mische(muster);
  const zugeteilt = new Map<number, Verb>();
  const nimm = (stelle: number, wahl: (v: Verb) => boolean) => {
    const treffer = frei.findIndex(wahl);
    const [v] = frei.splice(treffer < 0 ? 0 : treffer, 1);
    if (v) zugeteilt.set(stelle, v);
  };
  zeiten.forEach((zeit, i) => zeit === "praesens" && nimm(i, praesensLohnt));
  zeiten.forEach((_zeit, i) => zugeteilt.has(i) || nimm(i, () => true));

  return z.suche(() => {
    const personen = z.mische(ALLE_PERSONEN);
    const fragen = zeiten.map((zeit, i): Frage => {
      const person = an(personen, i);
      const pronomen = person === 2 ? z.aus(["er", "sie", "es"]) : an(PRONOMEN, person);
      const v = zugeteilt.get(i);
      if (!v) throw new Error("Zu wenige Verben für das Set.");
      return { v, zeit, person, pronomen };
    });
    const passt = fragen.every(
      ({ v, zeit, person }) =>
        eindeutig(v, zeit, person) &&
        // Im Präsens sind du, er und ihr die Formen, bei denen etwas passiert.
        (zeit !== "praesens" || person === 1 || person === 2 || person === 4),
    );
    return passt ? fragen : null;
  });
}

/** Die 14 Sets zu D2: je fünf Formen von fünf Verben in gemischten Zeiten und Personen. */
export function setsBilden(): Aufgabe[] {
  const ANZAHL = 14;
  const z = zufall("dz-02");
  const frei = VERBEN.filter((v) => !ORIGINALE_D2.includes(v.infinitiv));
  const unregelmaessig = z.mische(frei.filter((v) => !v.regelmaessig));
  const regelmaessig = z.mische(frei.filter((v) => v.regelmaessig));

  return Array.from({ length: ANZAHL }, (_, i): Aufgabe => {
    // Pro Set ein regelmässiges und vier unregelmässige Verben, jedes Verb nur einmal im Pool.
    const verben = z.mische([an(regelmaessig, i), ...unregelmaessig.slice(4 * i, 4 * i + 4)]);
    const fragen = fragenBilden(z, verben, an(ZEITMUSTER, i % ZEITMUSTER.length));
    const punkte = fragen.reduce((summe, frage) => summe + punkteBilden(frage), 0);
    return {
      id: `dz-02-${nummer(i)}`,
      fach: "deutsch",
      thema: "D2",
      quelle: { art: "generiert" },
      umfang: "set",
      schwierigkeit: stufe(punkte, 7, 11),
      text:
        "Bilde die verlangten Verbformen und schreibe sie fehlerfrei. Bei zusammengesetzten Zeitformen gehören alle Verbteile in die Lücke.\n\nBeispiel: kochen → Perfekt, 2. Person Singular: du ______ → **hast gekocht**",
      items: fragen.map((frage, k) => itemBilden(frage, an(BUCHSTABEN, k))),
      loesungsweg: loesungswegBilden(fragen),
      geprueft: false,
    };
  });
}

// ---------------------------------------------------------------------------------------
// D3: Verbformen bestimmen
// ---------------------------------------------------------------------------------------

export type Subjekt = {
  /** Am Satzanfang: «Ihr beide» */
  anfang: string;
  /** Im Satz: «ihr beide» */
  mitte: string;
  person: Person;
  /** Das Pronomen, durch das sich das Subjekt ersetzen lässt. */
  pronomen: string;
  /** Die Person ist nicht auf den ersten Blick zu sehen: «Mia und ich» ist «wir». */
  knifflig: boolean;
};

function subjekt(anfang: string, person: Person, optionen: Partial<Subjekt> = {}): Subjekt {
  return {
    anfang,
    mitte: anfang.charAt(0).toLowerCase() + anfang.slice(1),
    person,
    pronomen: an(PRONOMEN, person),
    knifflig: false,
    ...optionen,
  };
}

export const SUBJEKTE: readonly Subjekt[] = [
  subjekt("Ich", 0),
  subjekt("Du", 1),
  subjekt("Er", 2),
  subjekt("Sie", 2, { pronomen: "sie" }),
  subjekt("Lena", 2, { mitte: "Lena", pronomen: "sie" }),
  subjekt("Jonas", 2, { mitte: "Jonas" }),
  subjekt("Meine Schwester", 2, { pronomen: "sie" }),
  subjekt("Der neue Schüler", 2),
  subjekt("Unsere Trainerin", 2, { pronomen: "sie" }),
  subjekt("Das Mädchen", 2, { pronomen: "es" }),
  subjekt("Niemand", 2, { knifflig: true }),
  subjekt("Wir", 3),
  subjekt("Wir beide", 3),
  subjekt("Mia und ich", 3, { mitte: "Mia und ich", knifflig: true }),
  subjekt("Mein Bruder und ich", 3, { knifflig: true }),
  subjekt("Meine Freunde und ich", 3, { knifflig: true }),
  subjekt("Ihr", 4),
  subjekt("Ihr beide", 4),
  subjekt("Ihr zwei", 4),
  subjekt("Ihr alle", 4),
  subjekt("Die Kinder", 5),
  subjekt("Mia und Luca", 5, { mitte: "Mia und Luca" }),
  subjekt("Meine Eltern", 5),
  subjekt("Die Zwillinge", 5),
  subjekt("Die beiden Brüder", 5),
];

const NUR_PRONOMEN = ["Ich", "Du", "Er", "Sie", "Wir", "Ihr"];

/** Angaben für den Satzanfang, die zur Zeitform passen. */
const ANGABEN: Record<Zeit, readonly string[]> = {
  praesens: ["Heute", "Diesmal"],
  praeteritum: ["Gestern", "Letzte Woche", "Am Sonntag", "Damals"],
  perfekt: ["Gestern", "Am Samstag", "Letzte Woche"],
  plusquamperfekt: ["Kurz zuvor", "Am Tag zuvor", "Schon vorher"],
  futur: ["Morgen", "Bald", "Später"],
};

/** Personalform und, bei zusammengesetzten Zeiten, der Verbteil am Satzende. */
function verbteile(v: Verb, zeit: Zeit, person: Person): { finit: string; schluss?: string } {
  const [finit = "", schluss] = an(formen(v, zeit, person), 0).split(" ");
  return schluss === undefined ? { finit } : { finit, schluss };
}

/**
 * Ein Aussagesatz mit dem Verb an zweiter Stelle. Partizip und Infinitiv stehen am Schluss:
 * «Mia und ich haben einen Brief geschrieben.», «Morgen werdet ihr beide nach Rom fliegen.»
 */
export function satz(v: Verb, zeit: Zeit, s: Subjekt, angabe?: string): string {
  const { finit, schluss } = verbteile(v, zeit, s.person);
  const rest = schluss === undefined ? v.ergaenzung : `${v.ergaenzung} ${schluss}`;
  return angabe === undefined ? `${s.anfang} ${finit} ${rest}.` : `${angabe} ${finit} ${s.mitte} ${rest}.`;
}

type Bestimmung = { v: Verb; zeit: Zeit; s: Subjekt; angabe?: string };

function punkteBestimmen({ v, zeit, s }: Bestimmung): number {
  const subjektPunkte = s.knifflig ? 2 : NUR_PRONOMEN.includes(s.anfang) ? 0 : 1;
  const zeitPunkte: Record<Zeit, number> = {
    praesens: 0,
    praeteritum: v.regelmaessig ? 0 : 1,
    perfekt: 1,
    plusquamperfekt: 2,
    futur: 0,
  };
  return subjektPunkte + zeitPunkte[zeit];
}

function erklaerePerson({ v, zeit, s }: Bestimmung): string {
  const person = an(PERSONEN, s.person);
  if (s.anfang === "Sie") {
    return `«sie» meint hier eine einzelne Person, das zeigt die Verbform «${verbteile(v, zeit, s.person).finit}»: ${person}`;
  }
  if (NUR_PRONOMEN.includes(s.anfang)) return `«${s.mitte}» ist die ${person}`;
  if (s.anfang === "Niemand") return `«niemand» ist wie «er» eine einzelne Person: ${person}`;
  return `«${s.mitte}» lässt sich durch «${s.pronomen}» ersetzen: ${person}`;
}

function erklaereZeit({ v, zeit, s }: Bestimmung): string {
  const { finit, schluss } = verbteile(v, zeit, s.person);
  const stamm = v.regelmaessig ? "" : ` (Stammformen: ${stammformen(v)})`;
  const [hilfsverb = "haben"] = v.hilfsverb;
  switch (zeit) {
    case "praesens":
      return `«${finit}» ist ein einziges Verb und steht in der Gegenwart: Präsens von «${v.infinitiv}»${stamm}.`;
    case "praeteritum":
      return v.regelmaessig
        ? `«${finit}» ist ein einziges Verb in der Vergangenheit, erkennbar am -te-: Präteritum von «${v.infinitiv}».`
        : `«${finit}» ist ein einziges Verb in der Vergangenheit: Präteritum von «${v.infinitiv}»${stamm}.`;
    case "perfekt":
      return `«${finit} … ${schluss}» besteht aus dem Präsens von «${hilfsverb}» und dem Partizip II: Perfekt von «${v.infinitiv}»${stamm}.`;
    case "plusquamperfekt":
      return `«${finit} … ${schluss}» besteht aus dem Präteritum von «${hilfsverb}» und dem Partizip II: Plusquamperfekt von «${v.infinitiv}»${stamm}.`;
    case "futur":
      return `«${finit} … ${schluss}» besteht aus dem Präsens von «werden» und dem Infinitiv: Futur von «${v.infinitiv}».`;
  }
}

/** 32 Paare aus Person und Zeit, je zwei aufeinanderfolgende verschieden in beidem. */
function kombinationen(z: Zufall, anzahl: number): { person: Person; zeit: Zeit }[] {
  const alle = ALLE_PERSONEN.flatMap((person) => ZEITEN.map((zeit) => ({ person, zeit })));
  return z.suche(() => {
    // Jede Verbindung einmal, die übrigen Plätze füllen zufällige Wiederholungen.
    const rest = z.mische([...alle, ...z.mische(alle).slice(0, anzahl - alle.length)]);
    const ergebnis: { person: Person; zeit: Zeit }[] = [];
    while (rest.length > 0) {
      const erstes = rest.shift();
      if (!erstes) return null;
      const stelle = rest.findIndex((k) => k.person !== erstes.person && k.zeit !== erstes.zeit);
      if (stelle < 0) return null;
      ergebnis.push(erstes, ...rest.splice(stelle, 1));
    }
    return ergebnis;
  });
}

function itemsBestimmen(bestimmung: Bestimmung, erste: number): Item[] {
  const text = satz(bestimmung.v, bestimmung.zeit, bestimmung.s, bestimmung.angabe);
  return [
    {
      id: an(BUCHSTABEN, erste),
      frage: `**${text}** Person und Zahl?`,
      format: "auswahl",
      optionen: [...PERSONEN],
      loesung: bestimmung.s.person,
    },
    {
      id: an(BUCHSTABEN, erste + 1),
      frage: `**${text}** Zeitform?`,
      format: "auswahl",
      optionen: ZEITEN.map((zeit) => ZEITNAMEN[zeit]),
      loesung: ZEITEN.indexOf(bestimmung.zeit),
    },
  ];
}

/** Die 16 Sets zu D3: je zwei Sätze, zu bestimmen sind Person und Zahl sowie die Zeitform. */
export function setsBestimmen(): Aufgabe[] {
  const ANZAHL = 16;
  const z = zufall("dz-03");
  const frei = VERBEN.filter((v) => !ORIGINALE_D3.includes(v.infinitiv));
  // Zuerst die Verben, die in D2 fehlen, weil sie dort in den Originalen stehen.
  const vorrat = [
    ...z.mische(frei.filter((v) => ORIGINALE_D2.includes(v.infinitiv))),
    ...z.mische(frei.filter((v) => !ORIGINALE_D2.includes(v.infinitiv))),
  ];
  // Subjekte der Reihe nach, damit sich keines häuft.
  const schlangen = new Map<Person, Subjekt[]>();
  const naechstesSubjekt = (person: Person): Subjekt => {
    let schlange = schlangen.get(person) ?? [];
    if (schlange.length === 0) schlange = z.mische(SUBJEKTE.filter((s) => s.person === person));
    const [s, ...uebrige] = schlange;
    schlangen.set(person, uebrige);
    if (!s) throw new Error(`Kein Subjekt für die ${an(PERSONEN, person)}.`);
    return s;
  };

  const bestimmungen = kombinationen(z, 2 * ANZAHL).map(({ person, zeit }): Bestimmung => {
    // Im Satz steht genau eine Form. Verben mit zwei Hilfsverben stehen deshalb nie im
    // Perfekt oder Plusquamperfekt, Formen mit zwei Varianten (du brietest, du brietst) fehlen.
    const stelle = vorrat.findIndex((v) => eindeutig(v, zeit, person) && formen(v, zeit, person).length === 1);
    const [v] = stelle < 0 ? [] : vorrat.splice(stelle, 1);
    if (!v) throw new Error("Zu wenige Verben für die Sätze.");
    const s = naechstesSubjekt(person);
    return z.ganz(0, 1) === 1 ? { v, zeit, s, angabe: z.aus(ANGABEN[zeit]) } : { v, zeit, s };
  });

  return Array.from({ length: ANZAHL }, (_, i): Aufgabe => {
    const paar = [an(bestimmungen, 2 * i), an(bestimmungen, 2 * i + 1)];
    const punkte = paar.reduce((summe, b) => summe + punkteBestimmen(b), 0);
    return {
      id: `dz-03-${nummer(i)}`,
      fach: "deutsch",
      thema: "D3",
      quelle: { art: "generiert" },
      umfang: "set",
      schwierigkeit: stufe(punkte, 2, 5),
      text:
        "Bestimme die Personal- und Zeitform der Verben in den folgenden Sätzen.\n\nBeispiel: Der Hund bellt laut. → 3. Person Singular, Präsens",
      items: paar.flatMap((b, k) => itemsBestimmen(b, 2 * k)),
      loesungsweg: [
        `Person und Zahl: Suche das Subjekt (Wer?) und ersetze es durch ein Pronomen. ${paar
          .map((b, k) => `Im ${k === 0 ? "ersten" : "zweiten"} Satz gilt: ${erklaerePerson(b)}.`)
          .join(" ")}`,
        `Zeitform im ersten Satz: Achte auf alle Verbteile. ${erklaereZeit(an(paar, 0))}`,
        `Zeitform im zweiten Satz: ${erklaereZeit(an(paar, 1))}`,
      ],
      geprueft: false,
    };
  });
}
