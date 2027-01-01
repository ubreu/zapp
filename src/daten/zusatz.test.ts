import { expect, test } from "vitest";
import { validiereAufgaben } from "../modell/validierung";
import { AUFGABEN, VARIANTEN, ZUSATZ } from "./index";

test("der ganze Pool besteht die Validierung und hat eindeutige IDs", () => {
  expect(validiereAufgaben(AUFGABEN)).toEqual([]);
});

test("Varianten gehören zu Mathematik und sind freigegeben", () => {
  for (const aufgabe of VARIANTEN) {
    expect(aufgabe.fach, aufgabe.id).toBe("mathe");
    expect(aufgabe.quelle.art, aufgabe.id).toBe("variante");
    expect(aufgabe.geprueft, aufgabe.id).toBe(true);
    expect(aufgabe.id).toMatch(/^m-\d{4}-\d{2}-v\d+$/);
  }
});

test("jede Aufgabe des Zusatzpools ist ein Deutsch-Set, das auf die Freigabe wartet", () => {
  for (const aufgabe of ZUSATZ) {
    expect(aufgabe.fach, aufgabe.id).toBe("deutsch");
    expect(aufgabe.quelle, aufgabe.id).toEqual({ art: "generiert" });
    expect(aufgabe.umfang, aufgabe.id).toBe("set");
    expect(aufgabe.geprueft, aufgabe.id).toBe(false);
  }
});

test("die ID einer Zusatzaufgabe nennt ihr Thema: dz-06-03 gehört zu D6", () => {
  for (const aufgabe of ZUSATZ) {
    const nummer = aufgabe.thema.slice(1).padStart(2, "0");
    expect(aufgabe.id).toMatch(new RegExp(`^dz-${nummer}-\\d{2}$`));
  }
});

test("eine Zusatzaufgabe ist genau eine Übung: höchstens fünf Items", () => {
  const zuLang = ZUSATZ.filter((aufgabe) => aufgabe.items.length > 5);
  expect(zuLang.map((aufgabe) => aufgabe.id)).toEqual([]);
});

test("der Zusatzpool schreibt nach Schweizer Art ohne Eszett", () => {
  const mitEszett = ZUSATZ.filter((aufgabe) => JSON.stringify(aufgabe).includes("ß"));
  expect(mitEszett.map((aufgabe) => aufgabe.id)).toEqual([]);
});

test("im Zusatzpool kommt keine Frage zweimal vor", () => {
  const fragen = ZUSATZ.flatMap((aufgabe) =>
    aufgabe.items.flatMap((item) => {
      const kern = item.format === "markieren" ? item.stellen.join(" ") : item.frage;
      return kern ? [`${aufgabe.thema}: ${kern}`] : [];
    }),
  );
  expect(fragen.filter((frage, i) => fragen.indexOf(frage) !== i)).toEqual([]);
});
