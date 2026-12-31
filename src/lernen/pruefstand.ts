import { z } from "zod";
import type { Aufgabe } from "../modell/typen";

/**
 * Was die Eltern im Prüfmodus zu einer Aufgabe festhalten. Fehlt `status`, gilt das Feld
 * `geprueft` der Aufgabe.
 */
export type Freigabe = { status?: "frei" | "gesperrt"; notiz?: string };

/**
 * Der Stand des Prüfmodus. Er liegt im Repository (`src/daten/freigaben.json`) und, mit den
 * Änderungen auf diesem Gerät, im `localStorage`. Der Export aus dem Prüfmodus hat dieselbe
 * Form und ersetzt die Datei im Repository.
 */
export type Pruefstand = { version: 1; aufgaben: Record<string, Freigabe> };

export const SCHLUESSEL_PRUEFSTAND = "zapp-pruefstand";

type Ablage = Pick<Storage, "getItem" | "setItem">;

const schema = z.strictObject({
  version: z.literal(1),
  aufgaben: z.record(
    z.string(),
    z.strictObject({
      status: z.enum(["frei", "gesperrt"]).optional(),
      notiz: z.string().optional(),
    }),
  ),
});

export function leererPruefstand(): Pruefstand {
  return { version: 1, aufgaben: {} };
}

/** Liest einen Prüfstand aus JSON. Liefert `null`, wenn die Form nicht stimmt. */
export function lesePruefstand(daten: unknown): Pruefstand | null {
  const ergebnis = schema.safeParse(daten);
  return ergebnis.success ? (ergebnis.data as Pruefstand) : null;
}

export function istFrei(aufgabe: Aufgabe, stand: Pruefstand): boolean {
  const status = stand.aufgaben[aufgabe.id]?.status;
  return status === undefined ? aufgabe.geprueft : status === "frei";
}

/**
 * Ändert den Eintrag einer Aufgabe im Stand auf dem Gerät. Ausgangspunkt ist, was bisher
 * galt: der Eintrag auf dem Gerät oder, wenn es keinen gibt, der aus dem Repository.
 */
function aendere(
  lokal: Pruefstand,
  repo: Pruefstand,
  id: string,
  aenderung: (bisher: Freigabe) => Freigabe,
): Pruefstand {
  const bisher = lokal.aufgaben[id] ?? repo.aufgaben[id] ?? {};
  return { ...lokal, aufgaben: { ...lokal.aufgaben, [id]: aenderung(bisher) } };
}

export function setzeStatus(
  lokal: Pruefstand,
  repo: Pruefstand,
  id: string,
  status: "frei" | "gesperrt",
): Pruefstand {
  return aendere(lokal, repo, id, (bisher) => ({ ...bisher, status }));
}

/** Eine leere Notiz löscht die Notiz. */
export function setzeNotiz(lokal: Pruefstand, repo: Pruefstand, id: string, notiz: string): Pruefstand {
  return aendere(lokal, repo, id, ({ notiz: _alt, ...rest }) =>
    notiz.trim() === "" ? rest : { ...rest, notiz },
  );
}

/**
 * Für den Export: Was ohnehin in der Aufgabe steht, fällt weg, ebenso leere Einträge. So
 * enthält die Datei nur Abweichungen und Notizen.
 */
export function bereinige(stand: Pruefstand, aufgaben: Aufgabe[]): Pruefstand {
  const vorgabe = new Map(aufgaben.map((aufgabe) => [aufgabe.id, aufgabe.geprueft]));
  const eintraege = Object.entries(stand.aufgaben).flatMap(([id, { status, notiz }]) => {
    const wieAufgabe = status !== undefined && vorgabe.get(id) === (status === "frei");
    const eintrag: Freigabe = {
      ...(status === undefined || wieAufgabe ? {} : { status }),
      ...(notiz === undefined ? {} : { notiz }),
    };
    return Object.keys(eintrag).length > 0 ? [[id, eintrag] as const] : [];
  });
  return { version: 1, aufgaben: Object.fromEntries(eintraege) };
}

/** Der Pool mit `geprueft` nach dem Prüfstand. Nur freigegebene Aufgaben werden geübt. */
export function wendeAn(aufgaben: Aufgabe[], stand: Pruefstand): Aufgabe[] {
  return aufgaben.map((aufgabe) => {
    const frei = istFrei(aufgabe, stand);
    return frei === aufgabe.geprueft ? aufgabe : { ...aufgabe, geprueft: frei };
  });
}

/** Der Stand auf dem Gerät geht dem Stand aus dem Repository vor, Aufgabe für Aufgabe. */
export function verbinde(repo: Pruefstand, lokal: Pruefstand): Pruefstand {
  return { version: 1, aufgaben: { ...repo.aufgaben, ...lokal.aufgaben } };
}

export function ladePruefstand(ablage: Ablage): Pruefstand {
  try {
    const roh = ablage.getItem(SCHLUESSEL_PRUEFSTAND);
    return (roh === null ? null : lesePruefstand(JSON.parse(roh))) ?? leererPruefstand();
  } catch {
    return leererPruefstand();
  }
}

/** Liefert `false`, wenn der Speicher voll oder gesperrt ist. */
export function speicherePruefstand(ablage: Ablage, stand: Pruefstand): boolean {
  try {
    ablage.setItem(SCHLUESSEL_PRUEFSTAND, JSON.stringify(stand));
    return true;
  } catch {
    return false;
  }
}

/** Inhalt der Datei `freigaben.json`: Aufgaben nach ID sortiert, damit Diffs klein bleiben. */
export function alsDatei(stand: Pruefstand): string {
  const ids = Object.keys(stand.aufgaben).sort();
  const aufgaben = Object.fromEntries(ids.map((id) => [id, stand.aufgaben[id]]));
  return `${JSON.stringify({ version: 1, aufgaben }, null, 2)}\n`;
}
