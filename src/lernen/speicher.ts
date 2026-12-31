import { z } from "zod";
import type { Fortschritt } from "../modell/typen";
import { VERSION, leererFortschritt } from "./fortschritt";

/** Der ganze Fortschritt liegt unter diesem einen Schlüssel (Spezifikation, Abschnitt 8). */
export const SCHLUESSEL = "zapp-fortschritt";
/** Hierhin wandert ein Stand, den die App nicht lesen kann. So geht er nicht verloren. */
export const SCHLUESSEL_DEFEKT = "zapp-fortschritt-defekt";

type Ablage = Pick<Storage, "getItem" | "setItem">;

const tag = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const bewertung = z.enum(["richtig", "teilweise", "falsch"]);

const schema = z.strictObject({
  version: z.literal(VERSION),
  aufgaben: z.record(
    z.string(),
    z.strictObject({
      fach: z.number().int().min(1),
      faelligAm: tag,
      versuche: z.array(z.strictObject({ datum: tag, bewertung })),
    }),
  ),
  tage: z.record(
    tag,
    z.strictObject({
      erledigt: z.boolean(),
      plan: z.array(z.string()),
      wiederholungen: z.array(z.string()),
      ergebnis: z.record(z.string(), bewertung),
      weg: z.record(z.string(), z.enum(["ja", "teilweise", "nein"])),
      laufend: z
        .strictObject({
          uebung: z.string(),
          ergebnisse: z.record(z.string(), bewertung),
          antworten: z.record(z.string(), z.unknown()),
        })
        .optional(),
    }),
  ),
  serie: z.strictObject({
    aktuell: z.number().int().min(0),
    laengste: z.number().int().min(0),
    jokerWoche: z.string().nullable(),
  }),
  sterne: z.record(tag, z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)])),
  abzeichen: z.record(z.string(), tag),
  abzeichenNeu: z.array(z.string()),
  elternBelohnungen: z.record(z.string(), z.string()),
});

/** Liest den Fortschritt. Ein Stand, der sich nicht lesen lässt, wird beiseitegelegt. */
export function ladeFortschritt(ablage: Ablage): Fortschritt {
  const roh = ablage.getItem(SCHLUESSEL);
  if (roh === null) return leererFortschritt();
  try {
    return schema.parse(JSON.parse(roh)) as Fortschritt;
  } catch {
    try {
      ablage.setItem(SCHLUESSEL_DEFEKT, roh);
    } catch {
      // Ohne Platz für die Kopie bleibt nur der leere Anfang.
    }
    return leererFortschritt();
  }
}

/** Schreibt den Fortschritt. Liefert `false`, wenn der Speicher voll oder gesperrt ist. */
export function speichereFortschritt(ablage: Ablage, fortschritt: Fortschritt): boolean {
  try {
    ablage.setItem(SCHLUESSEL, JSON.stringify(fortschritt));
    return true;
  } catch {
    return false;
  }
}
