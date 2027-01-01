import { describe, expect, test } from "vitest";
import type { Aufgabe, Fortschritt } from "../modell/typen";
import { planeTag, waehleZusatz } from "./auswahl";
import { deutsch, fortschritt, mathe, stand } from "./testhilfen";
import { bildeUebungen } from "./uebungen";

const HEUTE = "2027-01-10";

const POOL: Aufgabe[] = [
  mathe("p-1", "M4"),
  mathe("p-2", "M5"),
  mathe("p-3", "M6"),
  mathe("k-1", "M1"),
  mathe("k-2", "M2"),
  mathe("k-3", "M1"),
  deutsch("s-1", "D1"),
  deutsch("s-2", "D2"),
  deutsch("s-3", "D3"),
  deutsch("s-4", "D4"),
  deutsch("s-5", "D5"),
];

function plane(aufgaben: Aufgabe[], stand: Fortschritt = fortschritt()) {
  const uebungen = bildeUebungen(aufgaben);
  const { plan, wiederholungen } = planeTag(uebungen, stand, HEUTE);
  const von = (id: string) => uebungen.find((u) => u.id === id)!;
  return { plan, wiederholungen, uebungen: plan.map(von) };
}

describe("planeTag", () => {
  test("ein Tag hat eine Prüfungsaufgabe, eine Kurzaufgabe und zwei Deutsch-Sets", () => {
    const { uebungen } = plane(POOL);
    expect(uebungen.map((u) => u.art)).toEqual(["pruefung", "kurz", "set", "set"]);
  });

  test("am ersten Tag sind alle Aufgaben neu", () => {
    expect(plane(POOL).wiederholungen).toEqual([]);
  });

  test("derselbe Stand ergibt denselben Plan", () => {
    expect(plane(POOL).plan).toEqual(plane(POOL).plan);
  });

  test("die beiden Mathe-Aufgaben stammen aus verschiedenen Themen", () => {
    const pool = [
      mathe("p-1", "M5"),
      mathe("k-1", "M5", { umfang: "kurz", schwierigkeit: 1 }),
      mathe("k-2", "M2", { schwierigkeit: 3 }),
    ];
    expect(plane(pool).plan).toEqual(["p-1", "k-2"]);
  });

  test("die beiden Deutsch-Sets stammen aus verschiedenen Typen", () => {
    const pool = [
      deutsch("s-1", "D7", { schwierigkeit: 1 }),
      deutsch("s-2", "D7", { schwierigkeit: 1 }),
      deutsch("s-3", "D5", { schwierigkeit: 3 }),
    ];
    const themen = plane(pool).uebungen.map((u) => u.aufgabe.thema);
    expect([...themen].sort()).toEqual(["D5", "D7"]);
  });

  test("gibt es zu wenig Typen, darf sich einer wiederholen", () => {
    const pool = [deutsch("s-1", "D7"), deutsch("s-2", "D7")];
    expect([...plane(pool).plan].sort()).toEqual(["s-1", "s-2"]);
  });

  test("neue Aufgaben kommen in aufsteigender Schwierigkeit", () => {
    const pool = [
      mathe("p-1", "M4", { schwierigkeit: 3 }),
      mathe("p-2", "M5", { schwierigkeit: 1 }),
      mathe("p-3", "M6", { schwierigkeit: 2 }),
    ];
    expect(plane(pool).plan).toEqual(["p-2", "p-3"]);
  });

  test("Originale kommen vor den Varianten, auch wenn eine Variante leichter ist", () => {
    const variante = (id: string, teil: Partial<Aufgabe> = {}) =>
      mathe(id, "M4", { quelle: { art: "variante", jahr: 2011, nummer: "4" }, ...teil });
    const pool = [
      variante("m-2011-04-v1", { schwierigkeit: 1 }),
      mathe("m-2011-04", "M4", { schwierigkeit: 3 }),
    ];
    expect(plane(pool).plan[0]).toBe("m-2011-04");
  });

  test("alle ersten Varianten kommen vor den zweiten", () => {
    const variante = (id: string, thema: string) =>
      mathe(id, thema, { quelle: { art: "variante", jahr: 2011, nummer: "4" } });
    const pool = [
      variante("m-2011-04-v2", "M4"),
      variante("m-2011-04-v1", "M4"),
      variante("m-2012-08-v2", "M5"),
      variante("m-2012-08-v1", "M5"),
    ];
    const geuebt = fortschritt({ aufgaben: { "m-2011-04-v1": stand(2, "2027-01-20") } });
    expect(plane(pool, geuebt).plan[0]).toBe("m-2012-08-v1");
  });

  test("Deutsch-Sets aus dem Zusatzpool kommen nach den Sets aus den Prüfungen", () => {
    const pool = [
      deutsch("dz-06-01", "D6", { quelle: { art: "generiert" }, schwierigkeit: 1 }),
      deutsch("d-2012-07", "D6", { schwierigkeit: 2 }),
      deutsch("d-2013-10", "D5", { schwierigkeit: 3 }),
    ];
    expect([...plane(pool).plan].sort()).toEqual(["d-2012-07", "d-2013-10"]);
  });

  test("bei gleicher Schwierigkeit kommt zuerst das Thema, das am wenigsten geübt wurde", () => {
    const pool = [mathe("p-1", "M4"), mathe("p-2", "M4"), mathe("p-3", "M5")];
    const geuebt = fortschritt({ aufgaben: { "p-1": stand(2, "2027-01-20") } });
    expect(plane(pool, geuebt).plan[0]).toBe("p-3");
  });

  test("höchstens zwei fällige Wiederholungen, der Rest ist neu", () => {
    const geuebt = fortschritt({
      aufgaben: {
        "p-1": stand(1, "2027-01-09"),
        "k-1": stand(1, "2027-01-08"),
        "s-1": stand(1, "2027-01-07"),
        "s-2": stand(1, "2027-01-06"),
      },
    });
    const { plan, wiederholungen } = plane(POOL, geuebt);
    expect(plan).toHaveLength(4);
    expect([...wiederholungen].sort()).toEqual(["s-1", "s-2"]);
    expect(plan).not.toContain("p-1");
    expect(plan).not.toContain("k-1");
  });

  test("im selben Fach kommt die am längsten fällige Wiederholung zuerst", () => {
    const geuebt = fortschritt({
      aufgaben: {
        "p-1": stand(1, "2027-01-02"),
        "s-1": stand(1, "2027-01-07"),
        "s-2": stand(1, "2027-01-03"),
      },
    });
    expect([...plane(POOL, geuebt).wiederholungen].sort()).toEqual(["p-1", "s-2"]);
  });

  test("eine Wiederholung aus einem tieferen Fach kommt vor einer, die länger fällig ist", () => {
    const geuebt = fortschritt({
      aufgaben: {
        "s-1": stand(3, "2027-01-02"),
        "s-2": stand(2, "2027-01-05"),
        "s-3": stand(1, "2027-01-09", "falsch"),
      },
    });
    expect([...plane(POOL, geuebt).wiederholungen].sort()).toEqual(["s-2", "s-3"]);
  });

  test("eine Wiederholung steht an der Stelle ihrer Art", () => {
    const geuebt = fortschritt({ aufgaben: { "k-2": stand(1, "2027-01-09") } });
    const { plan, wiederholungen } = plane(POOL, geuebt);
    expect(wiederholungen).toEqual(["k-2"]);
    expect(plan[1]).toBe("k-2");
  });

  test("noch nicht fällige Aufgaben kommen nicht, solange es neue gibt", () => {
    const geuebt = fortschritt({ aufgaben: { "p-1": stand(2, "2027-01-12") } });
    expect(plane(POOL, geuebt).plan).not.toContain("p-1");
  });

  test("gibt es nichts Neues mehr, kommen weitere fällige Wiederholungen", () => {
    const pool = [mathe("p-1", "M4"), mathe("k-1", "M1"), deutsch("s-1", "D1"), deutsch("s-2", "D2")];
    const geuebt = fortschritt({
      aufgaben: {
        "p-1": stand(1, "2027-01-09"),
        "k-1": stand(1, "2027-01-09"),
        "s-1": stand(1, "2027-01-09"),
        "s-2": stand(1, "2027-01-09"),
      },
    });
    const { plan, wiederholungen } = plane(pool, geuebt);
    expect(plan.slice(0, 2)).toEqual(["p-1", "k-1"]);
    expect([...plan].sort()).toEqual(["k-1", "p-1", "s-1", "s-2"]);
    expect([...wiederholungen].sort()).toEqual(["k-1", "p-1", "s-1", "s-2"]);
  });

  test("ist nichts neu und nichts fällig, kommt, was als Nächstes fällig wird", () => {
    const pool = [mathe("p-1", "M4"), mathe("p-2", "M5")];
    const geuebt = fortschritt({
      aufgaben: { "p-1": stand(3, "2027-01-20"), "p-2": stand(2, "2027-01-12") },
    });
    const { plan, wiederholungen } = plane(pool, geuebt);
    expect(plan).toEqual(["p-2", "p-1"]);
    expect(wiederholungen).toEqual([]);
  });

  test("was heute schon geübt wurde, kommt nicht nochmals", () => {
    const pool = [mathe("p-1", "M4"), mathe("p-2", "M5", { schwierigkeit: 3 })];
    const geuebt = fortschritt({
      aufgaben: {
        "p-1": { fach: 1, faelligAm: HEUTE, versuche: [{ datum: HEUTE, bewertung: "falsch" }] },
      },
    });
    expect(plane(pool, geuebt).plan).toEqual(["p-2"]);
  });

  test("fehlen Kurzaufgaben, füllt eine zweite Mathe-Aufgabe die Stelle", () => {
    const pool = [mathe("p-1", "M4"), mathe("p-2", "M5")];
    expect([...plane(pool).plan].sort()).toEqual(["p-1", "p-2"]);
  });
});

describe("waehleZusatz", () => {
  const uebungen = bildeUebungen(POOL);

  test("liefert eine Aufgabe, die heute noch nicht geübt wurde", () => {
    const geuebt = fortschritt({
      aufgaben: Object.fromEntries(
        ["p-1", "k-1", "s-1", "s-2", "s-3"].map((id) => [
          id,
          { fach: 2, faelligAm: "2027-01-13", versuche: [{ datum: HEUTE, bewertung: "richtig" as const }] },
        ]),
      ),
    });
    const zusatz = waehleZusatz(uebungen, geuebt, HEUTE);
    expect(zusatz).not.toBeNull();
    expect(["p-1", "k-1", "s-1", "s-2", "s-3"]).not.toContain(zusatz?.id);
  });

  test("zieht fällige Wiederholungen den neuen Aufgaben vor", () => {
    const geuebt = fortschritt({ aufgaben: { "s-4": stand(1, "2027-01-09") } });
    expect(waehleZusatz(uebungen, geuebt, HEUTE)?.id).toBe("s-4");
  });

  test("zieht unter den fälligen Wiederholungen das tiefste Fach vor", () => {
    const geuebt = fortschritt({
      aufgaben: { "s-4": stand(3, "2027-01-02"), "p-2": stand(1, "2027-01-09", "falsch") },
    });
    expect(waehleZusatz(uebungen, geuebt, HEUTE)?.id).toBe("p-2");
  });

  test("liefert nichts, wenn heute alles geübt wurde", () => {
    const geuebt = fortschritt({
      aufgaben: Object.fromEntries(
        uebungen.map((u) => [
          u.id,
          { fach: 2, faelligAm: "2027-01-13", versuche: [{ datum: HEUTE, bewertung: "richtig" as const }] },
        ]),
      ),
    });
    expect(waehleZusatz(uebungen, geuebt, HEUTE)).toBeNull();
  });
});
