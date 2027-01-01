import { bruch, gemischt, ggT, glatt, istGanz, tausender } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";
import type { Zufall } from "../zufall";

type Gemischt = { ganze: number; zaehler: number; nenner: number };

const alsText = (zahl: Gemischt) => gemischt(zahl.ganze, zahl.zaehler, zahl.nenner);
const alsRechnung = (zahl: Gemischt) => `(${zahl.ganze} + ${zahl.zaehler}/${zahl.nenner})`;
const alsDezimal = (zahl: Gemischt) => glatt(zahl.ganze + zahl.zaehler / zahl.nenner);

/** Wie in den Originalen von 2014: Apostroph erst ab fünf Stellen (3836, aber 10'795). */
const zahl = (wert: number) => (wert >= 10000 ? tausender(wert) : String(glatt(wert)));

/** Gemischte Zahl mit gekürztem Bruchteil. Der Zähler bleibt zweistellig und klein wie in den Originalen. */
function gemischteZahl(z: Zufall, nenner: readonly number[], min: number, max: number): Gemischt {
  const gewaehlt = z.aus(nenner);
  const zaehler = z.suche(() => {
    const wert = z.ganz(1, Math.min(gewaehlt, 40) - 1);
    return ggT(wert, gewaehlt) === 1 ? wert : null;
  });
  return { ganze: z.ganz(min, max), zaehler, nenner: gewaehlt };
}

/** Dauer in Minuten als «5 h 30 min» oder «7 h». */
function dauer(minuten: number): string {
  const h = Math.floor(minuten / 60);
  const min = minuten % 60;
  return min === 0 ? `${h} h` : `${h} h ${min} min`;
}

/** Uhrzeit in Minuten seit Mitternacht als «14:30 Uhr» oder «9 Uhr». */
function uhr(minuten: number): string {
  const h = Math.floor(minuten / 60);
  const min = minuten % 60;
  return min === 0 ? `${h} Uhr` : `${h}:${String(min).padStart(2, "0")} Uhr`;
}

/** Uhrzeit in Stunden für die Rechnung: «14 + 30/60» oder «9». */
function uhrRechnung(minuten: number): string {
  const h = Math.floor(minuten / 60);
  const min = minuten % 60;
  return min === 0 ? `${h}` : `${h} + ${min}/60`;
}

/** Zeitspanne in Stunden für die Rechnung: «14 + 30/60 - 9». */
function spanneRechnung(bis: number, von: number): string {
  const abzug = von % 60 === 0 ? uhrRechnung(von) : `(${uhrRechnung(von)})`;
  return `${uhrRechnung(bis)} - ${abzug}`;
}

/** «A, B und C» */
function aufzaehlung(teile: string[]): string {
  if (teile.length < 2) return teile.join("");
  return `${teile.slice(0, -1).join(", ")} und ${teile[teile.length - 1]}`;
}

/** Nenner, mit denen Hektoliter zwei Nachkommastellen haben (wie 9/25 = 0.36). */
const NENNER_HL = [4, 20, 25, 50];
/** Nenner, mit denen der Bruch drei Nachkommastellen hat (wie 1/8 = 0.125). */
const NENNER_TAUSENDSTEL = [8, 40, 125, 200, 250];

/** Aufgabe 1: a) hl und l mit gemischter Zahl, b) Umkehraufgabe in kg und g. */
const aufgabe1 = vorlage({
  original: "m-2014-01",
  werte: {
    mal: 17,
    hl: 6,
    l: 35,
    dazu: { ganze: 38, zaehler: 9, nenner: 25 } as Gemischt,
    kg: { ganze: 34, zaehler: 1, nenner: 8 } as Gemischt,
    durch: 13,
    gramm: 3192,
  },
  ziehe: (z) => {
    const a = z.suche(() => {
      const mal = z.ganz(12, 19);
      const hl = z.ganz(3, 9);
      const l = z.ganz(11, 95);
      const dazu = gemischteZahl(z, NENNER_HL, 12, 49);
      if (l % 10 === 0) return null;
      const summe = mal * (hl * 100 + l) + alsDezimal(dazu) * 100;
      // Beide Einheiten sollen im Ergebnis vorkommen.
      if (glatt(summe) % 100 === 0) return null;
      return { mal, hl, l, dazu };
    });
    const b = z.suche(() => {
      const kg = gemischteZahl(z, NENNER_TAUSENDSTEL, 12, 59);
      const durch = z.aus([11, 13, 14, 15, 17, 18, 19, 21, 23]);
      const gramm = z.ganz(1100, 6900);
      const teil = glatt(alsDezimal(kg) * 1000) / durch;
      if (!istGanz(teil) || teil < 1000) return null;
      if (gramm % 10 === 0 || (gramm + teil) % 1000 === 0) return null;
      return { kg, durch, gramm };
    });
    return { ...a, ...b };
  },
  baue: ({ mal, hl, l, dazu, kg, durch, gramm }) => {
    const liter = hl * 100 + l;
    const dazuLiter = glatt(alsDezimal(dazu) * 100);
    const produkt = mal * liter;
    const summe = produkt + dazuLiter;
    const kgGramm = glatt(alsDezimal(kg) * 1000);
    const teil = kgGramm / durch;
    const gesucht = gramm + teil;
    return {
      text: "Rechne aus.",
      items: [
        {
          id: "a",
          frage: `Gib das Ergebnis in hl und l an:\n\n(${mal} · ${hl} hl ${l} l) + ${alsText(dazu)} hl`,
          format: "zwei_einheiten",
          loesung: {
            gross: { wert: Math.floor(summe / 100), einheit: "hl" },
            klein: { wert: summe % 100, einheit: "l" },
          },
          auchEinzeln: true,
          rechnung: `${mal} * (${hl} * 100 + ${l}) + ${alsRechnung(dazu)} * 100`,
        },
        {
          id: "b",
          frage: `Gib die Lösung in kg und g an:\n\n□ − (${alsText(kg)} kg : ${durch}) = ${zahl(gramm)} g`,
          format: "zwei_einheiten",
          loesung: {
            gross: { wert: Math.floor(gesucht / 1000), einheit: "kg" },
            klein: { wert: gesucht % 1000, einheit: "g" },
          },
          auchEinzeln: true,
          rechnung: `${gramm} + ${alsRechnung(kg)} * 1000 / ${durch}`,
        },
      ],
      loesungsweg: [
        `a) Rechne alles in Liter um: ${hl} hl ${l} l = ${liter} l und ${alsText(dazu)} hl = ${alsDezimal(dazu)} hl = ${zahl(dazuLiter)} l.`,
        `a) ${mal} · ${liter} l = ${zahl(produkt)} l`,
        `a) ${zahl(produkt)} l + ${zahl(dazuLiter)} l = ${zahl(summe)} l = ${Math.floor(summe / 100)} hl ${summe % 100} l`,
        `b) Rechne in Gramm um: ${alsText(kg)} kg = ${alsDezimal(kg)} kg = ${zahl(kgGramm)} g. Dann ist ${zahl(kgGramm)} g : ${durch} = ${zahl(teil)} g.`,
        `b) □ − ${zahl(teil)} g = ${zahl(gramm)} g, also □ = ${zahl(gramm)} g + ${zahl(teil)} g = ${zahl(gesucht)} g = ${Math.floor(gesucht / 1000)} kg ${gesucht % 1000} g`,
      ],
    };
  },
});

/** Aufgabe 2: Gleichung mit Dezimalzahlen und gemischten Zahlen, gesucht ist der Divisor. */
const aufgabe2 = vorlage({
  original: "m-2014-02",
  werte: {
    links: 576.825,
    erste: { ganze: 32, zaehler: 27, nenner: 40 } as Gemischt,
    rechts: 126.6,
    mal: 16,
    zweite: { ganze: 4, zaehler: 3, nenner: 5 } as Gemischt,
  },
  ziehe: (z) =>
    z.suche(() => {
      const gesucht = z.ganz(21, 195) / 10;
      const teiler = z.ganz(12, 79);
      const erste = gemischteZahl(z, NENNER_TAUSENDSTEL, 11, 89);
      const mal = z.ganz(11, 19);
      const zweite = gemischteZahl(z, [5], 2, 9);
      if (istGanz(gesucht) || teiler % 10 === 0 || mal % 5 === 0) return null;
      const klammer = glatt(gesucht * teiler);
      if (istGanz(klammer) || klammer >= 1000) return null;
      const links = glatt(klammer - alsDezimal(erste));
      if (links < 100) return null;
      const rechts = glatt(teiler + mal * alsDezimal(zweite));
      return { links, erste, rechts, mal, zweite };
    }),
  baue: ({ links, erste, rechts, mal, zweite }) => {
    const ersteDezimal = alsDezimal(erste);
    const zweiteDezimal = alsDezimal(zweite);
    const klammer = glatt(links + ersteDezimal);
    const produkt = glatt(mal * zweiteDezimal);
    const teiler = glatt(rechts - produkt);
    const gesucht = glatt(klammer / teiler);
    return {
      text: `Gib die Lösung als Dezimalzahl an:\n\n(${links} + ${alsText(erste)}) : □ = ${rechts} − (${mal} · ${alsText(zweite)})`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: gesucht,
          rechnung: `(${links} + ${alsRechnung(erste)}) / (${rechts} - ${mal} * ${alsRechnung(zweite)})`,
        },
      ],
      loesungsweg: [
        `Schreibe die Brüche als Dezimalzahlen: ${alsText(erste)} = ${ersteDezimal} (denn ${bruch(erste.zaehler, erste.nenner)} = ${bruch((erste.zaehler * 1000) / erste.nenner, 1000)}) und ${alsText(zweite)} = ${zweiteDezimal}.`,
        `Linke Klammer: ${links} + ${ersteDezimal} = ${klammer}`,
        `Rechte Seite: ${mal} · ${zweiteDezimal} = ${produkt} und ${rechts} − ${produkt} = ${teiler}`,
        `Es bleibt ${klammer} : □ = ${teiler}. Also ist □ = ${klammer} : ${teiler} = ${gesucht}.`,
      ],
    };
  },
});

/** Im Bild steht die Länge von 30 cm, sie bleibt darum fest. */
const PAKET_LAENGE = 30;

/** Aufgabe 3: Geschenkpaket mit vier Bändern, Höhe als Bruchteil der Breite. */
const aufgabe3 = vorlage({
  original: "m-2014-03",
  mitBild: true,
  werte: { zaehler: 2, nenner: 3, gesamt: 330 },
  ziehe: (z) =>
    z.suche(() => {
      const [zaehler, nenner] = z.aus([
        [2, 3],
        [3, 4],
        [2, 5],
        [3, 5],
        [4, 5],
        [5, 6],
        [3, 8],
        [5, 8],
      ] as const);
      const teil = z.ganz(2, 9);
      const breite = nenner * teil;
      const hoehe = zaehler * teil;
      // Im Bild ist die Breite deutlich kürzer als die Länge.
      if (breite < 12 || breite > 27 || hoehe < 6) return null;
      return { zaehler, nenner, gesamt: 4 * PAKET_LAENGE + 6 * (breite + hoehe) };
    }),
  baue: ({ zaehler, nenner, gesamt }) => {
    const laengs = 4 * PAKET_LAENGE;
    const rest = gesamt - laengs;
    const summe = rest / 6;
    const teile = zaehler + nenner;
    const teil = summe / teile;
    return {
      text: `Ein Geschenkpaket ist ${PAKET_LAENGE} cm lang, und die Höhe des Pakets ist ${bruch(zaehler, nenner)} der Breite des Pakets. Rundherum sind Bänder gebunden mit einer Gesamtlänge von ${gesamt} cm (ohne Knoten). Wie breit ist das Paket?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: nenner * teil, einheit: "cm" },
          rechnung: `(${gesamt} - 4 * ${PAKET_LAENGE}) / 6 / (1 + ${zaehler}/${nenner})`,
        },
      ],
      loesungsweg: [
        `Zwei Bänder laufen der Länge nach um das Paket. Das eine misst 2 · ${PAKET_LAENGE} cm + 2 · Höhe, das andere 2 · ${PAKET_LAENGE} cm + 2 · Breite.`,
        "Zwei Bänder laufen quer um das Paket. Jedes misst 2 · Breite + 2 · Höhe.",
        `Zusammen sind das 4 · ${PAKET_LAENGE} cm + 6 · Breite + 6 · Höhe = ${gesamt} cm. Ohne die ${laengs} cm bleiben ${rest} cm, also ist Breite + Höhe = ${rest} cm : 6 = ${summe} cm.`,
        `Die Höhe ist ${bruch(zaehler, nenner)} der Breite: Die Breite hat ${nenner} Teile, die Höhe ${zaehler} Teile, zusammen ${teile} Teile. Ein Teil ist ${summe} cm : ${teile} = ${teil} cm.`,
        `Breite = ${nenner} · ${teil} cm = ${nenner * teil} cm`,
      ],
    };
  },
});

/** Erik, Kevin und Lea: Die Namen stehen im Text, es bleiben drei Kinder. */
const KINDER = 3;

/** Aufgabe 4: Sandburg, mehr Arbeit in weniger Zeit (umgekehrte Proportionalität). */
const aufgabe4 = vorlage({
  original: "m-2014-04",
  // Zeiten in Minuten seit Mitternacht.
  werte: { start: 9 * 60, ende: 14 * 60 + 30, mehr: { ganze: 1, zaehler: 1, nenner: 2 } as Gemischt, ziel: 12 * 60 },
  ziehe: (z) =>
    z.suche(() => {
      const start = z.ganz(8, 10) * 60;
      const [zaehler, nenner] = z.aus([
        [1, 2],
        [1, 4],
        [3, 4],
      ] as const);
      const mehr: Gemischt = { ganze: z.ganz(1, 2), zaehler, nenner };
      const stunden = z.ganz(5, 9); // geplante Bauzeit zu dritt
      const zielStunden = z.ganz(2, 4);
      const normal = stunden * 60 - alsDezimal(mehr) * 60;
      const ende = start + normal;
      const kinder = (KINDER * stunden) / zielStunden;
      // Die drei sollen schon vor ihrer gewohnten Zeit fertig sein.
      if (normal - zielStunden * 60 < 30 || ende > 17 * 60) return null;
      if (!istGanz(kinder) || kinder - KINDER < 2 || kinder - KINDER > 6) return null;
      return { start, ende, mehr, ziel: start + zielStunden * 60 };
    }),
  baue: ({ start, ende, mehr, ziel }) => {
    const normal = ende - start;
    const mehrMinuten = alsDezimal(mehr) * 60;
    const stunden = (normal + mehrMinuten) / 60;
    const arbeit = KINDER * stunden;
    const zielStunden = (ziel - start) / 60;
    const kinder = arbeit / zielStunden;
    return {
      text:
        `Erik, Kevin und Lea bauen eine Sandburg. Sie beginnen um ${uhr(start)} und sind dann erfahrungsgemäss um ${uhr(ende)} fertig. ` +
        `Heute aber möchten sie eine grössere Sandburg bauen. Deshalb planen sie zu dritt ${alsText(mehr)} Stunden mehr Zeit ein. ` +
        `Wie viele Kinder müssen ihnen von Anfang an helfen, wenn die grössere Sandburg schon um ${uhr(ziel)} fertig sein soll?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: kinder - KINDER,
          einheit: "Kinder",
          rechnung: `${KINDER} * ((${spanneRechnung(ende, start)}) + ${alsRechnung(mehr)}) / (${spanneRechnung(ziel, start)}) - ${KINDER}`,
        },
      ],
      loesungsweg: [
        `Von ${uhr(start)} bis ${uhr(ende)} sind es ${dauer(normal)}. Für die grössere Sandburg planen die drei ${dauer(normal)} + ${dauer(mehrMinuten)} = ${stunden} h ein.`,
        `Drei Kinder arbeiten je ${stunden} h. Ein Kind allein bräuchte ${KINDER} · ${stunden} h = ${arbeit} h.`,
        `Von ${uhr(start)} bis ${uhr(ziel)} sind es nur ${zielStunden} h. Dafür braucht es ${arbeit} : ${zielStunden} = ${kinder} Kinder.`,
        `Drei Kinder sind schon da: ${kinder} − ${KINDER} = ${kinder - KINDER} Kinder müssen helfen.`,
      ],
    };
  },
});

/** Aufgabe 5: Bäume auf beiden Strassenseiten, Abstände zählen. */
const aufgabe5 = vorlage({
  original: "m-2014-05",
  werte: { laenge: 900, rand: 30, baeume: 50, welcher: 18 },
  ziehe: (z) =>
    z.suche(() => {
      const proSeite = z.ganz(11, 36);
      const abstand = z.ganz(15, 45, 5);
      const rand = z.ganz(10, 50, 5);
      const laenge = 2 * rand + (proSeite - 1) * abstand;
      const welcher = z.ganz(4, proSeite - 2);
      // Der Rand ist nicht einfach ein weiterer Abstand, und der Baum steht nicht in der Mitte.
      if (rand === abstand || 2 * welcher === proSeite + 1) return null;
      if (laenge % 50 !== 0 || laenge < 400 || laenge > 1500) return null;
      return { laenge, rand, baeume: 2 * proSeite, welcher };
    }),
  baue: ({ laenge, rand, baeume, welcher }) => {
    const proSeite = baeume / 2;
    const letzter = laenge - rand;
    const dazwischen = letzter - rand;
    const abstand = dazwischen / (proSeite - 1);
    const weg = (welcher - 1) * abstand;
    const stelle = rand + weg;
    return {
      text:
        `Eine Strasse soll auf einer Länge von ${laenge} m auf beiden Seiten mit Bäumen im gleichen Abstand bepflanzt werden. ` +
        `Der erste Baum wird jeweils ${rand} m nach dem Anfang des Strassenstücks gepflanzt, der letzte jeweils ${rand} m vor dem Ende des Strassenstücks. ` +
        `Insgesamt benötigt man ${baeume} Bäume. Wie viele Meter vor dem Ende des ${laenge} m langen Strassenstücks steht der ${welcher}. Baum?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: laenge - stelle,
          einheit: "m",
          rechnung: `${laenge} - (${rand} + (${welcher} - 1) * (${laenge} - ${rand} - ${rand}) / (${baeume} / 2 - 1))`,
        },
      ],
      loesungsweg: [
        `Die ${baeume} Bäume stehen auf beiden Seiten. Auf jeder Seite sind es ${baeume} : 2 = ${proSeite} Bäume.`,
        `Der erste Baum steht bei ${rand} m, der letzte bei ${laenge} m − ${rand} m = ${letzter} m. Dazwischen liegen ${letzter} m − ${rand} m = ${dazwischen} m.`,
        `Zwischen ${proSeite} Bäumen gibt es ${proSeite - 1} Abstände: ${dazwischen} m : ${proSeite - 1} = ${abstand} m.`,
        `Bis zum ${welcher}. Baum sind es ${welcher - 1} Abstände: ${rand} m + ${welcher - 1} · ${abstand} m = ${rand} m + ${weg} m = ${stelle} m nach dem Anfang.`,
        `Bis zum Ende fehlen noch ${laenge} m − ${stelle} m = ${laenge - stelle} m.`,
      ],
    };
  },
});

/** Aufgabe 6: Velofahrer, aus Hälfte und Ankunft auf Abfahrt und Geschwindigkeit schliessen. */
const aufgabe6 = vorlage({
  original: "m-2014-06",
  // Zeiten in Minuten seit Mitternacht.
  werte: { ziel: 12 * 60 + 30, halb: 10 * 60, zwischen: 12 * 60, km: 126 },
  ziehe: (z) =>
    z.suche(() => {
      const haelfte = z.ganz(90, 180, 30); // Fahrzeit für die halbe Strecke
      const rest = z.aus([30, 90]); // so lange fehlt bei der Zwischenzeit noch bis zum Ziel
      const ziel = z.ganz(11 * 60, 17 * 60, 30);
      const tempo = z.ganz(16, 32, 2);
      const start = ziel - 2 * haelfte;
      const strecke = ((2 * haelfte) / 60) * tempo;
      if (rest >= haelfte || start < 6 * 60 || strecke > 170) return null;
      const unterwegs = 2 * haelfte - rest;
      return { ziel, halb: ziel - haelfte, zwischen: ziel - rest, km: (unterwegs / 30) * (tempo / 2) };
    }),
  baue: ({ ziel, halb, zwischen, km }) => {
    const haelfte = ziel - halb;
    const stunden = (2 * haelfte) / 60;
    const start = halb - haelfte;
    const unterwegs = zwischen - start;
    const halbeStunden = unterwegs / 30;
    const proHalbe = km / halbeStunden;
    const tempo = 2 * proHalbe;
    const zeiten = `(${spanneRechnung(ziel, halb)}) + (${spanneRechnung(zwischen, halb)})`;
    return {
      text: `Ein Velofahrer erreicht das Ziel seiner Fahrt um ${uhr(ziel)}. Um ${uhr(halb)} hat er die Hälfte der ganzen Strecke zurückgelegt, um ${uhr(zwischen)} insgesamt ${km} km.`,
      items: [
        {
          id: "a",
          frage: "Wie lang ist die ganze Strecke?",
          format: "groesse",
          loesung: { wert: stunden * tempo, einheit: "km" },
          rechnung: `2 * (${spanneRechnung(ziel, halb)}) * ${km} / (${zeiten})`,
        },
        {
          id: "b",
          frage: "Mit welcher konstanten Geschwindigkeit war der Velofahrer unterwegs?",
          format: "groesse",
          loesung: { wert: tempo, einheit: "km/h" },
          rechnung: `${km} / (${zeiten})`,
        },
      ],
      loesungsweg: [
        `Um ${uhr(halb)} hat er die Hälfte geschafft, um ${uhr(ziel)} ist er am Ziel. Für die zweite Hälfte braucht er also ${dauer(haelfte)}, für die ganze Strecke ${stunden} h.`,
        `Er ist darum um ${uhr(start)} losgefahren. Bis ${uhr(zwischen)} ist er ${dauer(unterwegs)} unterwegs und hat ${km} km zurückgelegt.`,
        `${dauer(unterwegs)} sind ${halbeStunden} halbe Stunden: ${km} km : ${halbeStunden} = ${proHalbe} km in einer halben Stunde. Die Geschwindigkeit ist ${tempo} km/h.`,
        `Die ganze Strecke: ${stunden} · ${tempo} km = ${stunden * tempo} km`,
      ],
    };
  },
});

/** Fünf aufsteigende Ziffern mit erster Ziffer ab `erste` und gegebener Quersumme, der Grösse nach. */
function aufsteigende(erste: number, quersumme: number): number[][] {
  const treffer: number[][] = [];
  const suche = (ziffern: number[]) => {
    if (ziffern.length === 5) {
      if (ziffern.reduce((summe, ziffer) => summe + ziffer, 0) === quersumme) treffer.push(ziffern);
      return;
    }
    const letzte = ziffern[ziffern.length - 1];
    for (let ziffer = letzte === undefined ? erste : letzte + 1; ziffer <= 9; ziffer++) {
      suche([...ziffern, ziffer]);
    }
  };
  suche([]);
  return treffer;
}

/** Aufgabe 7: fünfstellige Zahlen mit aufsteigenden Ziffern und gegebener Quersumme. */
const aufgabe7 = vorlage({
  original: "m-2014-07",
  werte: { zehntausender: 2, quersumme: 25 },
  ziehe: (z) =>
    z.suche(() => {
      const zehntausender = z.aus([2, 3]);
      const quersumme = z.ganz(20, 33);
      const anzahl = aufsteigende(zehntausender, quersumme).length;
      // Die erste Ziffer, mit der schon die kleinsten Ziffern zu viel ergeben, ist höchstens 4.
      const zuGross = Math.floor((quersumme - 10) / 5) + 1;
      if (anzahl < 3 || anzahl > 7 || zuGross > 4) return null;
      return { zehntausender, quersumme };
    }),
  baue: ({ zehntausender, quersumme }) => {
    const alle = aufsteigende(zehntausender, quersumme);
    const zahlen = alle.map((ziffern) => Number(ziffern.join("")));
    const ersteZiffern = [...new Set(alle.map((ziffern) => ziffern[0] as number))];
    const zuGross = (ersteZiffern[ersteZiffern.length - 1] as number) + 1;
    const kleinste = [0, 1, 2, 3, 4].map((i) => zuGross + i);
    const faelle = ersteZiffern.map((ziffer, i) => {
      const reste = alle.filter((ziffern) => ziffern[0] === ziffer).map((ziffern) => ziffern.slice(1).join(" + "));
      const summe = i === 0 ? `${quersumme} − ${ziffer} = ${quersumme - ziffer}` : `${quersumme - ziffer}`;
      const wie =
        reste.length === 1 ? `Das geht nur mit ${reste[0]}.` : `Gehe sie der Reihe nach durch: ${aufzaehlung(reste)}.`;
      return `Erste Ziffer ${ziffer}: Die anderen vier Ziffern ergeben zusammen ${summe}. ${wie}`;
    });
    return {
      text:
        `Wir betrachten fünfstellige Zahlen, bei denen von links nach rechts jede Ziffer grösser ist als die ihr vorangehende. ` +
        `Finde alle solchen Zahlen, die grösser als ${zehntausender}0 000 sind und deren Quersumme ${quersumme} ist. ` +
        `Notiere alle gesuchten Zahlen der Grösse nach. Beginne mit der kleinsten.`,
      items: [{ id: "a", format: "zahlenliste", loesung: zahlen }],
      loesungsweg: [
        `Die Zahl ist grösser als ${zehntausender}0 000, und die Ziffern werden von links nach rechts immer grösser. Die erste Ziffer ist darum mindestens ${zehntausender}.`,
        ...faelle,
        `Erste Ziffer ${zuGross} oder grösser: Schon die kleinsten Ziffern ${kleinste.join(" + ")} = ${kleinste.reduce((summe, ziffer) => summe + ziffer, 0)} sind zu viel.`,
        `Die Zahlen sind ${aufzaehlung(zahlen.map(String))}.`,
      ],
    };
  },
});

/** Aufgabe 8: zwei Mehlsorten, Preisverhältnis über gleich teure Mengen. */
const aufgabe8 = vorlage({
  original: "m-2014-08",
  werte: {
    saeckeWeiss: 16,
    kgWeiss: 2.5,
    saeckeRoggen: 18,
    kgRoggen: 2,
    preis: 132,
    gleichRoggen: 9,
    gleichWeiss: 12,
    naechsteWeiss: 20,
    naechsteRoggen: 15,
  },
  ziehe: (z) =>
    z.suche(() => {
      // Roggenmehl ist teurer: a kg Roggenmehl kosten so viel wie b kg Weissmehl, a < b.
      const [a, b] = z.aus([
        [2, 3],
        [3, 4],
        [4, 5],
        [3, 5],
        [5, 6],
      ] as const);
      const erweitert = z.ganz(2, 4);
      const gleichRoggen = a * erweitert;
      const gleichWeiss = b * erweitert;
      const kgWeiss = z.aus([1.5, 2.5]);
      const kgRoggen = z.aus([2, 3, 4]);
      const saeckeWeiss = z.ganz(10, 30, 2);
      const naechsteWeiss = z.ganz(10, 30, 2);
      const saeckeRoggen = z.ganz(8, 30);
      const naechsteRoggen = z.ganz(8, 30);
      const kiloPreis = z.aus([1.2, 1.4, 1.5, 1.6, 1.8, 2.2, 2.4, 2.5]);
      // Vier verschiedene Anzahlen Säcke.
      if (new Set([saeckeWeiss, saeckeRoggen, naechsteWeiss, naechsteRoggen]).size < 4) return null;
      const roggen = saeckeRoggen * kgRoggen;
      const naechsterRoggen = naechsteRoggen * kgRoggen;
      if (gleichWeiss > 20 || roggen > 60 || naechsterRoggen > 60) return null;
      // Die erste Menge Roggenmehl ist ein kleines Vielfaches der genannten Menge, die zweite geht ohne Rest auf.
      const faktor = roggen / gleichRoggen;
      if (!istGanz(faktor) || faktor < 2 || faktor > 9 || naechsterRoggen % a !== 0) return null;
      const wieWeiss = saeckeWeiss * kgWeiss + faktor * gleichWeiss;
      const naechsteWieWeiss = naechsteWeiss * kgWeiss + (naechsterRoggen / a) * b;
      if (wieWeiss > 150 || naechsteWieWeiss > 150 || wieWeiss === naechsteWieWeiss) return null;
      const preis = glatt(wieWeiss * kiloPreis);
      const naechsterPreis = glatt(naechsteWieWeiss * kiloPreis);
      if (!istGanz(preis) || !istGanz(naechsterPreis)) return null;
      return {
        saeckeWeiss,
        kgWeiss,
        saeckeRoggen,
        kgRoggen,
        preis,
        gleichRoggen,
        gleichWeiss,
        naechsteWeiss,
        naechsteRoggen,
      };
    }),
  baue: (werte) => {
    const { saeckeWeiss, kgWeiss, saeckeRoggen, kgRoggen, preis } = werte;
    const { gleichRoggen, gleichWeiss, naechsteWeiss, naechsteRoggen } = werte;
    const weiss = glatt(saeckeWeiss * kgWeiss);
    const roggen = saeckeRoggen * kgRoggen;
    const faktor = roggen / gleichRoggen;
    const roggenWieWeiss = faktor * gleichWeiss;
    const wieWeiss = weiss + roggenWieWeiss;
    const kiloPreis = glatt(preis / wieWeiss);
    const naechstesWeiss = glatt(naechsteWeiss * kgWeiss);
    const naechsterRoggen = naechsteRoggen * kgRoggen;
    const naechsterRoggenWieWeiss = glatt((naechsterRoggen * gleichWeiss) / gleichRoggen);
    const naechsteWieWeiss = naechstesWeiss + naechsterRoggenWieWeiss;
    const naechsterPreis = glatt(naechsteWieWeiss * kiloPreis);
    return {
      text:
        `Eine Bäckerei bestellt ${saeckeWeiss} Säcke zu je ${kgWeiss} kg Weissmehl und ${saeckeRoggen} Säcke zu je ${kgRoggen} kg Roggenmehl und bezahlt insgesamt ${preis} Fr. ` +
        `Dabei kosten ${gleichRoggen} kg Roggenmehl gleich viel wie ${gleichWeiss} kg Weissmehl. ` +
        `Wie teuer wird die nächste Bestellung von ${naechsteWeiss} Säcken Weissmehl und ${naechsteRoggen} Säcken Roggenmehl?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: naechsterPreis, einheit: "Fr." },
          rechnung:
            `(${naechsteWeiss} * ${kgWeiss} + ${naechsteRoggen} * ${kgRoggen} * ${gleichWeiss} / ${gleichRoggen}) * ${preis} / ` +
            `(${saeckeWeiss} * ${kgWeiss} + ${saeckeRoggen} * ${kgRoggen} * ${gleichWeiss} / ${gleichRoggen})`,
        },
      ],
      loesungsweg: [
        `Erste Bestellung: ${saeckeWeiss} · ${kgWeiss} kg = ${weiss} kg Weissmehl und ${saeckeRoggen} · ${kgRoggen} kg = ${roggen} kg Roggenmehl.`,
        `${gleichRoggen} kg Roggenmehl kosten gleich viel wie ${gleichWeiss} kg Weissmehl. ${roggen} kg Roggenmehl sind ${faktor} · ${gleichRoggen} kg, sie kosten gleich viel wie ${faktor} · ${gleichWeiss} kg = ${roggenWieWeiss} kg Weissmehl.`,
        `Die erste Bestellung kostet also gleich viel wie ${weiss} kg + ${roggenWieWeiss} kg = ${wieWeiss} kg Weissmehl. 1 kg Weissmehl kostet ${preis} Fr. : ${wieWeiss} = ${kiloPreis.toFixed(2)} Fr.`,
        `Nächste Bestellung: ${naechsteWeiss} · ${kgWeiss} kg = ${naechstesWeiss} kg Weissmehl und ${naechsteRoggen} · ${kgRoggen} kg = ${naechsterRoggen} kg Roggenmehl. ${naechsterRoggen} kg Roggenmehl kosten gleich viel wie ${naechsterRoggenWieWeiss} kg Weissmehl.`,
        `Zusammen kostet das gleich viel wie ${naechstesWeiss} kg + ${naechsterRoggenWieWeiss} kg = ${naechsteWieWeiss} kg Weissmehl: ${naechsteWieWeiss} · ${kiloPreis.toFixed(2)} Fr. = ${naechsterPreis} Fr.`,
      ],
    };
  },
});

/** Vorlagen zu den Mathematikaufgaben der Prüfung 2014. */
export const VORLAGEN_2014: Vorlage[] = [
  aufgabe1,
  aufgabe2,
  aufgabe3,
  aufgabe4,
  aufgabe5,
  aufgabe6,
  aufgabe7,
  aufgabe8,
];
