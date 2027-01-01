import { bruch, gemischt, ggT, glatt, istGanz, kuerze, tausender, zahlwort } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";

const gross = (wort: string) => wort.charAt(0).toUpperCase() + wort.slice(1);

type Gemischt = { ganze: number; zaehler: number; nenner: number };

/** Nenner, mit denen Kilogramm in ganze Gramm aufgehen. */
const NENNER_KG = [8, 20, 25, 40, 50];

const inGramm = (zahl: Gemischt) => zahl.ganze * 1000 + (zahl.zaehler * 1000) / zahl.nenner;
const alsText = (zahl: Gemischt) => gemischt(zahl.ganze, zahl.zaehler, zahl.nenner);
const alsRechnung = (zahl: Gemischt) => `(${zahl.ganze} + ${zahl.zaehler}/${zahl.nenner})`;

/** Aufgabe 1: gemischte Zahlen in kg, Ergebnis in kg und g. */
const aufgabe1 = vorlage({
  original: "m-2011-01",
  werte: {
    erste: { ganze: 6, zaehler: 5, nenner: 8 },
    mal: 24,
    gramm: 18.5,
    zweite: { ganze: 12, zaehler: 33, nenner: 40 },
    durch: 75,
  },
  ziehe: (z) =>
    z.suche(() => {
      const gemischteZahl = (min: number, max: number): Gemischt => {
        const nenner = z.aus(NENNER_KG);
        const zaehler = z.suche(() => {
          const wert = z.ganz(1, nenner - 1);
          return ggT(wert, nenner) === 1 ? wert : null;
        });
        return { ganze: z.ganz(min, max), zaehler, nenner };
      };
      const erste = gemischteZahl(2, 9);
      const zweite = gemischteZahl(5, 19);
      const mal = z.ganz(12, 36, 2);
      const gramm = z.ganz(11, 49) + 0.5;
      const durch = z.aus([15, 25, 35, 45, 75, 125]);
      const teil = inGramm(zweite) / durch;
      if (!istGanz(teil) || teil < 50) return null;
      const summe = inGramm(erste) + mal * gramm - teil;
      // Beide Einheiten sollen im Ergebnis vorkommen.
      if (summe % 1000 === 0) return null;
      return { erste, mal, gramm, zweite, durch };
    }),
  baue: ({ erste, mal, gramm, zweite, durch }) => {
    const ersteG = inGramm(erste);
    const zweiteG = inGramm(zweite);
    const produkt = glatt(mal * gramm);
    const teil = zweiteG / durch;
    const summe = ersteG + produkt - teil;
    const kg = Math.floor(summe / 1000);
    const g = summe % 1000;
    return {
      text: `Gib das Ergebnis in Kilogramm und Gramm an:\n\n${alsText(erste)} kg + (${mal} · ${gramm} g) − (${alsText(zweite)} kg : ${durch})`,
      items: [
        {
          id: "a",
          format: "zwei_einheiten",
          loesung: { gross: { wert: kg, einheit: "kg" }, klein: { wert: g, einheit: "g" } },
          rechnung: `${alsRechnung(erste)} * 1000 + (${mal} * ${gramm}) - (${alsRechnung(zweite)} * 1000 / ${durch})`,
        },
      ],
      loesungsweg: [
        `Rechne die Kilogramm in Gramm um: ${alsText(erste)} kg = ${tausender(ersteG)} g und ${alsText(zweite)} kg = ${tausender(zweiteG)} g.`,
        `Erste Klammer: ${mal} · ${gramm} g = ${tausender(produkt)} g`,
        `Zweite Klammer: ${tausender(zweiteG)} g : ${durch} = ${tausender(teil)} g`,
        `${tausender(ersteG)} g + ${tausender(produkt)} g − ${tausender(teil)} g = ${tausender(summe)} g`,
        `${tausender(summe)} g = ${kg} kg ${g} g`,
      ],
    };
  },
});

/** Aufgabe 2: Gleichung mit Platzhalter, gemischte Zahlen und Dezimalzahlen. */
const aufgabe2 = vorlage({
  original: "m-2011-02",
  werte: {
    links: { ganze: 27, zaehler: 37, nenner: 50 },
    dezimal: 3.26,
    rechts: { ganze: 447, zaehler: 3, nenner: 4 },
    dividend: 117,
    divisor: 4,
  },
  ziehe: (z) =>
    z.suche(() => {
      // Die linke Klammer ergibt eine ganze Zahl, die Lösung hat eine Nachkommastelle.
      const summe = z.ganz(12, 48);
      const zehntel = z.ganz(25, 195);
      if (summe % 10 === 0 || zehntel % 10 === 0) return null;
      const produkt = (summe * zehntel) / 10;
      if (produkt < 150 || produkt > 900) return null;

      const nenner = z.aus([20, 25, 50]);
      const zaehler = z.ganz(1, nenner - 1);
      if (ggT(zaehler, nenner) !== 1) return null;
      const ganzeDezimal = z.ganz(1, 9);
      const links = { ganze: summe - ganzeDezimal - 1, zaehler, nenner };
      if (links.ganze < 2) return null;
      const dezimal = glatt(ganzeDezimal + 1 - zaehler / nenner);

      // Der Quotient hat wie im Original zwei Nachkommastellen (Viertel).
      const divisor = z.aus([4, 8]);
      const dividend = z.ganz(15 * divisor, 60 * divisor);
      if ((dividend * 4) % divisor !== 0 || (dividend * 2) % divisor === 0) return null;
      // In Hundertsteln gerechnet, damit nichts gerundet wird.
      const hundertstel = summe * zehntel * 10 + (dividend * 100) / divisor;
      const rest = kuerze(hundertstel % 100, 100);
      if (![4, 20].includes(rest.nenner)) return null;
      const rechts = { ganze: Math.floor(hundertstel / 100), ...rest };
      return { links, dezimal, rechts, dividend, divisor };
    }),
  baue: ({ links, dezimal, rechts, dividend, divisor }) => {
    const linksWert = glatt(links.ganze + links.zaehler / links.nenner);
    const summe = glatt(linksWert + dezimal);
    const rechtsWert = glatt(rechts.ganze + rechts.zaehler / rechts.nenner);
    const quotient = glatt(dividend / divisor);
    const differenz = glatt(rechtsWert - quotient);
    const loesung = glatt(differenz / summe);
    return {
      text: `Gib die Lösung als Dezimalzahl an:\n\n(${alsText(links)} + ${dezimal}) · □ = ${alsText(rechts)} − (${dividend} : ${divisor})`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung,
          rechnung: `(${alsRechnung(rechts)} - (${dividend} / ${divisor})) / (${alsRechnung(links)} + ${dezimal})`,
        },
      ],
      loesungsweg: [
        `Linke Klammer: ${alsText(links)} = ${linksWert}, also ${linksWert} + ${dezimal} = ${summe}`,
        `Rechte Seite: ${alsText(rechts)} = ${rechtsWert} und ${dividend} : ${divisor} = ${quotient}`,
        `${rechtsWert} − ${quotient} = ${differenz}`,
        `Jetzt steht da: ${summe} · □ = ${differenz}. Rechne rückwärts: □ = ${differenz} : ${summe} = ${loesung}`,
      ],
    };
  },
});

/** So viele Reihen zeigt die Zeichnung zu Aufgabe 3. */
const REIHEN = 7;

/** Aufgabe 3: Orangenstapel. Die Zeichnung gibt nur die Zahl der Reihen vor. */
const aufgabe3 = vorlage({
  original: "m-2011-03",
  mitBild: true,
  werte: { gesamt: 224, unten: 63 },
  ziehe: (z) => {
    // Mindestens 8 Orangen pro Reihe, damit zuoberst eine Reihe mit mehreren Orangen liegt.
    const laenge = z.ganz(8, 13);
    let stapel = 0;
    for (let i = 0; i < REIHEN; i++) stapel += (REIHEN - i) * (laenge - i);
    return { gesamt: stapel + z.ganz(12, 45), unten: REIHEN * laenge };
  },
  baue: ({ gesamt, unten }) => {
    const laenge = unten / REIHEN;
    const stufen = Array.from({ length: REIHEN - 1 }, (_, i) => i + 1);
    const schichten = stufen.map((i) => (REIHEN - i) * (laenge - i));
    const stapel = unten + schichten.reduce((summe, schicht) => summe + schicht, 0);
    const oberste = laenge - (REIHEN - 1);
    return {
      text:
        `Ein Händler bietet auf dem Markt ${gesamt} Orangen an, die alle kugelförmig und gleich gross sind. Seine Orangen schichtet er nach einem bestimmten System auf:\n\n` +
        `• In der untersten Schicht sind ${unten} Orangen genauso angeordnet, wie in der Zeichnung angedeutet ist (rechts musst du dir weitere Orangen vorstellen).\n` +
        `• In der zweituntersten Schicht sind die Orangen so angeordnet, dass jede Orange in einem Zwischenraum liegt, der von vier benachbarten Orangen der untersten Schicht gebildet wird.\n\n` +
        `So fährt der Händler fort, Schicht um Schicht, bis zuoberst kein Zwischenraum mehr vorhanden ist. Wie viele Orangen kann der Händler mit diesem Vorgehen nicht auf dem Stapel platzieren?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: gesamt - stapel,
          einheit: "Orangen",
          rechnung: `${gesamt} - (${unten} + ${stufen.map((i) => `(${REIHEN}-${i})*(${unten}/${REIHEN}-${i})`).join(" + ")})`,
        },
      ],
      loesungsweg: [
        `Die Zeichnung zeigt ${REIHEN} Reihen. ${unten} : ${REIHEN} = ${laenge}, in der untersten Schicht liegen also ${REIHEN} Reihen mit je ${laenge} Orangen.`,
        `Die Zwischenräume bilden ${REIHEN - 1} Reihen mit je ${laenge - 1} Plätzen. Jede Schicht hat also eine Reihe weniger als die Schicht darunter, und jede Reihe ist um eine Orange kürzer.`,
        `Die Schichten über der untersten: ${stufen.map((i, n) => `${REIHEN - i} · ${laenge - i} = ${schichten[n]}`).join(", ")}. ` +
          `Auf der einen Reihe mit ${oberste} Orangen gibt es keinen Zwischenraum mehr.`,
        `Im Stapel liegen ${[unten, ...schichten].join(" + ")} = ${stapel} Orangen.`,
        `${gesamt} − ${stapel} = ${gesamt - stapel} Orangen haben keinen Platz auf dem Stapel.`,
      ],
    };
  },
});

/** Aufgabe 4: Futtervorrat für Meerschweinchen, umgekehrte Proportionalität. */
const aufgabe4 = vorlage({
  original: "m-2011-04",
  werte: { eigene: 4, wochen: 3, gaesteGross: 2, gaesteJung: 2 },
  ziehe: (z) =>
    z.suche(() => {
      const eigene = z.ganz(2, 6);
      const wochen = z.ganz(2, 4);
      const gaesteGross = z.ganz(2, 4);
      const gaesteJung = z.aus([2, 4]);
      const portionen = eigene * wochen * 7 * 1.5;
      const proTag = eigene + gaesteGross + gaesteJung / 2;
      const tage = portionen / proTag;
      if (!istGanz(portionen) || !istGanz(tage) || tage < 6) return null;
      return { eigene, wochen, gaesteGross, gaesteJung };
    }),
  baue: ({ eigene, wochen, gaesteGross, gaesteJung }) => {
    const tageNormal = wochen * 7;
    const normal = eigene * tageNormal;
    const grosserSack = normal * 1.5;
    const ausgewachsene = eigene + gaesteGross;
    const wieGrosse = gaesteJung / 2;
    const proTag = ausgewachsene + wieGrosse;
    const tage = grosserSack / proTag;
    const gaeste = gaesteGross + gaesteJung;
    return {
      text:
        `Philipp hat ${zahlwort(eigene)} ausgewachsene Meerschweinchen. Für sie reicht ein normaler Sack Futter ${zahlwort(wochen)} Wochen. ` +
        `Neuerdings gibt es aber auch grosse Säcke, welche die Hälfte mehr enthalten. ` +
        `Zudem hat Philipp ${zahlwort(gaeste)} weitere Meerschweinchen als Feriengäste, ${zahlwort(gaesteGross)} ausgewachsene und ${zahlwort(gaesteJung)} junge. ` +
        `Die jungen fressen halb so viel wie die ausgewachsenen Meerschweinchen. ` +
        `Wie viele Tage reicht ein grosser Sack Futter für alle ${zahlwort(eigene + gaeste)} Meerschweinchen?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: tage,
          einheit: "Tage",
          rechnung: `(${eigene} * ${wochen} * 7) * (1 + 1/2) / (${eigene} + ${gaesteGross} + ${gaesteJung} * 1/2)`,
        },
      ],
      loesungsweg: [
        `${gross(zahlwort(wochen))} Wochen sind ${tageNormal} Tage. Ein normaler Sack enthält also ${eigene} · ${tageNormal} = ${normal} Tagesportionen für ein ausgewachsenes Meerschweinchen.`,
        `Ein grosser Sack enthält die Hälfte mehr: ${normal} + ${normal / 2} = ${grosserSack} Tagesportionen.`,
        `Jetzt fressen ${eigene} + ${gaesteGross} = ${ausgewachsene} ausgewachsene und ${gaesteJung} junge Meerschweinchen. ` +
          `Die ${gaesteJung} jungen fressen zusammen so viel wie ${wieGrosse} ${wieGrosse === 1 ? "ausgewachsenes" : "ausgewachsene"}. ` +
          `Pro Tag braucht es ${ausgewachsene} + ${wieGrosse} = ${proTag} Portionen.`,
        `${grosserSack} : ${proTag} = ${tage}. Der grosse Sack reicht ${tage} Tage.`,
      ],
    };
  },
});

const STELLENNAMEN = ["Einer", "Zehner", "Hunderter", "Tausender"];

/** Jede Ziffer ist kleiner als die vorangehende. */
const istWasserfallzahl = (zahl: number) => {
  const ziffern = [...String(zahl)].map(Number);
  return ziffern.every((ziffer, i) => i === 0 || ziffer < (ziffern[i - 1] ?? 0));
};

/**
 * Bereiche mit 4 bis 15 Wasserfallzahlen. Zwischen 700 und 800 läge das Beispiel 721
 * aus dem Aufgabentext, zwischen 6000 und 7000 wären es schon 20 Zahlen.
 */
const WASSERFALL_BEREICHE = [
  { stellen: 3, ziffer: 4 },
  { stellen: 3, ziffer: 5 },
  { stellen: 3, ziffer: 6 },
  { stellen: 4, ziffer: 4 },
  { stellen: 4, ziffer: 5 },
  { stellen: 5, ziffer: 5 },
  { stellen: 5, ziffer: 6 },
];

/** Aufgabe 5: alle Wasserfallzahlen mit gegebener Stellenzahl und erster Ziffer. */
const aufgabe5 = vorlage({
  original: "m-2011-05",
  werte: { stellen: 4, ziffer: 5 },
  ziehe: (z) => z.aus(WASSERFALL_BEREICHE),
  baue: ({ stellen, ziffer }) => {
    const stufe = 10 ** (stellen - 1);
    const unten = ziffer * stufe;
    const oben = (ziffer + 1) * stufe;
    const alle: number[] = [];
    for (let zahl = unten + 1; zahl < oben; zahl++) {
      if (istWasserfallzahl(zahl)) alle.push(zahl);
    }
    // Die Stellen nach der ersten Ziffer, von links nach rechts.
    const namen = STELLENNAMEN.slice(0, stellen - 1).reverse();
    const zweite = `${namen[0]}ziffer`;
    const aufzaehlung = `${namen.slice(0, -1).map((name) => `${name}-`).join(", ")} und ${namen.at(-1)}ziffer`;
    const danach = stellen - 2;
    const gruppen: string[] = [];
    for (let wert = danach; wert < ziffer; wert++) {
      const gruppe = alle.filter((zahl) => Math.floor(zahl / (stufe / 10)) % 10 === wert);
      gruppen.push(`${zweite} ${wert}: ${gruppe.join(", ")}`);
    }
    return {
      text:
        `Wir nennen eine Zahl «Wasserfallzahl», wenn von links nach rechts betrachtet die nachfolgende Ziffer stets kleiner ist als die vorangehende. ` +
        `Beispielsweise sind 96543, 8630 und 721 Wasserfallzahlen. ` +
        `Finde alle Wasserfallzahlen, die grösser als ${unten} und kleiner als ${oben} sind.`,
      items: [{ id: "a", format: "zahlenliste", loesung: alle }],
      loesungsweg: [
        `Die Zahlen sind ${zahlwort(stellen)}stellig und beginnen mit ${ziffer}. Die ${aufzaehlung} müssen kleiner als ${ziffer} sein und immer kleiner werden.`,
        `Nach der ${zweite} braucht es noch ${danach === 1 ? "eine kleinere Ziffer" : `${zahlwort(danach)} kleinere Ziffern`}. Sie ist darum mindestens ${danach}.`,
        ...gruppen,
        `Das sind zusammen ${alle.length} Wasserfallzahlen: ${alle.join(", ")}.`,
      ],
    };
  },
});

type Uhrzeit = { h: number; min: number };

const inMinuten = (zeit: Uhrzeit) => zeit.h * 60 + zeit.min;
const alsUhrzeit = (minuten: number): Uhrzeit => ({ h: Math.floor(minuten / 60), min: minuten % 60 });
/** «8.45», «11.05». */
const uhr = (zeit: Uhrzeit) => `${zeit.h}.${String(zeit.min).padStart(2, "0")}`;

/** Aufgabe 6: Velorennen, Peter startet später und überholt Maya. */
const aufgabe6 = vorlage({
  original: "m-2011-06",
  werte: { start: { h: 8, min: 45 }, distanz: 49, spaeter: 5, tempo: 24, treffen: { h: 9, min: 25 } },
  ziehe: (z) =>
    z.suche(() => {
      const start = { h: z.ganz(8, 10), min: z.ganz(0, 55, 5) };
      const spaeter = z.aus([5, 10]);
      const peterZeit = z.ganz(20, 75, 5);
      const tempo = z.ganz(18, 32);
      // Peters Weg lässt sich in ganzen Kilometern pro Zeitschritt rechnen.
      const schritt = ggT(60, peterZeit);
      const kmProSchritt = (tempo * schritt) / 60;
      if (peterZeit / schritt < 2 || !istGanz(kmProSchritt) || kmProSchritt < 2) return null;
      const weg = (tempo * peterZeit) / 60;

      const mayaZeit = peterZeit + spaeter;
      const mayaTempo = (weg * 60) / mayaZeit;
      if (mayaTempo < 12 || mayaTempo > 27) return null;

      // Mayas Weg bis zum Überholen und die ganze Strecke haben einen gemeinsamen Teil.
      const distanz = z.ganz(20, 60);
      const teil = ggT(weg, distanz);
      const kuerzung = weg / teil;
      if (distanz <= weg || teil < 2 || kuerzung < 2 || mayaZeit % kuerzung !== 0) return null;
      const dauer = (distanz / teil) * (mayaZeit / kuerzung);
      // Ankunft wie im Original auf fünf Minuten genau, aber nicht nach vollen Stunden.
      if (dauer <= 60 || dauer > 240 || dauer % 5 !== 0 || dauer % 60 === 0) return null;
      // Nicht das Original mit bloss verschobener Startzeit.
      if (distanz === 49 && tempo === 24 && spaeter === 5 && peterZeit === 35) return null;
      return { start, distanz, spaeter, tempo, treffen: alsUhrzeit(inMinuten(start) + mayaZeit) };
    }),
  baue: ({ start, distanz, spaeter, tempo, treffen }) => {
    const peterStart = alsUhrzeit(inMinuten(start) + spaeter);
    const peterZeit = inMinuten(treffen) - inMinuten(peterStart);
    const schritt = ggT(60, peterZeit);
    const kmProSchritt = (tempo * schritt) / 60;
    const schritte = peterZeit / schritt;
    const weg = kmProSchritt * schritte;
    const mayaZeit = inMinuten(treffen) - inMinuten(start);
    const teil = ggT(weg, distanz);
    const teilZeit = mayaZeit / (weg / teil);
    const teile = distanz / teil;
    const dauer = teile * teilZeit;
    const dauerText = `${Math.floor(dauer / 60)} h ${dauer % 60} min`;
    const ziel = alsUhrzeit(inMinuten(start) + dauer);
    const startRechnung = `${start.h}*60+${start.min}`;
    const treffenRechnung = `${treffen.h}*60+${treffen.min}`;
    return {
      text:
        `Maya und Peter nehmen an einem Junioren-Velorennen teil. ` +
        `Maya startet um ${uhr(start)} Uhr und fährt mit gleichbleibender Geschwindigkeit zum ${distanz} km entfernten Ziel. ` +
        `${gross(zahlwort(spaeter))} Minuten später startet Peter. ` +
        `Er fährt mit einer Geschwindigkeit von ${tempo} km/h und überholt Maya um ${uhr(treffen)} Uhr. Wann erreicht Maya das Ziel?`,
      items: [
        {
          id: "a",
          format: "uhrzeit",
          loesung: ziel,
          rechnung: `(${startRechnung}) + ${distanz} / (${tempo} * ((${treffenRechnung}) - (${startRechnung}+${spaeter})) / 60 / ((${treffenRechnung}) - (${startRechnung})))`,
        },
      ],
      loesungsweg: [
        `Peter startet um ${uhr(peterStart)} Uhr und überholt Maya um ${uhr(treffen)} Uhr. Bis dahin fährt er ${peterZeit} min.`,
        `Peter fährt in 60 min ${tempo} km, also in ${schritt} min ${kmProSchritt} km und in ${peterZeit} min ${schritte} · ${kmProSchritt} km = ${weg} km.`,
        `Maya ist beim Überholen gleich weit: Sie braucht für ${weg} km von ${uhr(start)} Uhr bis ${uhr(treffen)} Uhr, also ${mayaZeit} min. In ${teilZeit} min fährt sie ${teil} km.`,
        `Das Ziel ist ${distanz} km entfernt, das sind ${teile} · ${teil} km. Maya braucht ${teile} · ${teilZeit} min = ${dauer} min = ${dauerText}.`,
        `${uhr(start)} Uhr + ${dauerText} = ${uhr(ziel)} Uhr`,
      ],
    };
  },
});

/** «doppelt», «dreimal», «viermal». */
const vielfach = (faktor: number) => (faktor === 2 ? "doppelt" : `${zahlwort(faktor)}mal`);

/** Aufgabe 7: Tiere auf dem Bauernhof, Verhältnisse über die Zahl der Beine. */
const aufgabe7 = vorlage({
  original: "m-2011-07",
  werte: { tiere: 441, zaehler: 2, nenner: 7, mal: 4 },
  ziehe: (z) =>
    z.suche(() => {
      const nenner = z.ganz(5, 11);
      const zaehler = z.ganz(2, 5);
      if (ggT(zaehler, nenner) !== 1 || zaehler * 2 > nenner) return null;
      const tiere = nenner * z.ganz(20, 110);
      if (tiere < 200 || tiere > 600 || tiere % 10 === 0) return null;
      const mal = z.aus([4, 6, 8]);
      const rinder = (tiere / nenner) * zaehler;
      if (rinder % 2 !== 0) return null;
      const pferde = rinder / 2;
      const rest = tiere - rinder - pferde;
      const teile = mal / 2 + 1;
      if (rest % teile !== 0) return null;
      const huehner = rest / teile;
      const schweine = rest - huehner;
      if (huehner < 20 || new Set([rinder, pferde, schweine, huehner]).size < 4) return null;
      return { tiere, zaehler, nenner, mal };
    }),
  baue: ({ tiere, zaehler, nenner, mal }) => {
    const anteil = bruch(zaehler, nenner);
    const rinder = (tiere / nenner) * zaehler;
    const pferde = rinder / 2;
    const rest = tiere - rinder - pferde;
    // Ein Schwein hat doppelt so viele Beine wie ein Huhn.
    const faktor = mal / 2;
    const teile = faktor + 1;
    const huehner = rest / teile;
    const schweine = faktor * huehner;
    const restRechnung = `(${tiere} - ${tiere} * ${zaehler}/${nenner} - ${tiere} * ${zaehler}/${nenner} / 2)`;
    return {
      text:
        `Von den ${tiere} Tieren auf dem Bauernhof der Familie Bietenholz sind ${anteil} Rinder. ` +
        `Es sind ${zahlwort(mal)}mal so viele Schweinebeine wie Hühnerbeine auf dem Hof und halb so viele Pferdebeine wie Rinderbeine. ` +
        `Wie viele Schweine und wie viele Hühner sind auf dem Bauernhof zuhause?`,
      items: [
        {
          id: "a",
          format: "mehrere_zahlen",
          felder: ["Schweine", "Hühner"],
          loesung: [schweine, huehner],
          rechnung: [`${restRechnung} / ${teile} * ${faktor}`, `${restRechnung} / ${teile}`],
        },
      ],
      loesungsweg: [
        `Rinder: ${anteil} von ${tiere} sind ${tiere} : ${nenner} · ${zaehler} = ${rinder} Rinder.`,
        `Pferde und Rinder haben je 4 Beine. Halb so viele Pferdebeine bedeutet darum halb so viele Pferde: ${rinder} : 2 = ${pferde} Pferde.`,
        `Für Schweine und Hühner bleiben ${tiere} − ${rinder} − ${pferde} = ${rest} Tiere.`,
        `Ein Schwein hat 4 Beine, ein Huhn 2. Gleich viele Schweine wie Hühner hätten erst doppelt so viele Beine. ` +
          `Für ${zahlwort(mal)}mal so viele Beine braucht es ${vielfach(faktor)} so viele Schweine wie Hühner.`,
        `Teile die ${rest} Tiere in ${teile} gleiche Teile: ${rest} : ${teile} = ${huehner}. Ein Teil sind Hühner, ${zahlwort(faktor)} Teile sind Schweine.`,
        `Es sind ${faktor} · ${huehner} = ${schweine} Schweine und ${huehner} Hühner.`,
      ],
    };
  },
});

/**
 * Füllzeiten in Stunden und Minuten bis zum Abstellen, mit denen der Lösungsweg von
 * Aufgabe 8 aufgeht: Die Warmwasserröhre füllt in dieser Zeit einen Stammbruch des Beckens,
 * die Kaltwasserröhre einen gekürzten Bruch mit demselben Nenner. Die Summe und der Rest
 * bleiben im Lösungsweg ungekürzt, weil mit diesem Nenner weitergerechnet wird.
 */
const BECKEN: { kalt: number; warm: number; minuten: number }[] = [];
for (let kalt = 1; kalt <= 4; kalt++) {
  for (let warm = 2 * kalt; warm <= Math.min(4 * kalt, 9); warm += kalt) {
    for (let minuten = 12; minuten <= 96; minuten++) {
      const nenner = (warm * 60) / minuten;
      if (!istGanz(nenner) || nenner > 15) continue;
      const kaltTeil = kuerze(minuten, kalt * 60);
      // Nach dem Abstellen fehlen noch mindestens zwei Teile.
      if (kaltTeil.nenner === nenner && nenner - kaltTeil.zaehler - 1 >= 2) BECKEN.push({ kalt, warm, minuten });
    }
  }
}

/** Aufgabe 8: Schwimmbecken mit zwei Röhren, eine wird nach einiger Zeit abgestellt. */
const aufgabe8 = vorlage({
  original: "m-2011-08",
  werte: { kalt: 1, warm: 2, minuten: 24 },
  ziehe: (z) => z.aus(BECKEN),
  baue: ({ kalt, warm, minuten }) => {
    const kaltMin = kalt * 60;
    const warmMin = warm * 60;
    const kaltTeil = kuerze(minuten, kaltMin);
    const warmTeil = kuerze(minuten, warmMin);
    // Beide Brüche haben denselben Nenner, dafür sorgt die Auswahl der Zahlen.
    const nenner = warmTeil.nenner;
    const gefuellt = kaltTeil.zaehler + warmTeil.zaehler;
    const fehlt = nenner - gefuellt;
    const dauer = fehlt * minuten;
    return {
      text:
        `Ein Schwimmbecken hat für kaltes und warmes Wasser zwei verschiedene Zuleitungen. ` +
        `Mit der Kaltwasserröhre allein kann das Becken in ${kalt === 1 ? "einer Stunde" : `${zahlwort(kalt)} Stunden`} gefüllt werden. ` +
        `Mit der Warmwasserröhre allein dauert das Füllen des Beckens ${zahlwort(warm)} Stunden. ` +
        `Zu Beginn der Badesaison füllt der Bademeister das leere Becken. ` +
        `${minuten} Minuten nach dem Öffnen der beiden Röhren merkt er, dass das Wasser zu kalt ist und stellt die Kaltwasserröhre ab. ` +
        `Wie viele Minuten dauert es von diesem Zeitpunkt an, bis das Schwimmbecken gefüllt ist?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: dauer,
          einheit: "min",
          rechnung: `(1 - ${minuten} / (${kalt}*60) - ${minuten} / (${warm}*60)) * (${warm}*60)`,
        },
      ],
      loesungsweg: [
        `Die Kaltwasserröhre füllt das Becken in ${kaltMin} min. In ${minuten} min füllt sie ${bruch(minuten, kaltMin)} = ${bruch(kaltTeil.zaehler, nenner)} des Beckens.`,
        `Die Warmwasserröhre braucht ${warmMin} min. In ${minuten} min füllt sie ${bruch(minuten, warmMin)} = ${bruch(warmTeil.zaehler, nenner)} des Beckens.`,
        `Nach ${minuten} min sind ${bruch(kaltTeil.zaehler, nenner)} + ${bruch(warmTeil.zaehler, nenner)} = ${bruch(gefuellt, nenner)} des Beckens gefüllt. Es fehlen noch ${bruch(fehlt, nenner)}.`,
        `Die Warmwasserröhre füllt ${bruch(warmTeil.zaehler, nenner)} in ${minuten} min. Für ${bruch(fehlt, nenner)} braucht sie ${fehlt} · ${minuten} min = ${dauer} min.`,
      ],
    };
  },
});

/** Vorlagen zu den Mathematikaufgaben der Prüfung 2011. */
export const VORLAGEN_2011: Vorlage[] = [
  aufgabe1,
  aufgabe2,
  aufgabe3,
  aufgabe4,
  aufgabe5,
  aufgabe6,
  aufgabe7,
  aufgabe8,
];
