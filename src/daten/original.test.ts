import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { validiereAufgaben } from "../modell/validierung";
import { lesePruefstand } from "../lernen/pruefstand";
import freigaben from "./freigaben.json";
import { AUFGABEN, FREIGABEN, ORIGINALE } from "./index";

test("der Originalpool besteht die Validierung", () => {
  expect(validiereAufgaben(ORIGINALE)).toEqual([]);
});

test("jede Originalaufgabe nennt Jahr und Nummer und trägt eine ID nach dem Muster m-2014-06", () => {
  for (const aufgabe of ORIGINALE) {
    expect(aufgabe.quelle.art, aufgabe.id).toBe("original");
    const kuerzel = aufgabe.fach === "mathe" ? "m" : "d";
    expect(aufgabe.id).toMatch(new RegExp(`^${kuerzel}-${aufgabe.quelle.jahr}-\\d{2}$`));
  }
});

test("jedes genannte Bild liegt im Ordner public", () => {
  const fehlend = ORIGINALE.filter((a) => a.bild && !existsSync(`public/${a.bild}`));
  expect(fehlend.map((a) => `${a.id}: ${a.bild}`)).toEqual([]);
});

test("die Freigaben aus dem Prüfmodus sind lesbar und gehören zu Aufgaben im Pool", () => {
  expect(lesePruefstand(freigaben)).not.toBeNull();
  const bekannt = new Set(AUFGABEN.map((aufgabe) => aufgabe.id));
  expect(Object.keys(FREIGABEN.aufgaben).filter((id) => !bekannt.has(id))).toEqual([]);
});
