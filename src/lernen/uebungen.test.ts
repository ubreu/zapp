import { describe, expect, test } from "vitest";
import { ORIGINALE } from "../daten";
import type { Item } from "../modell/typen";
import { deutsch, items, mathe } from "./testhilfen";
import { bildeUebungen } from "./uebungen";

function gruppen(...groessen: number[]): Item[] {
  return groessen.flatMap((anzahl, g) =>
    Array.from({ length: anzahl }, (_, i): Item => ({
      id: `${g}-${i}`,
      format: "text_liste",
      loesung: `wort${g}${i}`,
      akzeptiert: Array.from({ length: anzahl }, (_, j) => `wort${g}${j}`),
      gruppe: `g${g}`,
    })),
  );
}

const groessen = (aufgaben: Parameters<typeof bildeUebungen>[0]) =>
  bildeUebungen(aufgaben).map((uebung) => uebung.aufgabe.items.length);

describe("bildeUebungen", () => {
  test("lässt nicht freigegebene Aufgaben weg", () => {
    const uebungen = bildeUebungen([mathe("m-1", "M4", { geprueft: false }), mathe("m-2", "M4")]);
    expect(uebungen.map((uebung) => uebung.id)).toEqual(["m-2"]);
  });

  test("eine Mathe-Prüfungsaufgabe ab M4 ist eine Prüfungsaufgabe", () => {
    expect(bildeUebungen([mathe("m-1", "M4")])[0]?.art).toBe("pruefung");
    expect(bildeUebungen([mathe("m-1", "M12")])[0]?.art).toBe("pruefung");
  });

  test.each(["M1", "M2", "M3"])("eine Rechenaufgabe aus %s ist eine Kurzaufgabe", (thema) => {
    expect(bildeUebungen([mathe("m-1", thema)])[0]?.art).toBe("kurz");
  });

  test("eine Aufgabe mit Umfang kurz ist eine Kurzaufgabe", () => {
    expect(bildeUebungen([mathe("m-1", "M5", { umfang: "kurz" })])[0]?.art).toBe("kurz");
  });

  test("ein Deutsch-Set mit höchstens fünf Items bleibt ganz", () => {
    const uebungen = bildeUebungen([deutsch("d-1", "D5", { items: items(5) })]);
    expect(uebungen).toHaveLength(1);
    expect(uebungen[0]).toMatchObject({ id: "d-1", art: "set" });
    expect(uebungen[0]?.aufgabe.items).toHaveLength(5);
  });

  test("ein langes Set wird in gleich grosse Portionen geteilt", () => {
    expect(groessen([deutsch("d-1", "D8", { items: items(14) })])).toEqual([5, 5, 4]);
    expect(groessen([deutsch("d-1", "D2", { items: items(6) })])).toEqual([3, 3]);
  });

  test("Portionen tragen die ID der Aufgabe mit ihrer Nummer", () => {
    const uebungen = bildeUebungen([deutsch("d-1", "D8", { items: items(14) })]);
    expect(uebungen.map((uebung) => uebung.id)).toEqual(["d-1/1", "d-1/2", "d-1/3"]);
  });

  test("Portionen behalten die Reihenfolge der Items und den Text der Aufgabe", () => {
    const uebungen = bildeUebungen([deutsch("d-1", "D8", { items: items(7) })]);
    expect(uebungen.flatMap((uebung) => uebung.aufgabe.items.map((item) => item.id))).toEqual(
      ["a", "b", "c", "d", "e", "f", "g"],
    );
    expect(uebungen[1]?.aufgabe.text).toBe("Set d-1");
  });

  test("Items einer Gruppe bleiben zusammen", () => {
    expect(groessen([deutsch("d-1", "D7", { items: gruppen(2, 2, 2, 2) })])).toEqual([4, 4]);
    expect(groessen([deutsch("d-1", "D6", { items: gruppen(3, 5, 3) })])).toEqual([3, 5, 3]);
    expect(groessen([deutsch("d-1", "D6", { items: gruppen(2, 2, 2, 2, 2) })])).toEqual([4, 4, 2]);
  });

  test("Mathe-Aufgaben werden nicht geteilt", () => {
    const viele = mathe("m-1", "M9", { items: items(7) });
    expect(groessen([viele])).toEqual([7]);
  });
});

describe("Übungen aus den Originalaufgaben", () => {
  const uebungen = bildeUebungen(ORIGINALE);

  test("jedes Item kommt genau einmal vor", () => {
    const erwartet = ORIGINALE.flatMap((a) => a.items.map((item) => `${a.id}:${item.id}`)).sort();
    const erhalten = uebungen
      .flatMap((u) => u.aufgabe.items.map((item) => `${u.aufgabe.id}:${item.id}`))
      .sort();
    expect(erhalten).toEqual(erwartet);
  });

  test("kein Deutsch-Set hat mehr als fünf Items", () => {
    const zuLang = uebungen.filter((u) => u.art === "set" && u.aufgabe.items.length > 5);
    expect(zuLang.map((u) => u.id)).toEqual([]);
  });

  test("die IDs sind eindeutig", () => {
    expect(new Set(uebungen.map((u) => u.id)).size).toBe(uebungen.length);
  });
});
