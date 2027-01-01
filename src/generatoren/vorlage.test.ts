import { expect, test } from "vitest";
import type { Aufgabe } from "../modell/typen";
import { type Definition, bildeVarianten, vorlage } from "./vorlage";

const ORIGINAL: Aufgabe = {
  id: "m-2099-01",
  fach: "mathe",
  thema: "M4",
  quelle: { art: "original", jahr: 2099, nummer: "1" },
  umfang: "pruefung",
  schwierigkeit: 2,
  text: "3 Hefte kosten 6 Fr. Wie viel kosten 5 Hefte?",
  bild: "bilder/m-2099-01.png",
  items: [{ id: "a", format: "zahl", loesung: 10, einheit: "Fr.", rechnung: "6 / 3 * 5" }],
  loesungsweg: ["Ein Heft kostet 6 : 3 = 2 Fr.", "5 · 2 = 10 Fr."],
  geprueft: true,
};

const DEFINITION: Definition<{ anzahl: number; preis: number; gesucht: number }> = {
  original: "m-2099-01",
  werte: { anzahl: 3, preis: 2, gesucht: 5 },
  ziehe: (z) => ({ anzahl: z.ganz(2, 9), preis: z.ganz(2, 9), gesucht: z.ganz(2, 12) }),
  baue: ({ anzahl, preis, gesucht }) => ({
    text: `${anzahl} Hefte kosten ${anzahl * preis} Fr. Wie viel kosten ${gesucht} Hefte?`,
    items: [
      {
        id: "a",
        format: "zahl",
        loesung: gesucht * preis,
        einheit: "Fr.",
        rechnung: `${anzahl * preis} / ${anzahl} * ${gesucht}`,
      },
    ],
    loesungsweg: [
      `Ein Heft kostet ${anzahl * preis} : ${anzahl} = ${preis} Fr.`,
      `${gesucht} · ${preis} = ${gesucht * preis} Fr.`,
    ],
  }),
};
const HEFTE = vorlage(DEFINITION);

test("das Vorbild der Vorlage entspricht mit den Originalzahlen der Originalaufgabe", () => {
  const { text, items, loesungsweg } = ORIGINAL;
  expect(HEFTE.vorbild()).toEqual({ text, items, loesungsweg });
});

test("eine Variante übernimmt Fach, Thema, Umfang und Schwierigkeit und nennt ihre Herkunft", () => {
  const [erste] = bildeVarianten(HEFTE, ORIGINAL, 1);
  expect(erste).toMatchObject({
    id: "m-2099-01-v1",
    fach: "mathe",
    thema: "M4",
    umfang: "pruefung",
    schwierigkeit: 2,
    quelle: { art: "variante", jahr: 2099, nummer: "1" },
    geprueft: true,
  });
});

test("Varianten sind bei jedem Aufruf dieselben", () => {
  expect(bildeVarianten(HEFTE, ORIGINAL, 4)).toEqual(bildeVarianten(HEFTE, ORIGINAL, 4));
});

test("Varianten unterscheiden sich vom Original und untereinander", () => {
  const varianten = bildeVarianten(HEFTE, ORIGINAL, 6);
  const texte = [ORIGINAL.text, ...varianten.map((variante) => variante.text)];
  expect(new Set(texte).size).toBe(7);
  expect(varianten.map((variante) => variante.id)).toEqual([
    "m-2099-01-v1",
    "m-2099-01-v2",
    "m-2099-01-v3",
    "m-2099-01-v4",
    "m-2099-01-v5",
    "m-2099-01-v6",
  ]);
});

test("eine frühere Variante bleibt gleich, wenn später mehr Varianten verlangt werden", () => {
  expect(bildeVarianten(HEFTE, ORIGINAL, 5).slice(0, 2)).toEqual(bildeVarianten(HEFTE, ORIGINAL, 2));
});

test("das Bild des Originals bleibt nur, wenn die Vorlage es verlangt", () => {
  expect(bildeVarianten(HEFTE, ORIGINAL, 1)[0]?.bild).toBeUndefined();
  const mitBild = vorlage({ ...DEFINITION, mitBild: true });
  expect(bildeVarianten(mitBild, ORIGINAL, 1)[0]?.bild).toBe("bilder/m-2099-01.png");
});

test("lässt sich keine neue Variante finden, gibt es einen Fehler mit der ID", () => {
  const starr = vorlage({ ...DEFINITION, ziehe: () => DEFINITION.werte });
  expect(() => bildeVarianten(starr, ORIGINAL, 1)).toThrow(/m-2099-01/);
});
