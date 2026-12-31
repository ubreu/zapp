import { describe, expect, test } from "vitest";
import mathe2013 from "../daten/original/mathe-2013.json";
import type { Aufgabe } from "../modell/typen";
import { deutsch, mathe } from "./testhilfen";
import { tippFuer } from "./tipp";

const ZWEI: Aufgabe["items"] = [
  { id: "a", format: "zahl", loesung: 7 },
  { id: "b", format: "zahl", loesung: 9 },
];

describe("tippFuer", () => {
  test("der Tipp ist der erste Schritt des Lösungswegs", () => {
    const aufgabe = mathe("m-1", "M4", { loesungsweg: ["3 Wochen sind 21 Tage.", "4 · 21 = 84"] });
    expect(tippFuer(aufgabe, "a")).toBe("3 Wochen sind 21 Tage.");
  });

  test("Deutsch-Aufgaben haben keinen Tipp", () => {
    const aufgabe = deutsch("d-1", "D1", { loesungsweg: ["Regel eins", "Regel zwei"] });
    expect(tippFuer(aufgabe, "a")).toBeNull();
  });

  test("besteht der Lösungsweg aus einem einzigen Schritt, gibt es keinen Tipp", () => {
    expect(tippFuer(mathe("m-1", "M1", { loesungsweg: ["3 + 4 = 7"] }), "a")).toBeNull();
    expect(tippFuer(mathe("m-1", "M1", { loesungsweg: [] }), "a")).toBeNull();
  });

  test("bei Teilaufgaben gehört der Tipp zur gefragten Teilaufgabe", () => {
    const aufgabe = mathe("m-1", "M1", {
      items: ZWEI,
      loesungsweg: ["a) Wandle in Minuten um.", "a) 561 : 17 = 33", "b) Rechne in kg.", "b) 4 · 2 = 8"],
    });
    expect(tippFuer(aufgabe, "a")).toBe("Wandle in Minuten um.");
    expect(tippFuer(aufgabe, "b")).toBe("Rechne in kg.");
  });

  test("geteilte Teilaufgaben wie a1 und a2 haben je ihren eigenen Tipp", () => {
    const aufgabe = mathe("m-1", "M11", {
      items: [
        { id: "a1", format: "zahl", loesung: 7 },
        { id: "a2", format: "zahl", loesung: 9 },
        { id: "b", format: "zahl", loesung: 3 },
      ],
      loesungsweg: [
        "a1) Zähle alle Punkte.",
        "a1) 4 von 20",
        "a2) Zähle die grauen Punkte.",
        "a2) 10 von 20",
        "b) 3",
      ],
    });
    expect(tippFuer(aufgabe, "a1")).toBe("Zähle alle Punkte.");
    expect(tippFuer(aufgabe, "a2")).toBe("Zähle die grauen Punkte.");
    expect(tippFuer(aufgabe, "b")).toBeNull();
  });

  test("hat eine Teilaufgabe nur einen eigenen Schritt, gibt es für sie keinen Tipp", () => {
    const aufgabe = mathe("m-1", "M1", {
      items: ZWEI,
      loesungsweg: ["a) Wandle in Minuten um.", "a) 561 : 17 = 33", "b) 4 · 2 = 8"],
    });
    expect(tippFuer(aufgabe, "b")).toBeNull();
  });

  test("ohne Kennzeichnung gilt der erste Schritt für alle Teilaufgaben", () => {
    const aufgabe = mathe("m-1", "M5", {
      items: ZWEI,
      loesungsweg: ["Für die halbe Strecke braucht er 2 h 30 min.", "126 km : 4.5 h = 28 km/h"],
    });
    expect(tippFuer(aufgabe, "a")).toBe("Für die halbe Strecke braucht er 2 h 30 min.");
    expect(tippFuer(aufgabe, "b")).toBe("Für die halbe Strecke braucht er 2 h 30 min.");
  });

  test("eine Prüfungsaufgabe mit Teilaufgaben a und b hat für beide einen eigenen Tipp", () => {
    const aufgabe = (mathe2013 as Aufgabe[]).find((a) => a.id === "m-2013-01")!;
    expect(tippFuer(aufgabe, "a")).toMatch(/^Wandle in Minuten um/);
    expect(tippFuer(aufgabe, "b")).not.toBeNull();
    expect(tippFuer(aufgabe, "b")).not.toBe(tippFuer(aufgabe, "a"));
    expect(tippFuer(aufgabe, "b")).not.toMatch(/^[ab]\)/);
  });
});
