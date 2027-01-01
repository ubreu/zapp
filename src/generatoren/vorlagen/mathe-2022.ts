import { bruch, ggT, glatt, istGanz, tausender, zahlwort } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";

type Bruch = { zaehler: number; nenner: number };

/** Alle gekürzten echten Brüche mit Nenner bis `maxNenner`, die `passt` erfüllen. */
function echteBrueche(maxNenner: number, passt: (b: Bruch) => boolean): Bruch[] {
  const liste: Bruch[] = [];
  for (let nenner = 2; nenner <= maxNenner; nenner++) {
    for (let zaehler = 1; zaehler < nenner; zaehler++) {
      const kandidat = { zaehler, nenner };
      if (ggT(zaehler, nenner) === 1 && passt(kandidat)) liste.push(kandidat);
    }
  }
  return liste;
}

/** Aufgabe 1: geschickt rechnen, zwei Produkte mit gemeinsamem Faktor zusammenfassen. */
const aufgabe1 = vorlage({
  original: "m-2022-01",
  werte: { a: 12.32, faktor: 56, minus: 100.8, n: 19, m: 4.2, b: 7.68 },
  ziehe: (z) =>
    z.suche(() => {
      // a + b ist eine glatte Zehnerzahl, beide mit zwei Nachkommastellen.
      const summe = z.aus([10, 20, 30]);
      const hundertstel = z.ganz(101, summe * 100 - 101);
      if (hundertstel % 10 === 0) return null;
      const a = hundertstel / 100;
      const b = glatt(summe - a);
      const faktor = z.ganz(12, 98);
      if (faktor % 10 === 0) return null;
      // Die abgezogene Zahl ist (n + mehr) · m, so heben sich die Nachkommastellen auf.
      const n = z.ganz(11, 29);
      const m = z.ganz(2, 9) + z.ganz(1, 9) / 10;
      const mehr = z.aus([5, 10]);
      const produkt = glatt(n * m);
      const minus = glatt((n + mehr) * m);
      if (n === faktor) return null;
      if (istGanz(produkt) || istGanz(minus) || !istGanz(minus - produkt)) return null;
      return { a, faktor, minus, n, m, b };
    }),
  baue: ({ a, faktor, minus, n, m, b }) => {
    const summe = glatt(a + b);
    const gross = glatt(faktor * summe);
    const produkt = glatt(n * m);
    const weniger = glatt(minus - produkt);
    const ergebnis = glatt(gross - weniger);
    return {
      text:
        `Gib das Ergebnis an:\n\n(${a} · ${faktor}) − ${minus} + (${n} · ${m}) + (${faktor} · ${b})\n\n` +
        `Wenn du geschickt rechnest, kannst du den Rechenaufwand stark verringern.`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: ergebnis,
          rechnung: `(${a} * ${faktor}) - ${minus} + (${n} * ${m}) + (${faktor} * ${b})`,
        },
      ],
      loesungsweg: [
        `Zwei Produkte haben den Faktor ${faktor}. Fasse sie zusammen: (${a} · ${faktor}) + (${faktor} · ${b}) = ${faktor} · (${a} + ${b}) = ${faktor} · ${summe}`,
        `${faktor} · ${summe} = ${tausender(gross)}`,
        `${n} · ${m} = ${produkt}`,
        `Zusammen: ${tausender(gross)} − ${minus} + ${produkt} = ${tausender(gross)} − ${weniger} = ${tausender(ergebnis)}`,
      ],
    };
  },
});

const MONATE = [
  { monat: "Juni", tage: 30 },
  { monat: "Juli", tage: 31 },
  { monat: "August", tage: 31 },
];

/** Aufgabe 2: Klimatabelle, Bruchteil, Rest von den Monatstagen, Mittelwert rückwärts. */
const aufgabe2 = vorlage({
  original: "m-2022-02",
  werte: {
    monat: "Juli",
    tage: 31,
    nenner: 8,
    hitze15: 16,
    hitze21: 0,
    regen14: 20,
    regen15: 9,
    regen21: 20,
    tropen15: 5,
    temp14: 17.5,
    temp21: 17.6,
    mittel: 19.1,
  },
  ziehe: (z) =>
    z.suche(() => {
      const { monat, tage } = z.aus(MONATE);
      // 2015 ist der heisse, trockene Sommer, 2014 und 2021 sind kühl und nass.
      const nenner = z.ganz(3, 10);
      const hitze14 = z.ganz(2, 4);
      const hitze15 = nenner * hitze14;
      if (hitze15 < 8 || hitze15 > 20) return null;
      const hitze21 = z.ganz(0, 2);
      const regen14 = z.ganz(14, 22);
      const regen15 = z.ganz(5, 11);
      const regen21 = z.ganz(14, 22);
      const tropen15 = z.ganz(3, 9);
      const reste = [tage - hitze14 - regen14, tage - hitze15 - regen15, tage - hitze21 - regen21];
      if (reste.some((rest) => rest < 2)) return null;
      // Temperaturen in Zehntelgrad, alle mit einer Nachkommastelle.
      const zehntel14 = z.ganz(161, 189);
      const zehntel21 = z.ganz(161, 189);
      const zehntel15 = z.ganz(205, 235);
      const summe = zehntel14 + zehntel15 + zehntel21;
      if (zehntel14 === zehntel21 || summe % 3 !== 0) return null;
      const mittelZehntel = summe / 3;
      if ([zehntel14, zehntel15, zehntel21, mittelZehntel].some((wert) => wert % 10 === 0)) return null;
      return {
        monat,
        tage,
        nenner,
        hitze15,
        hitze21,
        regen14,
        regen15,
        regen21,
        tropen15,
        temp14: zehntel14 / 10,
        temp21: zehntel21 / 10,
        mittel: mittelZehntel / 10,
      };
    }),
  baue: ({ monat, tage, nenner, hitze15, hitze21, regen14, regen15, regen21, tropen15, temp14, temp21, mittel }) => {
    const hitze14 = hitze15 / nenner;
    const rest14 = tage - hitze14 - regen14;
    const rest15 = tage - hitze15 - regen15;
    const rest21 = tage - hitze21 - regen21;
    const summe = glatt(3 * mittel);
    const temp15 = glatt(summe - temp14 - temp21);
    return {
      text: `**Klima**\n\nDer Monat ${monat} hat ${tage} Tage. In der folgenden Tabelle sind Hitzetage und Regentage immer verschiedene Tage.`,
      tabelle: [
        ["Kanton Zürich", `${monat} 2014`, `${monat} 2015`, `${monat} 2021`],
        ["Anzahl Hitzetage", "?", `${hitze15}`, `${hitze21}`],
        ["Anzahl Regentage", `${regen14}`, `${regen15}`, `${regen21}`],
        ["Anzahl Tropennächte", "0", `${tropen15}`, "0"],
        ["durchschnittliche Temperatur", `${temp14} °C`, "?", `${temp21} °C`],
      ],
      items: [
        {
          id: "a",
          frage: `Die Anzahl Hitzetage im ${monat} 2014 beträgt ${bruch(1, nenner)} der Hitzetage im ${monat} 2015. Wie viele Hitzetage gab es im ${monat} 2014?`,
          format: "zahl",
          loesung: hitze14,
          einheit: "Hitzetage",
          rechnung: `${hitze15} * (1/${nenner})`,
        },
        {
          id: "b",
          frage: `Wie viele Tage im ${monat} der drei Jahre 2014, 2015 und 2021 waren insgesamt weder Hitzetage noch Regentage?`,
          format: "zahl",
          loesung: rest14 + rest15 + rest21,
          einheit: "Tage",
          rechnung: `(${tage} - ${hitze15} * (1/${nenner}) - ${regen14}) + (${tage} - ${hitze15} - ${regen15}) + (${tage} - ${hitze21} - ${regen21})`,
        },
        {
          id: "c",
          frage: `Der Mittelwert der drei Durchschnittstemperaturen beträgt ${mittel} °C. Wie viele Grad Celsius beträgt die Durchschnittstemperatur im ${monat} 2015?`,
          format: "zahl",
          loesung: temp15,
          einheit: "°C",
          rechnung: `3 * ${mittel} - ${temp14} - ${temp21}`,
        },
      ],
      loesungsweg: [
        `a) Im ${monat} 2015 gab es ${hitze15} Hitzetage. Gesucht ist ${bruch(1, nenner)} davon.`,
        `a) ${hitze15} : ${nenner} = ${hitze14} Hitzetage`,
        `b) Zähle für jedes Jahr Hitzetage und Regentage von den ${tage} Tagen ab. ${monat} 2014: ${tage} − ${hitze14} − ${regen14} = ${rest14} Tage`,
        `b) ${monat} 2015: ${tage} − ${hitze15} − ${regen15} = ${rest15} Tage. ${monat} 2021: ${tage} − ${hitze21} − ${regen21} = ${rest21} Tage`,
        `b) Insgesamt: ${rest14} + ${rest15} + ${rest21} = ${rest14 + rest15 + rest21} Tage`,
        `c) Der Mittelwert ist die Summe geteilt durch 3. Die drei Temperaturen ergeben zusammen also 3 · ${mittel} °C = ${summe} °C.`,
        `c) ${monat} 2015: ${summe} °C − ${temp14} °C − ${temp21} °C = ${temp15} °C`,
      ],
    };
  },
});

/** Anteil der Butterbrezel: Zähler mindestens 2, damit rückwärts geteilt werden muss. */
const BUTTER = echteBrueche(9, ({ zaehler }) => zaehler >= 2);
/** Gegessener Anteil: höchstens zwei Drittel («nur»), der Rest hat einen Zähler ab 2. */
const GEGESSEN = echteBrueche(
  9,
  ({ zaehler, nenner }) => zaehler >= 2 && nenner - zaehler >= 2 && zaehler * 3 <= nenner * 2,
);

/** Aufgabe 4: Brezel, zweimal vom Bruchteil auf das Ganze schliessen. */
const aufgabe4 = vorlage({
  original: "m-2022-04",
  werte: { butter: { zaehler: 3, nenner: 5 }, gegessen: { zaehler: 3, nenner: 7 }, uebrig: 12 },
  ziehe: (z) =>
    z.suche(() => {
      const butter = z.aus(BUTTER);
      const gegessen = z.aus(GEGESSEN);
      if (butter.zaehler === gegessen.zaehler && butter.nenner === gegessen.nenner) return null;
      const teil = z.ganz(2, 9);
      const uebrig = teil * (gegessen.nenner - gegessen.zaehler);
      const butterbrezel = teil * gegessen.nenner;
      if (butterbrezel % butter.zaehler !== 0) return null;
      const teilAlle = butterbrezel / butter.zaehler;
      const alle = teilAlle * butter.nenner;
      if (teilAlle < 2 || alle < 20 || alle > 100) return null;
      return { butter, gegessen, uebrig };
    }),
  baue: ({ butter, gegessen, uebrig }) => {
    const restZaehler = gegessen.nenner - gegessen.zaehler;
    const teil = uebrig / restZaehler;
    const butterbrezel = gegessen.nenner * teil;
    const teilAlle = butterbrezel / butter.zaehler;
    const alle = butter.nenner * teilAlle;
    const butterBruch = bruch(butter.zaehler, butter.nenner);
    const gegessenBruch = bruch(gegessen.zaehler, gegessen.nenner);
    return {
      text:
        `In der Zehnuhrpause liegen Brezel bereit. ${butterBruch} der Brezel sind mit Butter bestrichen, die restlichen nicht. ` +
        `Nur ${gegessenBruch} von den Butterbrezeln werden gegessen. Daher bleiben ${uebrig} Butterbrezel übrig.\n\n` +
        `Wie viele Brezel lagen insgesamt zu Beginn der Pause bereit?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: alle,
          einheit: "Brezel",
          rechnung: `${uebrig} / (1 - ${gegessen.zaehler}/${gegessen.nenner}) / (${butter.zaehler}/${butter.nenner})`,
        },
      ],
      loesungsweg: [
        `${gegessenBruch} der Butterbrezel werden gegessen, also bleiben ${bruch(restZaehler, gegessen.nenner)} der Butterbrezel übrig. Das sind ${uebrig} Stück.`,
        `${bruch(1, gegessen.nenner)} der Butterbrezel sind ${uebrig} : ${restZaehler} = ${teil} Stück. Alle Butterbrezel: ${gegessen.nenner} · ${teil} = ${butterbrezel}`,
        `Die ${butterbrezel} Butterbrezel sind ${butterBruch} aller Brezel. ${bruch(1, butter.nenner)} aller Brezel sind ${butterbrezel} : ${butter.zaehler} = ${teilAlle} Stück.`,
        `Alle Brezel: ${butter.nenner} · ${teilAlle} = ${alle}`,
      ],
    };
  },
});

type Paket = { a: number; b: number; volumen: number };

/**
 * Noahs Pakete: A kürzer als B, aber B höchstens doppelt so lang, Volumen in ganzen dm³,
 * C in ganzen cm und höchstens halb so lang wie A, damit das Paket flach bleibt wie im Bild.
 * Die Grundfläche ist wie im Original ein Vielfaches von 100 cm², damit die Division
 * im Kopf geht.
 */
const NOAHS_PAKETE: Paket[] = (() => {
  const liste: Paket[] = [];
  for (let a = 10; a <= 30; a++) {
    for (let b = a + 5; b <= Math.min(50, 2 * a); b++) {
      for (let volumen = 2; volumen <= 12; volumen++) {
        const c = (volumen * 1000) / (a * b);
        // Bei 1'000 cm² Grundfläche wäre C einfach die Zahl der dm³.
        if (a * b === 1000 || (a * b) % 100 !== 0) continue;
        if (Number.isInteger(c) && c >= 3 && c <= 12 && 2 * c <= a) liste.push({ a, b, volumen });
      }
    }
  }
  return liste;
})();

/** Aufgabe 7: Paket mit Schnur (Bild nur mit A, B, C), Schnurlänge und Höhe aus dem Volumen. */
const aufgabe7 = vorlage({
  original: "m-2022-07",
  mitBild: true,
  werte: { a: 15, b: 25, c: 6, schnur: 160, noah: { a: 20, b: 30, volumen: 3 } },
  ziehe: (z) =>
    z.suche(() => {
      const noah = z.aus(NOAHS_PAKETE);
      const a = z.ganz(10, 25);
      const b = a + z.ganz(5, 20);
      const c = z.ganz(4, 12);
      // Proportionen wie im Bild: B höchstens doppelt so lang wie A, C höchstens halb so lang.
      if (b > 2 * a || 2 * c > a) return null;
      const umPaket = 2 * b + 2 * c + (2 * a + 2 * c);
      // Die Schnur ist auf 10 cm gerundet, für die Masche bleibt ein plausibler Rest.
      const schnur = Math.ceil((umPaket + z.ganz(35, 70)) / 10) * 10;
      const masche = schnur - umPaket;
      if (masche < 35 || masche > 75) return null;
      // Zwei verschiedene Pakete.
      if (noah.a === a || noah.b === b) return null;
      return { a, b, c, schnur, noah };
    }),
  baue: ({ a, b, c, schnur, noah }) => {
    const rundeB = 2 * b + 2 * c;
    const rundeA = 2 * a + 2 * c;
    const umPaket = rundeB + rundeA;
    const masche = schnur - umPaket;
    const kubik = noah.volumen * 1000;
    const grund = noah.a * noah.b;
    const hoehe = kubik / grund;
    return {
      text: `Maxim und Noah bringen zu einer Geburtstagsparty je ein Paket vorbei, das wie in der Skizze mit einer Schnur gebunden ist.`,
      items: [
        {
          id: "a",
          frage: `Bei Maxims Paket ist A = ${a} cm, B = ${b} cm und C = ${c} cm. Das Paket wurde mit einer ${schnur} cm langen Schnur gebunden. Wie viele Zentimeter der Schnur blieben für die Masche übrig?`,
          format: "zahl",
          loesung: masche,
          einheit: "cm",
          rechnung: `${schnur} - (2 * ${b} + 2 * ${c}) - (2 * ${a} + 2 * ${c})`,
        },
        {
          id: "b",
          frage: `Bei Noahs Paket ist A = ${noah.a} cm und B = ${noah.b} cm und das Paket hat ein Volumen von ${noah.volumen} dm³. Wie lang ist C?`,
          format: "groesse",
          loesung: { wert: hoehe, einheit: "cm" },
          rechnung: `${noah.volumen} * 1000 / (${noah.a} * ${noah.b})`,
        },
      ],
      loesungsweg: [
        `a) Die Schnur läuft zweimal rund um das Paket. Die eine Runde führt zweimal über B und zweimal über C: 2 · ${b} cm + 2 · ${c} cm = ${rundeB} cm`,
        `a) Die andere Runde führt zweimal über A und zweimal über C: 2 · ${a} cm + 2 · ${c} cm = ${rundeA} cm`,
        `a) Um das Paket liegen ${rundeB} cm + ${rundeA} cm = ${umPaket} cm Schnur.`,
        `a) Für die Masche bleiben ${schnur} cm − ${umPaket} cm = ${masche} cm.`,
        `b) Rechne das Volumen in cm³ um: ${noah.volumen} dm³ = ${tausender(kubik)} cm³`,
        `b) Grundfläche: ${noah.a} cm · ${noah.b} cm = ${tausender(grund)} cm²`,
        `b) Volumen geteilt durch Grundfläche: C = ${tausender(kubik)} cm³ : ${tausender(grund)} cm² = ${hoehe} cm`,
      ],
    };
  },
});

/** Wie voll die Wanne ist: Zähler ab 2, wie im Original kein Stammbruch. */
const FUELLSTAND = echteBrueche(8, ({ zaehler, nenner }) => zaehler >= 2 && nenner !== 7);

/** Aufgabe 8: Badewanne mit offenem Abfluss, Zufluss pro Minute aus dem Rest bestimmen. */
const aufgabe8 = vorlage({
  original: "m-2022-08",
  werte: { wanne: 150, minuten: 20, voll: { zaehler: 2, nenner: 3 }, spaeter: 2 },
  ziehe: (z) =>
    z.suche(() => {
      const wanne = z.ganz(120, 240, 10);
      const voll = z.aus(FUELLSTAND);
      const minuten = z.aus([10, 12, 15, 16, 18, 20, 24, 25, 30]);
      const spaeter = z.ganz(2, 5);
      const drin = (wanne * voll.zaehler) / voll.nenner;
      if (!istGanz(drin)) return null;
      const proMinute = (wanne - drin) / spaeter;
      if (!istGanz(proMinute) || proMinute < 12 || proMinute > 25) return null;
      // Ohne Leck wäre die Wanne längst voll, sonst gäbe es nichts zu wundern.
      const eingelaufen = minuten * proMinute;
      if (eingelaufen < 2 * wanne || eingelaufen > 4 * wanne) return null;
      return { wanne, minuten, voll, spaeter };
    }),
  baue: ({ wanne, minuten, voll, spaeter }) => {
    const anteil = bruch(voll.zaehler, voll.nenner);
    const drin = (wanne * voll.zaehler) / voll.nenner;
    const fehlt = wanne - drin;
    const proMinute = fehlt / spaeter;
    const eingelaufen = minuten * proMinute;
    const abgeflossen = eingelaufen - drin;
    return {
      text:
        `An einem kalten Wintertag lässt Frau Donatsch von ihrer Tochter Flurina ein warmes Bad einlaufen. ` +
        `Sie wundert sich, dass die ${wanne} l-Wanne nach ${minuten} Minuten erst zu ${anteil} gefüllt ist. ` +
        `Da bemerkt sie, dass der Abfluss nicht richtig verschlossen ist. ` +
        `Das holt Frau Donatsch nun schnell nach und ${zahlwort(spaeter)} Minuten später kann sie ihr Vollbad geniessen.\n\n` +
        `Wie viele Liter Wasser sind in den ersten ${minuten} Minuten unnötigerweise abgeflossen?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: abgeflossen,
          einheit: "l",
          rechnung: `(${wanne} - ${wanne} * ${voll.zaehler}/${voll.nenner}) / ${spaeter} * ${minuten} - ${wanne} * ${voll.zaehler}/${voll.nenner}`,
        },
      ],
      loesungsweg: [
        `Nach ${minuten} Minuten ist die Wanne zu ${anteil} gefüllt: ${anteil} von ${wanne} l sind ${drin} l. Es fehlen noch ${fehlt} l.`,
        `Mit verschlossenem Abfluss laufen die fehlenden ${fehlt} l in ${spaeter} Minuten ein. Aus dem Hahn fliessen also ${fehlt} l : ${spaeter} = ${proMinute} l pro Minute.`,
        `In den ersten ${minuten} Minuten sind ${minuten} · ${proMinute} l = ${eingelaufen} l eingelaufen.`,
        `In der Wanne sind aber nur ${drin} l. Abgeflossen sind ${eingelaufen} l − ${drin} l = ${abgeflossen} l.`,
      ],
    };
  },
});

/**
 * Vorlagen zu den Mathematikaufgaben der Prüfung 2022.
 *
 * Einzelstücke:
 * - m-2022-05 (Technorama): Der Lösungsweg rechnet mit drei Stammbrüchen einer Stunde
 *   («ein Zwanzigstel», «ein Fünftel», 6 km : 4). Dass alle drei Dauern in 60 aufgehen,
 *   die Strecken glatt bleiben und Darias Tempo ganzzahlig und für ein Kind glaubhaft ist,
 *   erfüllen neben dem Original nur etwa drei Zahlenkombinationen.
 * - m-2022-06 (Zahlenstrahl): Das Bild enthält die Zahlen 5.9 und 6 und die Lage von A und B.
 */
export const VORLAGEN_2022: Vorlage[] = [aufgabe1, aufgabe2, aufgabe4, aufgabe7, aufgabe8];
