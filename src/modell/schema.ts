import { z } from "zod";
import type { Aufgabe, Item } from "./typen";

// Das Schema prüft die Form der Daten. Was sich nur über mehrere Felder hinweg prüfen lässt
// (z.B. "die Lösung zeigt auf eine vorhandene Option"), steht in validierung.ts.

const text = z.string().min(1);
const ganz = z.number().int().min(0);
const basis = { id: text, frage: text.optional() };
const rechnung = text.optional();
const groesse = z.strictObject({ wert: z.number().min(0), einheit: text });
const zeit = z.strictObject({ h: ganz, min: ganz });

export const itemSchema: z.ZodType<Item> = z.discriminatedUnion("format", [
  z.strictObject({
    ...basis,
    format: z.literal("zahl"),
    loesung: z.number(),
    einheit: text.optional(),
    rechnung,
  }),
  z.strictObject({ ...basis, format: z.literal("groesse"), loesung: groesse, rechnung }),
  z.strictObject({
    ...basis,
    format: z.literal("zwei_einheiten"),
    loesung: z.strictObject({ gross: groesse, klein: groesse }),
    auchEinzeln: z.boolean().optional(),
    rechnung,
  }),
  z.strictObject({ ...basis, format: z.literal("uhrzeit"), loesung: zeit, rechnung }),
  z.strictObject({ ...basis, format: z.literal("dauer"), loesung: zeit, rechnung }),
  z.strictObject({
    ...basis,
    format: z.literal("bruch"),
    loesung: z.strictObject({ zaehler: ganz, nenner: ganz }),
    rechnung,
  }),
  z.strictObject({
    ...basis,
    format: z.literal("zahlenliste"),
    loesung: z.array(z.number()).min(1),
  }),
  z.strictObject({
    ...basis,
    format: z.literal("mehrere_zahlen"),
    felder: z.array(text).min(1),
    loesung: z.array(z.number()).min(1),
    rechnung: z.array(text).optional(),
  }),
  z.strictObject({
    ...basis,
    format: z.literal("auswahl"),
    optionen: z.array(text).min(2),
    loesung: ganz,
  }),
  z.strictObject({
    ...basis,
    format: z.literal("zuordnung"),
    elemente: z.array(text).min(1),
    kategorien: z.array(text).min(2),
    loesung: z.array(text).min(1),
  }),
  z.strictObject({
    ...basis,
    format: z.literal("text_liste"),
    loesung: text,
    akzeptiert: z.array(text).optional(),
    toleriert: z.array(text).optional(),
    teilweise: z.array(z.strictObject({ antwort: text, hinweis: text })).optional(),
    falsch: z.array(z.strictObject({ antwort: text, hinweis: text })).optional(),
    grossKlein: z.enum(["beachten", "ignorieren"]).optional(),
    gruppe: text.optional(),
  }),
  z.strictObject({
    ...basis,
    format: z.literal("markieren"),
    modus: z.enum(["wort", "luecke"]),
    stellen: z.array(text).min(1),
    korrekturen: z.array(text).min(1).optional(),
    loesung: z.array(
      z.strictObject({ stelle: ganz, korrektur: text, akzeptiert: z.array(text).optional() }),
    ),
  }),
  z.strictObject({ ...basis, format: z.literal("selbstkontrolle"), loesung: text }),
]);

export const aufgabeSchema: z.ZodType<Aufgabe> = z.strictObject({
  id: text,
  fach: z.enum(["mathe", "deutsch"]),
  thema: text,
  quelle: z.strictObject({
    art: z.enum(["original", "variante", "generiert"]),
    jahr: z.number().int().optional(),
    nummer: text.optional(),
  }),
  umfang: z.enum(["pruefung", "kurz", "set"]),
  schwierigkeit: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  stamm: text.optional(),
  text,
  bild: text.optional(),
  tabelle: z.array(z.array(z.string())).min(1).optional(),
  items: z.array(itemSchema).min(1),
  loesungsweg: z.array(text),
  geprueft: z.boolean(),
});
