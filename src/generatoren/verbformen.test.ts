import { describe, expect, test } from "vitest";
import d02 from "../daten/zusatz/deutsch-d02.json";
import d03 from "../daten/zusatz/deutsch-d03.json";
import { validiereAufgaben } from "../modell/validierung";
import type { Aufgabe, ItemVon } from "../modell/typen";
import {
  ORIGINALE_D2,
  ORIGINALE_D3,
  PERSONEN,
  PRONOMEN,
  SUBJEKTE,
  VERBEN,
  ZEITEN,
  ZEITNAMEN,
  type Person,
  type Verb,
  type Zeit,
  eindeutig,
  formen,
  regelmaessigeFormen,
  satz,
  setsBestimmen,
  setsBilden,
  stammformen,
  verb,
} from "./verbformen";

const ALLE_PERSONEN: Person[] = [0, 1, 2, 3, 4, 5];

describe("Formen bilden", () => {
  test("Präsens und Präteritum stehen in der Tabelle", () => {
    expect(formen(verb("schreiben"), "praesens", 1)).toEqual(["schreibst"]);
    expect(formen(verb("geben"), "praesens", 2)).toEqual(["gibt"]);
    expect(formen(verb("wissen"), "praesens", 1)).toEqual(["weisst"]);
    expect(formen(verb("essen"), "praeteritum", 3)).toEqual(["assen"]);
    expect(formen(verb("erhalten"), "praeteritum", 2)).toEqual(["erhielt"]);
  });

  test("wo zwei Formen richtig sind, kommen beide, die Hauptform zuerst", () => {
    expect(formen(verb("finden"), "praeteritum", 1)).toEqual(["fandest", "fandst"]);
    expect(formen(verb("sammeln"), "praesens", 0)).toEqual(["sammle", "sammele"]);
    expect(formen(verb("finden"), "praeteritum", 4)).toEqual(["fandet"]);
    expect(formen(verb("lesen"), "praeteritum", 1)).toEqual(["lasest", "last"]);
  });

  test("Perfekt: Präsens des Hilfsverbs und Partizip II", () => {
    expect(formen(verb("singen"), "perfekt", 2)).toEqual(["hat gesungen"]);
    expect(formen(verb("gehen"), "perfekt", 0)).toEqual(["bin gegangen"]);
    expect(formen(verb("reisen"), "perfekt", 4)).toEqual(["seid gereist"]);
    expect(formen(verb("verlieren"), "perfekt", 1)).toEqual(["hast verloren"]);
  });

  test("Plusquamperfekt: Präteritum des Hilfsverbs und Partizip II", () => {
    expect(formen(verb("singen"), "plusquamperfekt", 3)).toEqual(["hatten gesungen"]);
    expect(formen(verb("kommen"), "plusquamperfekt", 1)).toEqual(["warst gekommen"]);
    expect(formen(verb("bleiben"), "plusquamperfekt", 4)).toEqual(["wart geblieben"]);
  });

  test("bei zwei Hilfsverben gelten beide Formen", () => {
    expect(formen(verb("liegen"), "perfekt", 4)).toEqual(["habt gelegen", "seid gelegen"]);
    expect(formen(verb("fahren"), "plusquamperfekt", 5)).toEqual(["waren gefahren", "hatten gefahren"]);
  });

  test("Futur: «werden» und Infinitiv", () => {
    expect(formen(verb("singen"), "futur", 0)).toEqual(["werde singen"]);
    expect(formen(verb("tun"), "futur", 1)).toEqual(["wirst tun"]);
    expect(formen(verb("fallen"), "futur", 2)).toEqual(["wird fallen"]);
    expect(formen(verb("lesen"), "futur", 4)).toEqual(["werdet lesen"]);
  });

  test("Stammformen", () => {
    expect(stammformen(verb("finden"))).toBe("finden – fand – gefunden");
    expect(stammformen(verb("denken"))).toBe("denken – dachte – gedacht");
  });

  test("ein unbekanntes Verb ist ein Fehler", () => {
    expect(() => verb("blubbern")).toThrow();
  });

  test("regelmässige Formen nach der Regel", () => {
    expect(regelmaessigeFormen("spielen")).toEqual({
      praesens: ["spiele", "spielst", "spielt", "spielen", "spielt", "spielen"],
      praeteritum: ["spielte", "spieltest", "spielte", "spielten", "spieltet", "spielten"],
      partizip: "gespielt",
    });
    // Stamm auf t: ein e vor der Endung
    expect(regelmaessigeFormen("warten").praesens).toEqual([
      "warte", "wartest", "wartet", "warten", "wartet", "warten",
    ]);
    expect(regelmaessigeFormen("warten").praeteritum[4]).toBe("wartetet");
    // Stamm auf Konsonant + n
    expect(regelmaessigeFormen("rechnen").praesens[1]).toBe("rechnest");
    expect(regelmaessigeFormen("lernen").praesens[1]).toBe("lernst");
    // Stamm auf s-Laut: du und er gleich
    expect(regelmaessigeFormen("putzen").praesens[1]).toBe("putzt");
    expect(regelmaessigeFormen("grüssen").praesens[1]).toBe("grüsst");
    // -eln
    expect(regelmaessigeFormen("sammeln").praesens).toEqual([
      "sammle", "sammelst", "sammelt", "sammeln", "sammelt", "sammeln",
    ]);
    // ohne ge-: untrennbare Vorsilbe und -ieren
    expect(regelmaessigeFormen("besuchen", "be").partizip).toBe("besucht");
    expect(regelmaessigeFormen("reparieren").partizip).toBe("repariert");
    expect(regelmaessigeFormen("öffnen").partizip).toBe("geöffnet");
  });
});

describe("die Verbtabelle ist in sich stimmig", () => {
  const sechs = (v: Verb, zeit: "praesens" | "praeteritum") =>
    ALLE_PERSONEN.map((p) => formen(v, zeit, p)[0]);
  const stamm = (v: Verb) => (v.infinitiv.endsWith("en") ? v.infinitiv.slice(0, -2) : v.infinitiv.slice(0, -1));
  const sLaut = (text: string) => /(s|z|x)$/.test(text);
  /** «wissen»: ich- und er-Form sind gleich und endungslos (wie bei den Modalverben). */
  const OHNE_ENDUNG = ["wissen"];

  test("rund 80 Verben, jedes nur einmal", () => {
    expect(VERBEN.length).toBeGreaterThanOrEqual(75);
    expect(VERBEN.length).toBeLessThanOrEqual(90);
    const namen = VERBEN.map((v) => v.infinitiv);
    expect(namen.filter((n, i) => namen.indexOf(n) !== i)).toEqual([]);
  });

  test("vor allem unregelmässige Verben, einige regelmässige, einige mit Vorsilbe", () => {
    const regelmaessig = VERBEN.filter((v) => v.regelmaessig).length;
    expect(regelmaessig).toBeGreaterThanOrEqual(10);
    expect(regelmaessig).toBeLessThan(VERBEN.length / 3);
    expect(VERBEN.filter((v) => v.vorsilbe).length).toBeGreaterThanOrEqual(10);
  });

  test("jedes Verb hat je sechs Formen, ein Partizip, ein Hilfsverb und eine Ergänzung", () => {
    for (const v of VERBEN) {
      expect(v.praesens, v.infinitiv).toHaveLength(6);
      expect(v.praeteritum, v.infinitiv).toHaveLength(6);
      for (const form of [...v.praesens, ...v.praeteritum, v.partizip, v.ergaenzung]) {
        expect(form.trim(), v.infinitiv).toBe(form);
        expect(form.length, v.infinitiv).toBeGreaterThan(1);
      }
      expect(v.hilfsverb.length, v.infinitiv).toBeGreaterThanOrEqual(1);
      expect(new Set(v.hilfsverb).size, v.infinitiv).toBe(v.hilfsverb.length);
      for (const h of v.hilfsverb) expect(["haben", "sein"], v.infinitiv).toContain(h);
    }
  });

  test("kein Eszett, Verbformen sind klein geschrieben", () => {
    expect(JSON.stringify(VERBEN)).not.toContain("ß");
    for (const v of VERBEN) {
      for (const form of [v.infinitiv, ...v.praesens, ...v.praeteritum, v.partizip]) {
        expect(form, v.infinitiv).toMatch(/^[a-zäöü]+$/);
      }
    }
  });

  test("Präsens: wir- und sie-Form sind gleich und lauten wie der Infinitiv", () => {
    for (const v of VERBEN) {
      expect(v.praesens[3], v.infinitiv).toBe(v.infinitiv);
      expect(v.praesens[5], v.infinitiv).toBe(v.infinitiv);
    }
  });

  test("Präsens: ich- und ihr-Form folgen der Regel (Stamm + e, Stamm + t)", () => {
    for (const v of VERBEN) {
      const regel = regelmaessigeFormen(v.infinitiv, v.vorsilbe).praesens;
      expect(v.praesens[4], v.infinitiv).toBe(regel[4]);
      if (OHNE_ENDUNG.includes(v.infinitiv)) {
        expect(v.praesens[0], v.infinitiv).toBe(v.praesens[2]);
        expect(v.praesens[1]?.startsWith(v.praesens[0] ?? "?"), v.infinitiv).toBe(true);
      } else {
        expect(v.praesens[0], v.infinitiv).toBe(regel[0]);
      }
    }
  });

  test("Präsens: du- und er-Form haben denselben Stamm", () => {
    for (const v of VERBEN) {
      if (OHNE_ENDUNG.includes(v.infinitiv)) continue;
      const du = v.praesens[1] ?? "";
      const er = v.praesens[2];
      expect(du, v.infinitiv).toMatch(/[szx]t$/);
      if (sLaut(stamm(v))) {
        expect(er, v.infinitiv).toBe(du); // du liest, er liest
      } else if (du.endsWith("est")) {
        expect(er, v.infinitiv).toBe(`${du.slice(0, -3)}et`); // du findest, er findet
      } else {
        const basis = du.slice(0, -2);
        expect(er, v.infinitiv).toBe(basis.endsWith("t") ? basis : `${basis}t`); // du hältst, er hält
      }
    }
  });

  test("Präteritum: ich- und er-Form gleich, wir- und sie-Form gleich", () => {
    for (const v of VERBEN) {
      expect(v.praeteritum[0], v.infinitiv).toBe(v.praeteritum[2]);
      expect(v.praeteritum[3], v.infinitiv).toBe(v.praeteritum[5]);
    }
  });

  test("Präteritum: alle Formen folgen aus der ich-Form", () => {
    for (const v of VERBEN) {
      const ich = v.praeteritum[0] ?? "";
      const schwach = ich.endsWith("te");
      const erwartet = schwach
        ? [ich, `${ich}st`, ich, `${ich}n`, `${ich}t`, `${ich}n`]
        : [
            ich,
            /[dt]$/.test(ich) || sLaut(ich) ? `${ich}est` : `${ich}st`,
            ich,
            `${ich}en`,
            /[dt]$/.test(ich) ? `${ich}et` : `${ich}t`,
            `${ich}en`,
          ];
      expect(sechs(v, "praeteritum"), v.infinitiv).toEqual(erwartet);
      // Nach d, t und s-Laut gelten zwei Formen: du fandest und du fandst, du lasest und du last.
      const zweite = v.varianten?.praeteritum?.du;
      if (!schwach && /[dt]$/.test(ich)) expect(zweite, v.infinitiv).toEqual([`${ich}st`]);
      else if (!schwach && sLaut(ich)) expect(zweite, v.infinitiv).toEqual([`${ich}t`]);
      else expect(zweite, v.infinitiv).toBeUndefined();
    }
  });

  test("regelmässige Verben stimmen ganz mit der Regel überein, unregelmässige nicht", () => {
    for (const v of VERBEN) {
      const regel = regelmaessigeFormen(v.infinitiv, v.vorsilbe);
      const tabelle = { praesens: v.praesens, praeteritum: v.praeteritum, partizip: v.partizip };
      if (v.regelmaessig) expect(tabelle, v.infinitiv).toEqual(regel);
      else expect(tabelle, v.infinitiv).not.toEqual(regel);
    }
  });

  test("Partizip II: mit ge-, ausser bei untrennbarer Vorsilbe und -ieren", () => {
    for (const v of VERBEN) {
      expect(v.partizip, v.infinitiv).toMatch(/(en|t|an)$/);
      if (v.vorsilbe) {
        expect(["be", "emp", "ent", "er", "ge", "ver", "zer"], v.infinitiv).toContain(v.vorsilbe);
        expect(v.infinitiv.startsWith(v.vorsilbe), v.infinitiv).toBe(true);
        expect(v.partizip.startsWith(v.vorsilbe), v.infinitiv).toBe(true);
        // kein eingeschobenes ge- (ausser es gehört zum Verb: vergessen)
        const mitGe = `${v.vorsilbe}ge`;
        expect(v.partizip.startsWith(mitGe), v.infinitiv).toBe(v.infinitiv.startsWith(mitGe));
      } else if (v.infinitiv.endsWith("ieren")) {
        expect(v.partizip.startsWith("ge"), v.infinitiv).toBe(false);
      } else {
        expect(v.partizip.startsWith("ge"), v.infinitiv).toBe(true);
      }
    }
  });

  test("Verben mit Vorsilbe werden gebeugt wie ihr Grundverb (erhalten wie halten)", () => {
    const paare = VERBEN.flatMap((v) => {
      if (!v.vorsilbe) return [];
      const grund = VERBEN.find((g) => g.infinitiv === v.infinitiv.slice(v.vorsilbe?.length));
      return grund ? [[v, grund] as const] : [];
    });
    expect(paare.map(([v]) => v.infinitiv).sort()).toEqual([
      "erfinden", "erhalten", "erkennen", "verbringen", "versprechen", "verstehen",
    ]);
    for (const [v, grund] of paare) {
      const mit = (form: string) => `${v.vorsilbe}${form}`;
      expect(v.praesens, v.infinitiv).toEqual(grund.praesens.map(mit));
      expect(v.praeteritum, v.infinitiv).toEqual(grund.praeteritum.map(mit));
      expect(v.partizip, v.infinitiv).toBe(mit(grund.partizip.replace(/^ge/, "")));
      expect(v.regelmaessig, v.infinitiv).toBe(grund.regelmaessig);
    }
  });

  test("Varianten nennen nur bekannte Personen und keine Form doppelt", () => {
    for (const v of VERBEN) {
      for (const zeit of ["praesens", "praeteritum"] as const) {
        for (const [pronomen, weitere] of Object.entries(v.varianten?.[zeit] ?? {})) {
          const person = PRONOMEN.indexOf(pronomen);
          expect(person, v.infinitiv).toBeGreaterThanOrEqual(0);
          const alle = formen(v, zeit, person as Person);
          expect(alle, v.infinitiv).toEqual([v[zeit][person], ...weitere]);
          expect(new Set(alle).size, v.infinitiv).toBe(alle.length);
        }
      }
    }
  });

  test("«haben» in der Tabelle stimmt mit dem Hilfsverb überein", () => {
    const haben = verb("haben");
    expect(ALLE_PERSONEN.map((p) => formen(verb("singen"), "perfekt", p)[0])).toEqual(
      haben.praesens.map((h) => `${h} gesungen`),
    );
    expect(ALLE_PERSONEN.map((p) => formen(verb("singen"), "plusquamperfekt", p)[0])).toEqual(
      haben.praeteritum.map((h) => `${h} gesungen`),
    );
  });

  test("strittige Formen gelten nicht als eindeutig: du-Präteritum nach s-Laut", () => {
    expect(eindeutig(verb("lesen"), "praeteritum", 1)).toBe(false); // du lasest oder du last
    expect(eindeutig(verb("schliessen"), "praeteritum", 1)).toBe(false);
    expect(eindeutig(verb("lesen"), "praeteritum", 4)).toBe(true);
    expect(eindeutig(verb("lesen"), "praesens", 1)).toBe(true);
    expect(eindeutig(verb("reisen"), "praeteritum", 1)).toBe(true); // du reistest
    expect(eindeutig(verb("wissen"), "praeteritum", 1)).toBe(true); // du wusstest
    expect(eindeutig(verb("finden"), "praeteritum", 1)).toBe(true); // beide Formen stehen in der Tabelle
  });
});

describe("Sätze für «Verbformen bestimmen»", () => {
  const subjekt = (anfang: string) => {
    const gefunden = SUBJEKTE.find((s) => s.anfang === anfang);
    if (!gefunden) throw new Error(`Subjekt ${anfang} fehlt`);
    return gefunden;
  };
  const mia = subjekt("Mia und ich");
  const ihr = subjekt("Ihr beide");
  const kinder = subjekt("Die Kinder");

  test("einfache Zeiten: Subjekt, Verb, Ergänzung", () => {
    expect(satz(verb("schreiben"), "praesens", mia)).toBe("Mia und ich schreiben einen Brief.");
    expect(satz(verb("finden"), "praeteritum", kinder)).toBe("Die Kinder fanden den Schlüssel.");
  });

  test("Perfekt und Plusquamperfekt: Partizip am Schluss", () => {
    expect(satz(verb("schreiben"), "perfekt", mia)).toBe("Mia und ich haben einen Brief geschrieben.");
    expect(satz(verb("gehen"), "plusquamperfekt", kinder)).toBe("Die Kinder waren ins Kino gegangen.");
  });

  test("Futur: Infinitiv am Schluss", () => {
    expect(satz(verb("helfen"), "futur", ihr)).toBe("Ihr beide werdet beim Aufräumen helfen.");
  });

  test("mit einer Angabe am Anfang steht das Verb an zweiter Stelle", () => {
    expect(satz(verb("fliegen"), "futur", ihr, "Morgen")).toBe("Morgen werdet ihr beide nach Rom fliegen.");
    expect(satz(verb("finden"), "praeteritum", mia, "Gestern")).toBe("Gestern fanden Mia und ich den Schlüssel.");
    expect(satz(verb("singen"), "perfekt", kinder, "Am Samstag")).toBe("Am Samstag haben die Kinder ein Lied gesungen.");
  });

  test("Subjekte: alle sechs Personen, auch Nomen und Verbindungen", () => {
    for (const person of ALLE_PERSONEN) {
      expect(SUBJEKTE.filter((s) => s.person === person).length, PERSONEN[person]).toBeGreaterThanOrEqual(1);
    }
    for (const s of SUBJEKTE) {
      expect(s.mitte.toLowerCase(), s.anfang).toBe(s.anfang.toLowerCase());
      expect(s.anfang.charAt(0), s.anfang).toBe(s.anfang.charAt(0).toUpperCase());
      // Das Pronomen, das im Lösungsweg für das Subjekt steht, gehört zur selben Person.
      if (s.person === 2) expect(["er", "sie", "es"], s.anfang).toContain(s.pronomen);
      else expect(s.pronomen, s.anfang).toBe(PRONOMEN[s.person]);
    }
    expect(SUBJEKTE.find((s) => s.anfang === "Mia und ich")?.person).toBe(3);
    expect(SUBJEKTE.find((s) => s.anfang === "Ihr beide")?.person).toBe(4);
    expect(SUBJEKTE.find((s) => s.anfang === "Die Kinder")?.person).toBe(5);
    const texte = SUBJEKTE.map((s) => s.anfang);
    expect(texte).toContain("Mia und ich");
    expect(texte).toContain("Ihr beide");
    expect(texte).toContain("Die Kinder");
    expect(new Set(texte).size).toBe(texte.length);
  });

  test("kein Nomen kommt in einem Subjekt und in einer Ergänzung vor", () => {
    const nomen = (text: string) => text.split(/\s+/).filter((w) => /^[A-ZÄÖÜ]/.test(w) && w.length > 3);
    const inSubjekten = new Set(SUBJEKTE.flatMap((s) => nomen(s.mitte)));
    for (const v of VERBEN) {
      expect(nomen(v.ergaenzung).filter((n) => inSubjekten.has(n)), v.infinitiv).toEqual([]);
    }
  });
});

const PERSONEN_OPTIONEN = [
  "1. Person Singular",
  "2. Person Singular",
  "3. Person Singular",
  "1. Person Plural",
  "2. Person Plural",
  "3. Person Plural",
];
const ZEIT_OPTIONEN = ["Präsens", "Präteritum", "Perfekt", "Plusquamperfekt", "Futur"];

function allgemein(sets: Aufgabe[], thema: string, nummer: string, anzahl: number) {
  expect(sets).toHaveLength(anzahl);
  expect(validiereAufgaben(sets)).toEqual([]);
  sets.forEach((set, i) => {
    expect(set.id).toBe(`dz-${nummer}-${String(i + 1).padStart(2, "0")}`);
    expect(set.fach).toBe("deutsch");
    expect(set.thema).toBe(thema);
    expect(set.quelle).toEqual({ art: "generiert" });
    expect(set.umfang).toBe("set");
    expect(set.geprueft).toBe(false);
    expect([1, 2, 3]).toContain(set.schwierigkeit);
    expect(set.text.length).toBeGreaterThan(20);
    expect(set.loesungsweg.length, set.id).toBeGreaterThanOrEqual(2);
    expect(set.loesungsweg.length, set.id).toBeLessThanOrEqual(4);
    expect(set.items.map((item) => item.id)).toEqual(["a", "b", "c", "d", "e"].slice(0, set.items.length));
  });
  expect(JSON.stringify(sets)).not.toContain("ß");
  const fragen = sets.flatMap((set) => set.items.map((item) => item.frage));
  expect(fragen.filter((frage, i) => fragen.indexOf(frage) !== i)).toEqual([]);
  // nicht alle gleich schwer, die meisten wie die Originale
  const stufen = sets.map((set) => set.schwierigkeit);
  expect(new Set(stufen).size).toBeGreaterThanOrEqual(2);
  expect(stufen.filter((s) => s === 2).length).toBeGreaterThanOrEqual(sets.length / 2);
}

describe("D2: Verbformen bilden", () => {
  const sets = setsBilden();
  const FRAGE = /^(\S+) → (Präsens|Präteritum|Perfekt|Plusquamperfekt|Futur), ([123]\. Person (?:Singular|Plural)): (ich|du|er|sie|es|wir|ihr) ______$/;

  type Zerlegt = { set: string; item: ItemVon<"text_liste">; v: Verb; zeit: Zeit; person: Person; pronomen: string };
  const zerlegt: Zerlegt[] = sets.flatMap((set) =>
    set.items.map((item) => {
      if (item.format !== "text_liste") throw new Error(`${set.id} ${item.id}: kein text_liste-Item`);
      const treffer = FRAGE.exec(item.frage ?? "");
      if (!treffer) throw new Error(`${set.id} ${item.id}: Frageform stimmt nicht: ${item.frage}`);
      const [, infinitiv = "", zeitname = "", personname = "", pronomen = ""] = treffer;
      const zeit = ZEITEN.find((z) => ZEITNAMEN[z] === zeitname);
      if (!zeit) throw new Error(`Unbekannte Zeit ${zeitname}`);
      return { set: set.id, item, v: verb(infinitiv), zeit, person: PERSONEN.indexOf(personname) as Person, pronomen };
    }),
  );

  test("14 Sets nach den Regeln des Zusatzpools", () => {
    allgemein(sets, "D2", "02", 14);
  });

  test("je fünf Items mit verschiedenen Verben, Personen und mindestens drei Zeiten", () => {
    for (const set of sets) {
      const eigene = zerlegt.filter((z) => z.set === set.id);
      expect(eigene).toHaveLength(5);
      expect(new Set(eigene.map((z) => z.v.infinitiv)).size, set.id).toBe(5);
      expect(new Set(eigene.map((z) => z.person)).size, set.id).toBe(5);
      expect(new Set(eigene.map((z) => z.zeit)).size, set.id).toBeGreaterThanOrEqual(3);
    }
  });

  test("alle fünf Zeitformen und alle sechs Personen kommen vor", () => {
    expect(new Set(zerlegt.map((z) => z.zeit)).size).toBe(5);
    expect(new Set(zerlegt.map((z) => z.person)).size).toBe(6);
    expect(new Set(zerlegt.filter((z) => z.person === 2).map((z) => z.pronomen))).toEqual(
      new Set(["er", "sie", "es"]),
    );
  });

  test("das Pronomen passt zur Person", () => {
    for (const { person, pronomen, set } of zerlegt) {
      if (person === 2) expect(["er", "sie", "es"], set).toContain(pronomen);
      else expect(pronomen, set).toBe(PRONOMEN[person]);
    }
  });

  test("die Lösung ist die Hauptform, akzeptiert sind alle richtigen Formen mit und ohne Pronomen", () => {
    for (const { item, v, zeit, person, pronomen, set } of zerlegt) {
      const richtige = formen(v, zeit, person);
      expect(item.loesung, set).toBe(richtige[0]);
      const erwartet = [...richtige.slice(1), ...richtige.map((form) => `${pronomen} ${form}`)];
      expect(item.akzeptiert, `${set} ${item.id}`).toEqual(erwartet);
      expect(item.grossKlein, set).toBeUndefined();
    }
  });

  test("keine strittigen Formen und keine Verben aus den Originalen", () => {
    for (const { v, zeit, person, set } of zerlegt) {
      expect(eindeutig(v, zeit, person), `${set} ${v.infinitiv}`).toBe(true);
      expect(ORIGINALE_D2, set).not.toContain(v.infinitiv);
    }
  });

  test("jedes Verb kommt im ganzen Pool höchstens einmal vor", () => {
    const namen = zerlegt.map((z) => z.v.infinitiv);
    expect(namen.filter((n, i) => namen.indexOf(n) !== i)).toEqual([]);
  });

  test("falsche Antworten sind wirklich falsch und haben einen Hinweis mit der Regel", () => {
    let anzahl = 0;
    for (const { item, v, zeit, person, set } of zerlegt) {
      const richtige = formen(v, zeit, person);
      for (const { antwort, hinweis } of item.falsch ?? []) {
        anzahl++;
        const ohnePronomen = antwort.replace(/^(ich|du|er|sie|es|wir|ihr) /, "");
        expect(richtige, `${set} ${item.id}`).not.toContain(ohnePronomen);
        expect(hinweis.length, `${set} ${item.id}`).toBeGreaterThan(20);
      }
      const antworten = (item.falsch ?? []).map((f) => f.antwort);
      expect(new Set(antworten).size, `${set} ${item.id}`).toBe(antworten.length);
    }
    expect(anzahl).toBeGreaterThan(70);
  });

  test("der Lösungsweg nennt jede Lösung des Sets und bei unregelmässigen Verben die Stammformen", () => {
    for (const set of sets) {
      const weg = set.loesungsweg.join(" ");
      for (const { item, v, zeit, pronomen } of zerlegt.filter((z) => z.set === set.id)) {
        expect(weg, set.id).toContain(`«${pronomen} ${item.loesung}»`);
        // Das Futur braucht nur den Infinitiv, alle anderen Zeiten die Stammformen.
        if (!v.regelmaessig && zeit !== "futur") expect(weg, set.id).toContain(stammformen(v));
      }
    }
  });
});

describe("D3: Verbformen bestimmen", () => {
  const sets = setsBestimmen();
  const saetze = sets.flatMap((set) => {
    const paare: { set: Aufgabe; satz: string; person: number; zeit: number }[] = [];
    for (let i = 0; i < set.items.length; i += 2) {
      const erstes = set.items[i];
      const zweites = set.items[i + 1];
      if (erstes?.format !== "auswahl" || zweites?.format !== "auswahl") {
        throw new Error(`${set.id}: keine auswahl-Items`);
      }
      const a = /^\*\*(.+)\*\* Person und Zahl\?$/.exec(erstes.frage ?? "");
      const b = /^\*\*(.+)\*\* Zeitform\?$/.exec(zweites.frage ?? "");
      if (!a?.[1] || !b?.[1] || a[1] !== b[1]) throw new Error(`${set.id}: Frageform stimmt nicht`);
      expect(erstes.optionen).toEqual(PERSONEN_OPTIONEN);
      expect(zweites.optionen).toEqual(ZEIT_OPTIONEN);
      paare.push({ set, satz: a[1], person: erstes.loesung, zeit: zweites.loesung });
    }
    return paare;
  });

  test("16 Sets nach den Regeln des Zusatzpools", () => {
    allgemein(sets, "D3", "03", 16);
  });

  test("je zwei Sätze mit je zwei Items, verschieden in Person und Zeit", () => {
    for (const set of sets) {
      expect(set.items).toHaveLength(4);
      const eigene = saetze.filter((s) => s.set === set);
      expect(eigene).toHaveLength(2);
      expect(eigene[0]?.person, set.id).not.toBe(eigene[1]?.person);
      expect(eigene[0]?.zeit, set.id).not.toBe(eigene[1]?.zeit);
    }
  });

  test("alle Personen und Zeiten kommen etwa gleich oft vor", () => {
    for (let person = 0; person < 6; person++) {
      expect(saetze.filter((s) => s.person === person).length, PERSONEN[person]).toBeGreaterThanOrEqual(5);
    }
    for (let zeit = 0; zeit < 5; zeit++) {
      expect(saetze.filter((s) => s.zeit === zeit).length, ZEIT_OPTIONEN[zeit]).toBeGreaterThanOrEqual(6);
    }
  });

  test("jeder Satz ist aus der Tabelle gebildet, mit einem Subjekt der gesuchten Person", () => {
    const verben: string[] = [];
    for (const { satz: text, person, zeit, set } of saetze) {
      const zeitform = ZEITEN[zeit];
      if (!zeitform) throw new Error("Zeit fehlt");
      const kandidaten = VERBEN.flatMap((v) =>
        SUBJEKTE.filter((s) => s.person === person).flatMap((s) => {
          if (satz(v, zeitform, s) === text) return [v];
          const woerter = text.split(" ");
          const angaben = [1, 2, 3].map((n) => woerter.slice(0, n).join(" "));
          return angaben.some((a) => satz(v, zeitform, s, a) === text) ? [v] : [];
        }),
      );
      expect(kandidaten.length, `${set.id}: ${text}`).toBe(1);
      const v = kandidaten[0];
      if (!v) continue;
      verben.push(v.infinitiv);
      expect(ORIGINALE_D3, text).not.toContain(v.infinitiv);
      expect(eindeutig(v, zeitform, person as Person), text).toBe(true);
      // Im Satz steht genau eine Form: kein Verb mit zwei Hilfsverben in einer zusammengesetzten
      // Vergangenheit, keine Form mit einer zweiten Variante (du brietest, du brietst).
      expect(formen(v, zeitform, person as Person), text).toHaveLength(1);
      if (zeitform === "perfekt" || zeitform === "plusquamperfekt") {
        expect(text.endsWith(` ${v.partizip}.`), text).toBe(true);
      }
      if (zeitform === "futur") expect(text.endsWith(` ${v.infinitiv}.`), text).toBe(true);
    }
    expect(verben.filter((n, i) => verben.indexOf(n) !== i)).toEqual([]);
  });

  test("Subjekte sind nicht nur Pronomen, Angaben stehen nicht immer am Anfang", () => {
    const pronomen = saetze.filter((s) => /^(Ich|Du|Er|Sie|Wir|Ihr) /.test(s.satz)).length;
    expect(pronomen).toBeLessThan(saetze.length / 2);
    const texte = saetze.map((s) => s.satz).join(" ");
    for (const muster of [/ und ich /, /[Ii]hr (beide|zwei|alle) /, /(Die|die) \S+ /]) {
      expect(texte).toMatch(muster);
    }
    const mitSubjektVorn = saetze.filter((s) => SUBJEKTE.some((sub) => s.satz.startsWith(`${sub.anfang} `))).length;
    expect(mitSubjektVorn).toBeGreaterThanOrEqual(8);
    expect(saetze.length - mitSubjektVorn).toBeGreaterThanOrEqual(8);
  });

  test("der Lösungsweg erklärt Subjekt und Verbteile der beiden Sätze", () => {
    for (const set of sets) {
      expect(set.loesungsweg).toHaveLength(3);
      expect(set.loesungsweg[0]).toMatch(/^Person und Zahl:/);
      for (const { person, zeit } of saetze.filter((s) => s.set === set)) {
        expect(set.loesungsweg[0], set.id).toContain(PERSONEN_OPTIONEN[person]);
        expect(set.loesungsweg.slice(1).join(" "), set.id).toContain(ZEIT_OPTIONEN[zeit]);
      }
    }
  });
});

describe("die Dateien des Zusatzpools", () => {
  test("derselbe Aufruf liefert dieselben Sets", () => {
    expect(setsBilden()).toEqual(setsBilden());
    expect(setsBestimmen()).toEqual(setsBestimmen());
  });

  test("deutsch-d02.json und deutsch-d03.json sind aktuell (sonst: npm run verbsets)", () => {
    expect(d02).toEqual(setsBilden());
    expect(d03).toEqual(setsBestimmen());
  });
});
