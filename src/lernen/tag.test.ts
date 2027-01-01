import { describe, expect, test } from "vitest";
import type { Aufgabe, Bewertung, Fortschritt } from "../modell/typen";
import { deutsch, fortschritt, mathe } from "./testhilfen";
import {
  abzeichenGezeigt,
  aktuelleUebung,
  beginneTag,
  merkeItem,
  schliesseUebung,
  zusatzHeute,
} from "./tag";
import { bildeUebungen } from "./uebungen";

const HEUTE = "2027-01-06";

const POOL: Aufgabe[] = [
  mathe("p-1", "M4"),
  mathe("p-2", "M5"),
  mathe("k-1", "M1"),
  mathe("k-2", "M2"),
  deutsch("s-1", "D1"),
  deutsch("s-2", "D2"),
  deutsch("s-3", "D3"),
  deutsch("s-4", "D4"),
];
const UEBUNGEN = bildeUebungen(POOL);

/** Löst die ganze Tageseinheit mit derselben Bewertung für jede Aufgabe. */
function loeseTag(stand: Fortschritt, tag: string, bewertung: Bewertung = "richtig"): Fortschritt {
  let neu = beginneTag(stand, UEBUNGEN, tag);
  for (const id of neu.tage[tag]?.plan ?? []) {
    neu = schliesseUebung(neu, tag, id, { a: bewertung });
  }
  return neu;
}

describe("beginneTag", () => {
  test("legt den Plan für heute an", () => {
    const stand = beginneTag(fortschritt(), UEBUNGEN, HEUTE);
    expect(stand.tage[HEUTE]).toMatchObject({ erledigt: false, ergebnis: {}, weg: {} });
    expect(stand.tage[HEUTE]?.plan).toHaveLength(4);
  });

  test("lässt einen begonnenen Tag unverändert", () => {
    const begonnen = schliesseUebung(beginneTag(fortschritt(), UEBUNGEN, HEUTE), HEUTE, "p-1", {
      a: "richtig",
    });
    expect(beginneTag(begonnen, UEBUNGEN, HEUTE)).toBe(begonnen);
  });

  test("streicht Aufgaben aus dem Plan, die es nicht mehr gibt", () => {
    const begonnen = beginneTag(fortschritt(), UEBUNGEN, HEUTE);
    const plan = begonnen.tage[HEUTE]!.plan;
    const ohneErste = UEBUNGEN.filter((uebung) => uebung.id !== plan[0]);
    expect(beginneTag(begonnen, ohneErste, HEUTE).tage[HEUTE]?.plan).toEqual(plan.slice(1));
  });
});

describe("aktuelleUebung", () => {
  test("ist die erste Aufgabe des Plans ohne Ergebnis", () => {
    const begonnen = beginneTag(fortschritt(), UEBUNGEN, HEUTE);
    const plan = begonnen.tage[HEUTE]!.plan;
    expect(aktuelleUebung(begonnen, UEBUNGEN, HEUTE)).toMatchObject({
      uebung: { id: plan[0] },
      stelle: 0,
    });
    const weiter = schliesseUebung(begonnen, HEUTE, plan[0]!, { a: "falsch" });
    expect(aktuelleUebung(weiter, UEBUNGEN, HEUTE)).toMatchObject({
      uebung: { id: plan[1] },
      stelle: 1,
    });
  });

  test("ist leer, wenn der Tag nicht begonnen oder erledigt ist", () => {
    expect(aktuelleUebung(fortschritt(), UEBUNGEN, HEUTE)).toBeNull();
    expect(aktuelleUebung(loeseTag(fortschritt(), HEUTE), UEBUNGEN, HEUTE)).toBeNull();
  });
});

describe("merkeItem", () => {
  const begonnen = beginneTag(fortschritt(), UEBUNGEN, HEUTE);

  test("merkt sich Bewertung und Antwort der angefangenen Aufgabe", () => {
    let stand = merkeItem(begonnen, HEUTE, "s-1", "a", "richtig", 1);
    stand = merkeItem(stand, HEUTE, "s-1", "b", "falsch", 0);
    expect(stand.tage[HEUTE]?.laufend).toEqual({
      uebung: "s-1",
      ergebnisse: { a: "richtig", b: "falsch" },
      antworten: { a: 1, b: 0 },
    });
  });

  test("beginnt bei einer anderen Aufgabe neu", () => {
    const stand = merkeItem(merkeItem(begonnen, HEUTE, "s-1", "a", "richtig", 1), HEUTE, "s-2", "a", "falsch", 0);
    expect(stand.tage[HEUTE]?.laufend).toEqual({
      uebung: "s-2",
      ergebnisse: { a: "falsch" },
      antworten: { a: 0 },
    });
  });
});

describe("schliesseUebung", () => {
  const begonnen = beginneTag(fortschritt(), UEBUNGEN, HEUTE);
  const plan = begonnen.tage[HEUTE]!.plan;
  const erste = plan[0]!;

  test("hält das Ergebnis der Aufgabe für den Tag fest", () => {
    const stand = schliesseUebung(begonnen, HEUTE, erste, { a: "richtig", b: "falsch" });
    expect(stand.tage[HEUTE]?.ergebnis).toEqual({ [erste]: "teilweise" });
  });

  test("führt den Lernstand der Aufgabe nach", () => {
    const stand = schliesseUebung(begonnen, HEUTE, erste, { a: "richtig" });
    expect(stand.aufgaben[erste]).toEqual({
      fach: 3,
      faelligAm: "2027-01-13",
      versuche: [{ datum: HEUTE, bewertung: "richtig" }],
    });
  });

  test("hält die Antwort auf die Frage zum Lösungsweg fest", () => {
    const stand = schliesseUebung(begonnen, HEUTE, erste, { a: "richtig" }, "teilweise");
    expect(stand.tage[HEUTE]?.weg).toEqual({ [erste]: "teilweise" });
  });

  test("räumt die angefangene Aufgabe weg", () => {
    const mitten = merkeItem(begonnen, HEUTE, erste, "a", "richtig", "7");
    expect(schliesseUebung(mitten, HEUTE, erste, { a: "richtig" }).tage[HEUTE]?.laufend).toBeUndefined();
  });

  test("der Tag ist erst nach der letzten Aufgabe erledigt", () => {
    let stand = begonnen;
    for (const id of plan.slice(0, 3)) stand = schliesseUebung(stand, HEUTE, id, { a: "richtig" });
    expect(stand.tage[HEUTE]?.erledigt).toBe(false);
    expect(stand.sterne[HEUTE]).toBeUndefined();
    stand = schliesseUebung(stand, HEUTE, plan[3]!, { a: "richtig" });
    expect(stand.tage[HEUTE]?.erledigt).toBe(true);
  });

  test("ein erledigter Tag erhält seine Sterne und erhöht die Serie", () => {
    const stand = loeseTag(fortschritt(), HEUTE);
    expect(stand.sterne[HEUTE]).toBe(3);
    expect(stand.serie).toEqual({ aktuell: 1, laengste: 1, jokerWoche: null });
  });

  test("ein schlechter Tag gibt trotzdem einen Stern", () => {
    expect(loeseTag(fortschritt(), HEUTE, "falsch").sterne[HEUTE]).toBe(1);
  });

  test("eine Zusatzaufgabe zählt für den Lernstand, aber nicht für den Tag", () => {
    const erledigt = loeseTag(fortschritt(), HEUTE);
    const zusatz = UEBUNGEN.find((uebung) => !plan.includes(uebung.id))!;
    const stand = schliesseUebung(erledigt, HEUTE, zusatz.id, { a: "falsch" });
    expect(stand.aufgaben[zusatz.id]?.fach).toBe(1);
    expect(stand.tage[HEUTE]).toEqual(erledigt.tage[HEUTE]);
    expect(stand.sterne).toEqual(erledigt.sterne);
    expect(stand.serie).toEqual(erledigt.serie);
  });
});

describe("zusatzHeute", () => {
  test("zählt die heute gelösten Aufgaben ausserhalb des Plans", () => {
    const erledigt = loeseTag(fortschritt(), HEUTE);
    const plan = erledigt.tage[HEUTE]!.plan;
    expect(zusatzHeute(erledigt, HEUTE)).toBe(0);
    const zusatz = UEBUNGEN.find((uebung) => !plan.includes(uebung.id))!;
    expect(zusatzHeute(schliesseUebung(erledigt, HEUTE, zusatz.id, { a: "richtig" }), HEUTE)).toBe(1);
  });
});

describe("Abzeichen", () => {
  const dreiTage = ["2027-01-04", "2027-01-05", "2027-01-06"].reduce(
    (stand, tag) => loeseTag(stand, tag),
    fortschritt(),
  );

  test("nach drei Tagen in Folge gibt es das erste Serien-Abzeichen", () => {
    expect(dreiTage.serie.aktuell).toBe(3);
    expect(dreiTage.abzeichen).toEqual({ "serie-3": "2027-01-06" });
    expect(dreiTage.abzeichenNeu).toEqual(["serie-3"]);
  });

  test("nach zwei Tagen noch nicht", () => {
    const zwei = loeseTag(loeseTag(fortschritt(), "2027-01-04"), "2027-01-05");
    expect(zwei.abzeichen).toEqual({});
  });

  test("ein Abzeichen wird genau einmal vergeben", () => {
    const vier = loeseTag(abzeichenGezeigt(dreiTage), "2027-01-07");
    expect(vier.abzeichen).toEqual({ "serie-3": "2027-01-06" });
    expect(vier.abzeichenNeu).toEqual([]);
  });

  test("auch nach einer neuen Serie bleibt es beim ersten Datum", () => {
    const spaeter = ["2027-01-20", "2027-01-21", "2027-01-22"].reduce(
      (stand, tag) => loeseTag(stand, tag),
      abzeichenGezeigt(dreiTage),
    );
    expect(spaeter.serie.aktuell).toBe(3);
    expect(spaeter.abzeichen).toEqual({ "serie-3": "2027-01-06" });
    expect(spaeter.abzeichenNeu).toEqual([]);
  });

  test("nach dem Einblenden ist die Liste der neuen Abzeichen leer", () => {
    expect(abzeichenGezeigt(dreiTage).abzeichenNeu).toEqual([]);
    expect(abzeichenGezeigt(dreiTage).abzeichen).toEqual(dreiTage.abzeichen);
  });
});
