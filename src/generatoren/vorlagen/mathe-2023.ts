import { bruch, ggT, glatt, istGanz } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";

/** «6 h 40 min» für 400 Minuten. */
const dauer = (minuten: number) => `${Math.floor(minuten / 60)} h ${minuten % 60} min`;

/** Gekürzte Bruchteile einer Stunde, die ganze Minuten ergeben (ohne Stammbrüche). */
const STUNDENBRUECHE = [
  [2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [5, 6], [3, 10], [7, 10], [9, 10], [5, 12], [7, 12], [11, 12],
].map(([zaehler = 1, nenner = 1]) => ({ zaehler, nenner }));

/** Aufgabe 1: fehlende Zahl im Kästchen, einmal mit t und kg, einmal mit h und min. */
const aufgabe1 = vorlage({
  original: "m-2023-01",
  werte: {
    faktor: 2,
    summand: 536,
    gesamtKg: 1240,
    teil: { zaehler: 5, nenner: 9 },
    stunden: 2,
    minuten: 33,
    rest: { zaehler: 3, nenner: 5 },
  },
  ziehe: (z) => {
    const gewicht = z.suche(() => {
      const faktor = z.ganz(2, 6);
      // Zwei Nachkommastellen in Tonnen: Zehner, aber keine Hunderter.
      const gesamtKg = z.ganz(1010, 2990, 10);
      const summand = z.ganz(105, 895);
      if (gesamtKg % 100 === 0 || summand % 10 === 0) return null;
      const kaestchen = (gesamtKg - summand) / faktor;
      if (!istGanz(kaestchen) || kaestchen < 100 || kaestchen > 999) return null;
      return { faktor, summand, gesamtKg };
    });
    const zeit = z.suche(() => {
      const nenner = z.aus([7, 8, 9, 11, 12]);
      const zaehler = z.ganz(2, nenner - 1);
      const stunden = z.ganz(1, 3);
      const minuten = z.ganz(11, 59);
      const rest = z.aus(STUNDENBRUECHE);
      if (ggT(zaehler, nenner) !== 1) return null;
      if (nenner === rest.nenner || minuten % 5 === 0) return null;
      const alles = stunden * 60 + minuten;
      const einTeil = alles / nenner;
      if (!istGanz(einTeil) || einTeil < 9) return null;
      const restMin = (rest.zaehler * 60) / rest.nenner;
      const kaestchen = zaehler * einTeil - restMin;
      if (kaestchen < 5 || kaestchen > 99 || kaestchen === restMin) return null;
      return { teil: { zaehler, nenner }, stunden, minuten, rest };
    });
    return { ...gewicht, ...zeit };
  },
  baue: ({ faktor, summand, gesamtKg, teil, stunden, minuten, rest }) => {
    const tonnen = gesamtKg / 1000;
    const ohneSummand = gesamtKg - summand;
    const kaestchenA = ohneSummand / faktor;

    const alles = stunden * 60 + minuten;
    const restMin = (rest.zaehler * 60) / rest.nenner;
    const einTeil = alles / teil.nenner;
    const teilMin = teil.zaehler * einTeil;
    const kaestchenB = teilMin - restMin;
    const teilText = bruch(teil.zaehler, teil.nenner);
    const restText = bruch(rest.zaehler, rest.nenner);
    return {
      text: "Bestimme die fehlende Zahl im Kästchen.",
      items: [
        {
          id: "a",
          frage: `${faktor} · □ kg + ${summand} kg = ${tonnen} t`,
          format: "zahl",
          loesung: kaestchenA,
          einheit: "kg",
          rechnung: `(${tonnen} * 1000 - ${summand}) / ${faktor}`,
        },
        {
          id: "b",
          frage: `(${teilText} von ${stunden} h ${minuten} min) − □ min = ${restText} h`,
          format: "zahl",
          loesung: kaestchenB,
          einheit: "min",
          rechnung: `${teil.zaehler} / ${teil.nenner} * (${stunden} * 60 + ${minuten}) - ${rest.zaehler} / ${rest.nenner} * 60`,
        },
      ],
      loesungsweg: [
        `a) Wandle in kg um: ${tonnen} t = ${gesamtKg} kg`,
        `a) Ziehe die ${summand} kg ab: ${gesamtKg} kg − ${summand} kg = ${ohneSummand} kg`,
        `a) ${faktor} · □ kg = ${ohneSummand} kg, also □ = ${ohneSummand} : ${faktor} = ${kaestchenA}`,
        `b) Wandle in Minuten um: ${stunden} h ${minuten} min = ${alles} min und ${restText} h = ${restMin} min`,
        `b) ${teilText} von ${alles} min: ${alles} min : ${teil.nenner} = ${einTeil} min und ${teil.zaehler} · ${einTeil} min = ${teilMin} min`,
        `b) □ min = ${teilMin} min − ${restMin} min = ${kaestchenB} min, also □ = ${kaestchenB}`,
      ],
    };
  },
});

/** Flüge: Dauer in Minuten und Kilometer pro Zeitabschnitt (ggT von Dauer und 60). */
const FLUGZEITEN = [70, 75, 80, 90, 100];

/** Autofahrt nach Paris: in `min` Minuten `km` Kilometer (75 bis 100 km/h). */
const AUTOTEMPI = [
  { min: 5, km: 8 },
  { min: 5, km: 7 },
  { min: 3, km: 4 },
  { min: 3, km: 5 },
  { min: 2, km: 3 },
  { min: 4, km: 5 },
  { min: 7, km: 10 },
  { min: 7, km: 11 },
];

/** Aufgabe 2: Tabelle mit Distanzen und Reisezeiten, Differenz, Geschwindigkeit, Zeitersparnis. */
const aufgabe2 = vorlage({
  original: "m-2023-02",
  werte: {
    luftBruessel: 493,
    flugBruessel: 500,
    flugzeitBruessel: 75,
    zugParis: 575,
    zugBruessel: 848,
    autoParis: 640,
    autozeitParis: 400,
    autoBruessel: 632,
    autozeitBruessel: 435,
  },
  ziehe: (z) =>
    z.suche(() => {
      // b) Flug nach Brüssel: Die Strecke pro Zeitabschnitt ist eine glatte Zahl.
      const flugzeitBruessel = z.aus(FLUGZEITEN);
      const abschnitt = ggT(flugzeitBruessel, 60);
      const proAbschnitt = z.ganz(60, 200, 5);
      const flugBruessel = proAbschnitt * (flugzeitBruessel / abschnitt);
      const tempo = proAbschnitt * (60 / abschnitt);
      if (flugBruessel < 440 || flugBruessel > 600 || tempo < 330 || tempo > 480) return null;
      const luftBruessel = flugBruessel - z.ganz(3, 9);

      // a) Zug: Brüssel liegt 220 bis 330 km hinter Paris.
      const zugParis = z.ganz(541, 619);
      const zugBruessel = z.ganz(790, 899);
      const differenz = zugBruessel - zugParis;
      if (zugParis % 10 === 0 || differenz < 220 || differenz > 330 || differenz % 10 === 0) return null;

      // c) Auto: nach Paris in `min` Minuten `km` Kilometer.
      const { min, km } = z.aus(AUTOTEMPI);
      const autozeitParis = z.ganz(330, 480, 5);
      if (autozeitParis % min !== 0 || autozeitParis % 60 === 0) return null;
      const autoParis = (autozeitParis / min) * km;
      if (autoParis < 560 || autoParis > 700) return null;
      const autoBruessel = z.ganz(Math.ceil(580 / km), Math.floor(720 / km)) * km;
      if (Math.abs(autoBruessel - autoParis) < 5 || autoBruessel < flugBruessel + 30) return null;
      const gleichSchnell = (autoBruessel / km) * min;
      const autozeitBruessel = z.ganz(360, 510, 5);
      const ersparnis = autozeitBruessel - gleichSchnell;
      if (autozeitBruessel % 60 === 0 || ersparnis < 10 || ersparnis > 60) return null;
      if (autozeitBruessel === autozeitParis) return null;

      return {
        luftBruessel,
        flugBruessel,
        flugzeitBruessel,
        zugParis,
        zugBruessel,
        autoParis,
        autozeitParis,
        autoBruessel,
        autozeitBruessel,
      };
    }),
  baue: (w) => {
    const zugRest = w.zugBruessel - w.zugParis;

    const abschnitt = ggT(w.flugzeitBruessel, 60);
    const proAbschnitt = w.flugBruessel / (w.flugzeitBruessel / abschnitt);
    const abschnitteProStunde = 60 / abschnitt;
    const tempo = proAbschnitt * abschnitteProStunde;
    const flugStunden = Math.floor(w.flugzeitBruessel / 60);
    const flugMinuten = w.flugzeitBruessel % 60;

    const teiler = ggT(w.autoParis, w.autozeitParis);
    const min = w.autozeitParis / teiler;
    const km = w.autoParis / teiler;
    const mal = w.autoBruessel / km;
    const gleichSchnell = mal * min;
    const ersparnis = w.autozeitBruessel - gleichSchnell;
    const stunden = (minuten: number) => Math.floor(minuten / 60);
    return {
      text: "Die folgende Tabelle zeigt die Distanzen und Zeiten für die jeweils schnellsten Verbindungen.",
      tabelle: [
        ["", "Zürich – Paris: Distanz", "Zürich – Paris: Reisezeit", "Zürich – Brüssel: Distanz", "Zürich – Brüssel: Reisezeit"],
        ["Luftlinie", "488 km", "x", `${w.luftBruessel} km`, "x"],
        ["Flugzeug", "490 km", "1 h 15 min", `${w.flugBruessel} km`, dauer(w.flugzeitBruessel)],
        ["Zug", `${w.zugParis} km`, "4 h 10 min", `${w.zugBruessel} km`, "6 h 50 min"],
        ["Auto", `${w.autoParis} km`, dauer(w.autozeitParis), `${w.autoBruessel} km`, dauer(w.autozeitBruessel)],
      ],
      items: [
        {
          id: "a",
          frage:
            "Der schnellste Weg mit dem Zug von Zürich nach Brüssel führt über Paris. Wie weit ist demnach die Distanz von Paris nach Brüssel mit dem Zug?",
          format: "groesse",
          loesung: { wert: zugRest, einheit: "km" },
          rechnung: `${w.zugBruessel} - ${w.zugParis}`,
        },
        {
          id: "b",
          frage: "Wie viele km/h beträgt die Durchschnittsgeschwindigkeit eines Fluges von Zürich nach Brüssel?",
          format: "zahl",
          loesung: tempo,
          einheit: "km/h",
          rechnung: `${w.flugBruessel} / (${flugStunden} + ${flugMinuten} / 60)`,
        },
        {
          id: "c",
          frage:
            "Wie viele Minuten könnte ein Auto auf der Fahrt von Zürich nach Brüssel einsparen, wenn es gleich schnell fahren könnte wie ein Auto auf der Fahrt von Zürich nach Paris?",
          format: "zahl",
          loesung: ersparnis,
          einheit: "min",
          rechnung:
            `(${stunden(w.autozeitBruessel)} * 60 + ${w.autozeitBruessel % 60}) - ${w.autoBruessel} / ` +
            `(${w.autoParis} / (${stunden(w.autozeitParis)} * 60 + ${w.autozeitParis % 60}))`,
        },
      ],
      loesungsweg: [
        `a) Der Zug nach Brüssel fährt zuerst die Strecke Zürich – Paris. Ziehe sie von der ganzen Strecke ab: ${w.zugBruessel} km − ${w.zugParis} km = ${zugRest} km`,
        `b) Das Flugzeug braucht für ${w.flugBruessel} km ${dauer(w.flugzeitBruessel)}, das sind ${w.flugzeitBruessel} min. In ${abschnitt} min fliegt es also ${proAbschnitt} km.`,
        `b) In 60 min fliegt es ${abschnitteProStunde} · ${proAbschnitt} km = ${tempo} km. Die Durchschnittsgeschwindigkeit beträgt ${tempo} km/h.`,
        `c) Das Auto nach Paris braucht für ${w.autoParis} km ${dauer(w.autozeitParis)}, das sind ${w.autozeitParis} min. Es legt also in ${min} min ${km} km zurück.`,
        `c) Für die ${w.autoBruessel} km nach Brüssel bräuchte es so ${w.autoBruessel} : ${km} = ${mal} mal ${min} min, das sind ${gleichSchnell} min.`,
        `c) Tatsächlich braucht das Auto nach Brüssel ${dauer(w.autozeitBruessel)}, das sind ${w.autozeitBruessel} min. Es könnte ${w.autozeitBruessel} min − ${gleichSchnell} min = ${ersparnis} min einsparen.`,
      ],
    };
  },
});

/** Aufgabe 4 a): «gross-mal minus klein-mal», z.B. 100 · x − 10 · x. */
const ZERLEGUNGEN = [
  { gross: 100, klein: 10 },
  { gross: 100, klein: 20 },
  { gross: 100, klein: 5 },
  { gross: 100, klein: 2 },
  { gross: 50, klein: 5 },
  { gross: 50, klein: 10 },
  { gross: 20, klein: 2 },
  { gross: 200, klein: 20 },
  { gross: 200, klein: 10 },
  { gross: 1000, klein: 100 },
  { gross: 1000, klein: 10 },
];

/** Welche der Aussagen a), b) und d) stimmen: alle Muster ausser «alle richtig». */
const WAHRHEITEN: readonly (readonly [boolean, boolean, boolean])[] = [
  [true, false, true],
  [true, true, false],
  [false, true, true],
  [true, false, false],
  [false, true, false],
  [false, false, true],
  [false, false, false],
];

/** Aufgabe 4: Rechengesetze erkennen, ohne zu rechnen. Ob eine Aussage stimmt, hängt von den Zahlen ab. */
const aufgabe4 = vorlage({
  original: "m-2023-04",
  werte: {
    a: { links: 90, gross: 100, klein: 10, zahl: 568.1 },
    b: { start: 7895.21, ab: 168.7, dazu: 31.3, rechts: 200 },
    c: { erster: 89.65, zweiter: 6.3 },
    d: { zahl: 871.9, durch1: 75, durch2: 3, rechts: 25 },
  },
  ziehe: (z) =>
    z.suche(() => {
      // c) stimmt immer. Von a), b) und d) ist mindestens eine Aussage falsch.
      const [stimmtA, stimmtB, stimmtD] = z.aus(WAHRHEITEN);

      /** Dezimalzahl, deren letzte Stelle keine Null ist. */
      const dezimal = (min: number, max: number, teiler: number) =>
        z.suche(() => {
          const ziffern = z.ganz(min, max);
          return ziffern % 10 === 0 ? null : ziffern / teiler;
        });

      // a) 100-mal minus 10-mal ist 90-mal. Falsch: 80-mal (die 10 doppelt abgezogen) oder 110-mal.
      const { gross, klein } = z.aus(ZERLEGUNGEN);
      const links = stimmtA ? gross - klein : z.aus([gross - 2 * klein, gross + klein]);
      const a = { links, gross, klein, zahl: dezimal(1001, 9999, 10) };
      if (Math.floor(a.zahl) === links) return null;

      // b) Rechts steht eine runde Zahl. Richtig ist sie als Differenz, falsch als Summe.
      const rechtsB = z.aus([100, 150, 200, 250, 300, 400, 500]);
      const dazu = dezimal(111, 899, 10);
      const ab = glatt(stimmtB ? rechtsB + dazu : rechtsB - dazu);
      if (ab - dazu < 20) return null;
      const b = { start: dezimal(100001, 999999, 100), ab, dazu, rechts: rechtsB };

      // c) Vertauschte Faktoren.
      const c = { erster: dezimal(1001, 9999, 100), zweiter: dezimal(21, 99, 10) };

      // d) Zweimal teilen heisst durch das Produkt teilen, nicht durch den Quotienten.
      const durch2 = z.ganz(2, 9);
      const durch1 = durch2 * z.ganz(3, 30);
      if (durch1 < 12 || durch1 > 99) return null;
      const d = {
        zahl: dezimal(1001, 9999, 10),
        durch1,
        durch2,
        rechts: stimmtD ? durch1 * durch2 : durch1 / durch2,
      };
      return { a, b, c, d };
    }),
  baue: ({ a, b, c, d }) => {
    const malA = a.gross - a.klein;
    const stimmtA = a.links === malA;
    const abzugB = glatt(b.ab - b.dazu);
    const stimmtB = abzugB === b.rechts;
    const produktD = d.durch1 * d.durch2;
    const stimmtD = d.rechts === produktD;
    const optionen = ["richtig", "falsch"];
    return {
      text: "Sind die folgenden Aussagen richtig oder falsch? Beachte, dass die Aufgabe gelöst werden soll, ohne dass die Rechnungen ausgeführt werden. Es ist keine Begründung und kein Lösungsweg notwendig.",
      items: [
        {
          id: "a",
          frage: `${a.links} · ${a.zahl} = ${a.gross} · ${a.zahl} − ${a.klein} · ${a.zahl}`,
          format: "auswahl",
          optionen,
          loesung: stimmtA ? 0 : 1,
        },
        {
          id: "b",
          frage: `${b.start} − ${b.ab} + ${b.dazu} = ${b.start} − ${b.rechts}`,
          format: "auswahl",
          optionen,
          loesung: stimmtB ? 0 : 1,
        },
        {
          id: "c",
          frage: `${c.erster} · ${c.zweiter} = ${c.zweiter} · ${c.erster}`,
          format: "auswahl",
          optionen,
          loesung: 0,
        },
        {
          id: "d",
          frage: `${d.zahl} : ${d.durch1} : ${d.durch2} = ${d.zahl} : ${d.rechts}`,
          format: "auswahl",
          optionen,
          loesung: stimmtD ? 0 : 1,
        },
      ],
      loesungsweg: [
        `a) Vergleiche, wie oft ${a.zahl} gerechnet wird: links ${a.links}-mal, rechts ${a.gross}-mal minus ${a.klein}-mal.`,
        stimmtA
          ? `a) ${a.gross} − ${a.klein} = ${malA}, auf beiden Seiten steht also ${malA} · ${a.zahl}. Die Aussage ist richtig.`
          : `a) ${a.gross} − ${a.klein} = ${malA}, rechts steht also ${malA} · ${a.zahl}, links aber ${a.links} · ${a.zahl}. Die Aussage ist falsch.`,
        `b) Schau, was links mit ${b.start} geschieht: Es werden ${b.ab} abgezogen und danach ${b.dazu} dazugezählt.`,
        stimmtB
          ? `b) Das ist gleich viel wie ${b.ab} − ${b.dazu} = ${abzugB} abziehen. Die Aussage ist richtig.`
          : `b) Das ist gleich viel wie ${b.ab} − ${b.dazu} = ${abzugB} abziehen, nicht ${b.rechts}. Die Aussage ist falsch.`,
        "c) Auf beiden Seiten stehen dieselben Faktoren, nur vertauscht. Beim Malrechnen darfst du die Faktoren vertauschen. Die Aussage ist richtig.",
        `d) Wer zuerst durch ${d.durch1} und dann durch ${d.durch2} teilt, teilt insgesamt durch ${d.durch1} · ${d.durch2}.`,
        stimmtD
          ? `d) ${d.durch1} · ${d.durch2} = ${produktD}. Die Aussage ist richtig.`
          : `d) ${d.durch1} · ${d.durch2} = ${produktD}, nicht ${d.rechts}. Die Aussage ist falsch.`,
      ],
    };
  },
});

/**
 * Packungsgrössen für Aufgabe 8: Für das kleinste gemeinsame Vielfache braucht es genau
 * eine Packung Gabeln mehr als Packungen Messer (wie bei 4 und 6), und keine der beiden
 * Grössen ist ein Vielfaches der anderen.
 */
const PACKUNGEN = [
  { gabeln: 4, messer: 6 },
  { gabeln: 6, messer: 8 },
  { gabeln: 8, messer: 10 },
  { gabeln: 10, messer: 12 },
  { gabeln: 6, messer: 9 },
  { gabeln: 9, messer: 12 },
  { gabeln: 12, messer: 15 },
  { gabeln: 8, messer: 12 },
  { gabeln: 12, messer: 16 },
  { gabeln: 10, messer: 15 },
  { gabeln: 12, messer: 18 },
];

/** Aufgabe 8: gleich viele Gabeln und Messer aus verschieden grossen Packungen. */
const aufgabe8 = vorlage({
  original: "m-2023-08",
  werte: { gabeln: 4, messer: 6, mehr: 13 },
  ziehe: (z) =>
    z.suche(() => {
      // Das Mischen ändert nur die Zufallsfolge: So bekommen die ersten Varianten verschiedene Packungen.
      const { gabeln, messer } = z.aus(z.mische(PACKUNGEN));
      const mehr = z.ganz(7, 19);
      const stueck = mehr * ((gabeln * messer) / ggT(gabeln, messer));
      if (mehr === 10 || stueck > 600) return null;
      return { gabeln, messer, mehr };
    }),
  baue: ({ gabeln, messer, mehr }) => {
    const vielfaches = (gabeln * messer) / ggT(gabeln, messer);
    const jeGabeln = vielfaches / gabeln;
    const jeMesser = vielfaches / messer;
    const stueck = mehr * vielfaches;
    const packungenGabeln = stueck / gabeln;
    const packungenMesser = stueck / messer;
    return {
      text:
        `Gabeln werden in Packungen zu ${gabeln} Stück verkauft und Messer in Packungen zu ${messer} Stück. ` +
        `Ein Wirt möchte gleich viele Stück Messer wie Gabeln kaufen. ` +
        `Dazu kauft er ${mehr} Packungen Gabeln mehr als Packungen Messer.\n\n` +
        `Wie viele Stück Gabeln hat der Wirt gekauft?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: stueck,
          einheit: "Gabeln",
          rechnung: `${mehr} * ${gabeln} / (${messer} - ${gabeln}) * ${messer}`,
        },
      ],
      loesungsweg: [
        `Die Anzahl Gabeln und Messer ist gleich. Sie muss ein Vielfaches von ${gabeln} und von ${messer} sein, also ein Vielfaches von ${vielfaches}.`,
        `Für genau ${vielfaches} Gabeln und ${vielfaches} Messer braucht es ${vielfaches} : ${gabeln} = ${jeGabeln} Packungen Gabeln und ${vielfaches} : ${messer} = ${jeMesser} Packungen Messer. Das ist ${jeGabeln - jeMesser} Packung Gabeln mehr.`,
        `Der Wirt kauft aber ${mehr} Packungen Gabeln mehr. Er kauft also ${mehr}-mal so viel: ${mehr} · ${vielfaches} = ${stueck}.`,
        `Probe: ${stueck} : ${gabeln} = ${packungenGabeln} Packungen Gabeln und ${stueck} : ${messer} = ${packungenMesser} Packungen Messer, ${packungenGabeln} − ${packungenMesser} = ${mehr}. Der Wirt hat ${stueck} Gabeln gekauft.`,
      ],
    };
  },
});

/** Vorlagen zu den Mathematikaufgaben der Prüfung 2023. */
export const VORLAGEN_2023: Vorlage[] = [aufgabe1, aufgabe2, aufgabe4, aufgabe8];
