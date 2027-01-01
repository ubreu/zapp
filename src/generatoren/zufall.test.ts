import { expect, test } from "vitest";
import { zufall } from "./zufall";

test("dieselbe Saat liefert dieselbe Folge", () => {
  const a = zufall("m-2011-04#1");
  const b = zufall("m-2011-04#1");
  expect([a.ganz(1, 100), a.ganz(1, 100), a.ganz(1, 100)]).toEqual([
    b.ganz(1, 100),
    b.ganz(1, 100),
    b.ganz(1, 100),
  ]);
});

test("verschiedene Saaten liefern verschiedene Folgen", () => {
  const folge = (saat: string) => {
    const z = zufall(saat);
    return Array.from({ length: 8 }, () => z.ganz(1, 1000));
  };
  expect(folge("a#1")).not.toEqual(folge("a#2"));
});

test("ganz bleibt in den Grenzen und trifft beide Enden", () => {
  const z = zufall(7);
  const werte = Array.from({ length: 300 }, () => z.ganz(3, 6));
  expect(Math.min(...werte)).toBe(3);
  expect(Math.max(...werte)).toBe(6);
  expect(werte.every(Number.isInteger)).toBe(true);
});

test("ganz mit Schritt liefert nur Vielfache des Schritts ab der unteren Grenze", () => {
  const z = zufall(11);
  const werte = Array.from({ length: 200 }, () => z.ganz(10, 50, 5));
  expect(werte.every((wert) => wert % 5 === 0 && wert >= 10 && wert <= 50)).toBe(true);
  expect(new Set(werte).size).toBe(9);
});

test("aus wählt aus der Liste, mische behält alle Einträge", () => {
  const z = zufall(3);
  const liste = ["a", "b", "c", "d"];
  expect(liste).toContain(z.aus(liste));
  expect(z.mische(liste).sort()).toEqual(liste);
  expect(liste).toEqual(["a", "b", "c", "d"]);
});

test("suche wiederholt, bis die Randbedingung erfüllt ist", () => {
  const z = zufall(5);
  const gerade = z.suche(() => {
    const wert = z.ganz(1, 99);
    return wert % 2 === 0 ? wert : null;
  });
  expect(gerade % 2).toBe(0);
});

test("suche gibt auf, wenn die Randbedingung nie erfüllt ist", () => {
  const z = zufall(5);
  expect(() => z.suche(() => null)).toThrow(/Randbedingungen/);
});
