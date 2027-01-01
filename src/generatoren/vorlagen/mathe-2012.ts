import { bruch, gemischt, ggT, glatt, istGanz, zahlwort } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";

/** «7.23» oder «8» wie in den Aufgabentexten («um 7.23 Uhr», «um 8 Uhr»). */
const uhr = (h: number, min: number) => (min === 0 ? `${h}` : `${h}.${String(min).padStart(2, "0")}`);

/** «3504», «3612 und 3630», «3504, 3522 und 3540». */
const aufzaehlung = (zahlen: number[]) =>
  zahlen.length < 2 ? zahlen.join("") : `${zahlen.slice(0, -1).join(", ")} und ${zahlen[zahlen.length - 1]}`;

/** Aufgabe 1: Platzhalter in einer Gleichung mit Dezimalzahlen und einer gemischten Zahl. */
const aufgabe1 = vorlage({
  original: "m-2012-01",
  werte: { dividend: 978.5, divisor: 38, mal: 13, ganze: 17, zaehler: 3, nenner: 40 },
  ziehe: (z) =>
    z.suche(() => {
      // Nenner, die wie 40 auf drei Nachkommastellen führen. 40 kommt doppelt so oft vor.
      const nenner = z.aus([8, 40, 40, 125, 200, 250]);
      const zaehler = z.ganz(1, Math.min(nenner - 1, 49));
      if (ggT(zaehler, nenner) !== 1) return null;
      const ganze = z.ganz(11, 29);
      const mal = z.ganz(11, 19);
      const produktTausendstel = mal * (ganze * 1000 + (zaehler * 1000) / nenner);
      // Auch das Produkt behält drei Nachkommastellen.
      if (produktTausendstel % 10 === 0) return null;

      // Quotient mit zwei Nachkommastellen, Dividend mit einer (wie 978.5 : 38 = 25.75).
      const divisor = z.ganz(12, 48);
      const quotientHundertstel = z.ganz(1101, 4999);
      if (divisor % 10 === 0 || quotientHundertstel % 10 === 0) return null;
      const dividendHundertstel = divisor * quotientHundertstel;
      if (dividendHundertstel % 10 !== 0 || dividendHundertstel % 100 === 0) return null;
      const dividend = dividendHundertstel / 100;
      if (dividend < 200 || dividend >= 1000) return null;
      return { dividend, divisor, mal, ganze, zaehler, nenner };
    }),
  baue: ({ dividend, divisor, mal, ganze, zaehler, nenner }) => {
    const quotient = glatt(dividend / divisor);
    const dezimal = glatt(ganze + zaehler / nenner);
    const produkt = glatt(mal * dezimal);
    const loesung = glatt(produkt - quotient);
    const zahl = gemischt(ganze, zaehler, nenner);
    return {
      text: `Gib die Lösung als Dezimalzahl an:\n\n(${dividend} : ${divisor}) + □ = ${mal} · ${zahl}`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung,
          rechnung: `${mal} * (${ganze} + ${zaehler}/${nenner}) - ${dividend} / ${divisor}`,
        },
      ],
      loesungsweg: [
        `Rechne zuerst die Klammer aus: ${dividend} : ${divisor} = ${quotient}`,
        `Schreibe die gemischte Zahl als Dezimalzahl: ${zahl} = ${dezimal}`,
        `Rechne die rechte Seite aus: ${mal} · ${dezimal} = ${produkt}`,
        `Der Platzhalter ist der Unterschied: ${produkt} − ${quotient} = ${loesung}`,
      ],
    };
  },
});

/** Aufgabe 2: Minuten und Bruchteile von Stunden, Ergebnis in h und min. */
const aufgabe2 = vorlage({
  original: "m-2012-02",
  werte: { erste: 929, dividend: 2964, divisor: 19, mal: 35, zaehler: 5, nenner: 12 },
  ziehe: (z) =>
    z.suche(() => {
      const nenner = z.aus([6, 10, 12, 15, 20, 30]);
      const zaehler = z.ganz(2, nenner - 1);
      if (ggT(zaehler, nenner) !== 1) return null;
      const minuten = (zaehler * 60) / nenner;
      const mal = z.ganz(12, 48);
      const abzug = mal * minuten;
      if (mal % 10 === 0 || abzug < 300 || abzug > 1500) return null;

      const divisor = z.ganz(12, 29);
      const quotient = z.ganz(101, 299);
      if (divisor === 20 || quotient % 10 === 0) return null;

      // Im Ergebnis kommen beide Einheiten vor.
      const ergebnis = z.ganz(61, 599);
      if (ergebnis % 60 === 0) return null;
      const erste = ergebnis + abzug - quotient;
      if (erste < 300 || erste > 999 || erste % 10 === 0) return null;
      return { erste, dividend: divisor * quotient, divisor, mal, zaehler, nenner };
    }),
  baue: ({ erste, dividend, divisor, mal, zaehler, nenner }) => {
    const quotient = dividend / divisor;
    const zwischensumme = erste + quotient;
    const minuten = (zaehler * 60) / nenner;
    const abzug = mal * minuten;
    const ergebnis = zwischensumme - abzug;
    const h = Math.floor(ergebnis / 60);
    const min = ergebnis % 60;
    const teil = bruch(zaehler, nenner);
    return {
      text: `Gib das Ergebnis in h und min an:\n\n${erste} min + (${dividend} min : ${divisor}) − (${mal} · ${teil} h)`,
      items: [
        {
          id: "a",
          format: "zwei_einheiten",
          loesung: { gross: { wert: h, einheit: "h" }, klein: { wert: min, einheit: "min" } },
          rechnung: `${erste} + ${dividend} / ${divisor} - ${mal} * ${zaehler} / ${nenner} * 60`,
        },
      ],
      loesungsweg: [
        `Rechne möglichst alles in Minuten. Erste Klammer: ${dividend} min : ${divisor} = ${quotient} min`,
        `${erste} min + ${quotient} min = ${zwischensumme} min`,
        `Zweite Klammer: ${teil} h sind ${minuten} min, also ${mal} · ${minuten} min = ${abzug} min`,
        `${zwischensumme} min − ${abzug} min = ${ergebnis} min = ${h} h ${min} min`,
      ],
    };
  },
});

const BRUCHTEILE: Record<number, string> = {
  3: "einen Drittel",
  4: "einen Viertel",
  5: "einen Fünftel",
  6: "einen Sechstel",
};

/** Aufgabe 3: gleiche Einnahme mit weniger Blumen, neuer Stückpreis. */
const aufgabe3 = vorlage({
  original: "m-2012-03",
  werte: { preisRappen: 75, einnahme: 102, nenner: 4, transport: 17 },
  ziehe: (z) =>
    z.suche(() => {
      const preisRappen = z.ganz(40, 150, 5);
      const nenner = z.aus([3, 4, 5, 6]);
      const anzahl = z.ganz(10, 100) * nenner;
      const einnahme = (preisRappen * anzahl) / 100;
      if (preisRappen === 100 || anzahl < 60 || anzahl > 300 || anzahl % 100 === 0) return null;
      if (!istGanz(einnahme) || einnahme < 40) return null;
      const hagel = anzahl / nenner;

      // Alle Verluste auf dem Transport, mit denen der neue Preis auf 5 Rappen aufgeht.
      const moeglich: number[] = [];
      for (let transport = 6; transport <= 40; transport++) {
        const rest = anzahl - hagel - transport;
        // Keine Zahl soll zweimal in anderer Rolle vorkommen.
        if (rest <= 0 || transport === hagel || rest === hagel + transport || rest === einnahme) continue;
        // Durch 100 zu teilen, wäre keine Rechnung mehr.
        if (rest % 100 === 0) continue;
        const neuRappen = (einnahme * 100) / rest;
        if (!istGanz(neuRappen / 5) || neuRappen % 100 === 0) continue;
        if (neuRappen >= 2 * preisRappen || neuRappen > 250) continue;
        moeglich.push(transport);
      }
      if (moeglich.length === 0) return null;
      return { preisRappen, einnahme, nenner, transport: z.aus(moeglich) };
    }),
  baue: ({ preisRappen, einnahme, nenner, transport }) => {
    const preis = (preisRappen / 100).toFixed(2);
    const anzahl = (einnahme * 100) / preisRappen;
    const hagel = anzahl / nenner;
    const kaputt = hagel + transport;
    const rest = anzahl - kaputt;
    const neu = glatt(einnahme / rest);
    return {
      text:
        `Eine Bäuerin verkauft Schnittblumen auf dem Markt. Eine Blume soll ${preis} Fr. kosten, damit die Bäuerin ${einnahme} Fr. einnimmt. ` +
        `Am Vorabend zerstört ein Hagelsturm ${BRUCHTEILE[nenner]} der Schnittblumen, und ${transport} gehen danach noch auf dem Transport kaputt, sodass sie unverkäuflich sind. ` +
        `Zu welchem Stückpreis muss die Bäuerin nun die Schnittblumen verkaufen, damit sie dennoch ${einnahme} Fr. einnimmt?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: neu, einheit: "Fr." },
          rechnung: `${einnahme} / (${einnahme} / ${preis} - ${einnahme} / ${preis} / ${nenner} - ${transport})`,
        },
      ],
      loesungsweg: [
        `Um ${einnahme} Fr. einzunehmen, müsste die Bäuerin zum ursprünglichen Preis ${einnahme} Fr. : ${preis} Fr. = ${anzahl} Schnittblumen verkaufen.`,
        `Der Hagel zerstört ${BRUCHTEILE[nenner]} davon: ${anzahl} : ${nenner} = ${hagel} Schnittblumen.`,
        `Dazu kommen ${transport} Blumen vom Transport: ${hagel} + ${transport} = ${kaputt} Blumen sind unverkäuflich. Es bleiben ${anzahl} − ${kaputt} = ${rest} Schnittblumen.`,
        `Mit ${rest} Blumen soll sie ${einnahme} Fr. einnehmen: ${einnahme} Fr. : ${rest} = ${neu.toFixed(2)} Fr. pro Blume.`,
      ],
    };
  },
});

/** Aufgabe 4: Batterie für Glühbirnen und Energiesparlampen, umgekehrte Proportionalität. */
const aufgabe4 = vorlage({
  original: "m-2012-04",
  werte: { birnen: 9, stunden: 114, zimmer: 2, faktor: 4 },
  ziehe: (z) =>
    z.suche(() => {
      const birnen = z.ganz(5, 12);
      const faktor = z.ganz(3, 6);
      const zimmer = z.ganz(2, 4);
      if (faktor === zimmer) return null;
      // Mit diesem Schritt geht die Division am Schluss auf.
      const alle = birnen * faktor + zimmer;
      const schritt = alle / ggT(birnen * faktor, zimmer);
      const stunden = schritt * z.ganz(2, 9);
      if (stunden < 60 || stunden > 180) return null;
      return { birnen, stunden, zimmer, faktor };
    }),
  baue: ({ birnen, stunden, zimmer, faktor }) => {
    const sparlampen = birnen * faktor;
    const alle = sparlampen + zimmer;
    const fuerEine = sparlampen * stunden;
    const dauer = fuerEine / alle;
    return {
      text:
        `Aus den Solarzellen auf dem Dach eines Einfamilienhauses wird eine Batterie geladen, die für ${zahlwort(birnen)} Glühbirnen während ${stunden} Stunden Strom liefert. ` +
        `Neuerdings steht in den ${zimmer === 2 ? "beiden" : zahlwort(zimmer)} Kinderzimmern zusätzlich je eine Leseleuchte mit Energiesparlampe. ` +
        `Eine Glühbirne verbraucht gleich viel Strom wie ${zahlwort(faktor)} Energiesparlampen. ` +
        `Wie viele Stunden reicht nun die Batterie für die ${zahlwort(birnen)} Glühbirnen und die ${zahlwort(zimmer)} Energiesparlampen?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: dauer,
          einheit: "Stunden",
          rechnung: `${birnen} * ${faktor} * ${stunden} / (${birnen} * ${faktor} + ${zimmer})`,
        },
      ],
      loesungsweg: [
        `Rechne mit Energiesparlampen: ${birnen} Glühbirnen verbrauchen gleich viel Strom wie ${birnen} · ${faktor} = ${sparlampen} Energiesparlampen.`,
        `Mit den ${zimmer} Leseleuchten sind es so viel wie ${sparlampen} + ${zimmer} = ${alle} Energiesparlampen.`,
        `Für ${sparlampen} Energiesparlampen reicht die Batterie ${stunden} h, für 1 Energiesparlampe ${sparlampen} · ${stunden} h = ${fuerEine} h.`,
        `Für ${alle} Energiesparlampen reicht sie ${fuerEine} h : ${alle} = ${dauer} h.`,
      ],
    };
  },
});

/** Alle Zahlen von `tausender`'`hunderter`00 bis …99 mit dieser Quersumme und Parität. */
function mitQuersumme(tausender: number, hunderter: number, quersumme: number, gerade: boolean): number[] {
  const treffer: number[] = [];
  const anfang = tausender * 1000 + hunderter * 100;
  for (let zahl = anfang; zahl < anfang + 100; zahl++) {
    const summe = [...String(zahl)].reduce((bisher, ziffer) => bisher + Number(ziffer), 0);
    if (summe === quersumme && (zahl % 2 === 0) === gerade) treffer.push(zahl);
  }
  return treffer;
}

/** Aufgabe 5: alle geraden (ungeraden) Zahlen mit einer Quersumme in einem Bereich. */
const aufgabe5 = vorlage({
  original: "m-2012-05",
  werte: { tausender: 3, hunderter: 5, quersumme: 12, gerade: true },
  ziehe: (z) =>
    z.suche(() => {
      const tausender = z.ganz(1, 8);
      const hunderter = z.ganz(4, 7);
      const gerade = z.aus([true, false]);
      // So viel bleibt für Zehner und Einer, wenn die Hunderterziffer 9 ist. Damit gibt es
      // zu jeder Hunderterziffer mindestens eine Zahl.
      const uebrig = z.ganz(gerade ? 0 : 1, 4);
      const quersumme = tausender + 9 + uebrig;
      let anzahl = 0;
      for (let h = hunderter; h <= 9; h++) {
        const gefunden = mitQuersumme(tausender, h, quersumme, gerade).length;
        if (gefunden === 0) return null;
        anzahl += gefunden;
      }
      if (anzahl < 6 || anzahl > 12) return null;
      return { tausender, hunderter, quersumme, gerade };
    }),
  baue: ({ tausender, hunderter, quersumme, gerade }) => {
    const ziffern: number[] = [];
    for (let h = hunderter; h <= 9; h++) ziffern.push(h);
    const jeZiffer = ziffern.map((h) => ({
      h,
      rest: quersumme - tausender - h,
      zahlen: mitQuersumme(tausender, h, quersumme, gerade),
    }));
    const alle = jeZiffer.flatMap((gruppe) => gruppe.zahlen);
    const [erste, ...weitere] = jeZiffer;
    if (erste === undefined) throw new Error("Die Hunderterziffer muss kleiner als 10 sein.");

    // Wie im Original: die erste Hunderterziffer ausführlich, die weiteren paarweise.
    const zeilen: string[] = [];
    for (let i = 0; i < weitere.length; i += 2) {
      zeilen.push(
        weitere
          .slice(i, i + 2)
          .map((gruppe) => `Hunderterziffer ${gruppe.h}: zusammen ${gruppe.rest}, also ${aufzaehlung(gruppe.zahlen)}.`)
          .join(" "),
      );
    }
    return {
      text:
        `Notiere alle ${gerade ? "geraden" : "ungeraden"} Zahlen mit der Quersumme ${quersumme}, ` +
        `die zwischen ${tausender * 1000 + hunderter * 100} und ${(tausender + 1) * 1000} liegen. ` +
        `Sortiere sie der Grösse nach und beginne mit der kleinsten.`,
      items: [{ id: "a", format: "zahlenliste", loesung: alle }],
      loesungsweg: [
        `Alle Zahlen beginnen mit der Ziffer ${tausender}. Die drei anderen Ziffern ergeben zusammen ${quersumme} − ${tausender} = ${quersumme - tausender}.`,
        `Die Hunderterziffer ist mindestens ${hunderter}. Die Zahl ist ${gerade ? "gerade" : "ungerade"}, also ist die Einerziffer ${gerade ? "0, 2, 4, 6 oder 8" : "1, 3, 5, 7 oder 9"}.`,
        `Hunderterziffer ${erste.h}: Zehner und Einer ergeben zusammen ${erste.rest}. Das geht mit ${aufzaehlung(erste.zahlen)}.`,
        ...zeilen,
        `Es sind ${alle.length} Zahlen: ${alle.join(", ")}.`,
      ],
    };
  },
});

/** Aufgabe 6: drei Abfüllmaschinen, die gestaffelt starten. */
const aufgabe6 = vorlage({
  original: "m-2012-06",
  werte: { erste: 4400, zweite: 3200, dritte: 2400, start: 8, total: 35000 },
  ziehe: (z) =>
    z.suche(() => {
      // Die Hälfte und der Viertel sollen ganze Hunderter sein.
      const erste = z.ganz(1600, 5600, 200);
      const zweite = z.ganz(1600, 5600, 400);
      const dritte = z.ganz(1200, 5600, 200);
      if (erste === zweite || erste === dritte || zweite === dritte) return null;
      const zusammen = erste + zweite + dritte;
      if (![6000, 8000, 10000, 12000].includes(zusammen)) return null;

      // Dauer ab der vollen Stunde in Zehntelstunden, keine ganzen oder halben Stunden.
      const zehntel = z.ganz(21, 59);
      if (zehntel % 5 === 0) return null;
      const total = erste / 2 + zweite / 4 + (zusammen * zehntel) / 10;
      if (total % 1000 !== 0) return null;
      return { erste, zweite, dritte, start: z.ganz(6, 9), total };
    }),
  baue: ({ erste, zweite, dritte, start, total }) => {
    const halbe = erste / 2;
    const viertel = zweite / 4;
    const vorher = halbe + viertel;
    const fehlen = total - vorher;
    const zusammen = erste + zweite + dritte;
    const dauer = glatt(fehlen / zusammen);
    const dauerMin = Math.round(dauer * 60);
    const h = Math.floor(dauerMin / 60);
    const min = dauerMin % 60;
    const vor = start - 1;
    return {
      text:
        `In einer Getränkefabrik wird Mineralwasser in Flaschen abgefüllt. Maschine 1 füllt ${erste} Flaschen pro Stunde ab. ` +
        `Maschine 2 füllt ${zweite} Flaschen pro Stunde ab. Maschine 3 füllt ${dritte} Flaschen pro Stunde ab. ` +
        `Um ${uhr(vor, 30)} Uhr wird Maschine 1 gestartet, um ${uhr(vor, 45)} Uhr Maschine 2 und um ${uhr(start, 0)} Uhr Maschine 3. ` +
        `Um wie viel Uhr sind ${total} Flaschen abgefüllt?`,
      items: [
        {
          id: "a",
          format: "uhrzeit",
          loesung: { h: start + h, min },
          rechnung:
            `${start} * 60 + (${total} - ${erste} * (${start} * 60 - (${vor} * 60 + 30)) / 60 ` +
            `- ${zweite} * (${start} * 60 - (${vor} * 60 + 45)) / 60) * 60 / (${erste} + ${zweite} + ${dritte})`,
        },
      ],
      loesungsweg: [
        `Bis um ${start} Uhr läuft Maschine 1 eine halbe Stunde: ${erste} : 2 = ${halbe} Flaschen. Maschine 2 läuft eine Viertelstunde: ${zweite} : 4 = ${viertel} Flaschen.`,
        `Bis ${start} Uhr sind ${halbe} + ${viertel} = ${vorher} Flaschen abgefüllt. Es fehlen noch ${total} − ${vorher} = ${fehlen} Flaschen.`,
        `Ab ${start} Uhr füllen alle drei Maschinen zusammen ${erste} + ${zweite} + ${dritte} = ${zusammen} Flaschen pro Stunde ab.`,
        `Für ${fehlen} Flaschen brauchen sie ${fehlen} : ${zusammen} = ${dauer} h = ${h} h ${min} min.`,
        `${start} Uhr + ${h} h ${min} min: Um ${uhr(start + h, min)} Uhr sind ${total} Flaschen abgefüllt.`,
      ],
    };
  },
});

/**
 * Aufteilungen der ersten Stunde in zwei Abschnitte. Beide sind ein Vielfaches (nicht das
 * Einfache) desselben Teilers von 60, damit der Dreisatz im Lösungsweg drei Stufen hat.
 */
const ERSTE_STUNDE: [number, number][] = [
  [24, 36], [36, 24], [18, 42], [42, 18], [25, 35], [35, 25],
  [16, 44], [44, 16], [28, 32], [32, 28], [21, 39], [39, 21], [27, 33], [33, 27],
];

/** Dauern des letzten Abschnitts: weniger als eine Stunde und kein Teiler von 60. */
const LETZTES_STUECK = [16, 18, 21, 24, 25, 27, 28, 32, 33, 35, 36, 39, 40, 42, 44, 45, 48, 50, 51, 52, 54, 55, 56, 57];

/** Tempi auf der Autobahn, die zu mindestens einer dieser Dauern passen. */
const TEMPI = [80, 84, 85, 90, 95, 96, 100, 105, 108, 110, 115, 120];

/** Aufgabe 8: drei Abschnitte einer Autofahrt, gesucht ist das Tempo auf dem letzten. */
const aufgabe8 = vorlage({
  original: "m-2012-08",
  werte: { startH: 7, startMin: 23, endeH: 9, endeMin: 5, minuten: 36, tempo1: 95, strecke: 26, tempo2: 65, gesamt: 160 },
  ziehe: (z) =>
    z.suche(() => {
      // Zuerst das Tempo, dann eine Dauer, mit der jede Stufe des Dreisatzes aufgeht.
      const tempo1 = z.aus(TEMPI.filter((tempo) => tempo <= 115));
      const [minuten, minuten2] = z.aus(ERSTE_STUNDE.filter(([dauer]) => tempo1 % (60 / ggT(60, dauer)) === 0));
      const teile = 60 / ggT(60, minuten);
      // Bei schlechtem Wetter deutlich langsamer. Mit 60 km/h wäre der zweite Abschnitt
      // keine Rechnung mehr (1 km pro Minute).
      const langsam: number[] = [];
      for (let tempo = teile; tempo <= 80; tempo += teile) {
        if (tempo >= 40 && tempo !== 60 && tempo <= tempo1 - 10) langsam.push(tempo);
      }
      if (langsam.length === 0) return null;
      const tempo2 = z.aus(langsam);
      const strecke1 = (tempo1 * minuten) / 60;
      const strecke = (tempo2 * minuten2) / 60;

      const tempo3 = z.aus(TEMPI);
      if (tempo3 === tempo1 || tempo3 === tempo2) return null;
      const minuten3 = z.aus(LETZTES_STUECK.filter((dauer) => istGanz((tempo3 * dauer) / 60)));
      const strecke3 = (tempo3 * minuten3) / 60;

      const startH = z.ganz(6, 16);
      const startMin = z.ganz(1, 59);
      const ende = startH * 60 + startMin + 60 + minuten3;
      if (ende % 60 === 0) return null;
      return {
        startH,
        startMin,
        endeH: Math.floor(ende / 60),
        endeMin: ende % 60,
        minuten,
        tempo1,
        strecke,
        tempo2,
        gesamt: strecke1 + strecke + strecke3,
      };
    }),
  baue: ({ startH, startMin, endeH, endeMin, minuten, tempo1, strecke, tempo2, gesamt }) => {
    // Erster Abschnitt: Zeit gegeben, Strecke gesucht.
    const stufe1 = ggT(60, minuten);
    const kmJeStufe1 = (tempo1 * stufe1) / 60;
    const strecke1 = (tempo1 * minuten) / 60;
    // Zweiter Abschnitt: Strecke gegeben, Zeit gesucht.
    const stufe2 = ggT(tempo2, strecke);
    const minJeStufe2 = (60 * stufe2) / tempo2;
    const minuten2 = (60 * strecke) / tempo2;

    const strecke12 = strecke1 + strecke;
    const minuten12 = minuten + minuten2;
    const dauer = endeH * 60 + endeMin - (startH * 60 + startMin);
    const minuten3 = dauer - minuten12;
    const strecke3 = gesamt - strecke12;
    const stufe3 = ggT(60, minuten3);
    const kmJeStufe3 = (strecke3 * stufe3) / minuten3;
    const tempo3 = (strecke3 * 60) / minuten3;
    return {
      text:
        `Herr Huber verlässt A um ${uhr(startH, startMin)} Uhr in Richtung B. Während der ersten ${minuten} Minuten fährt er mit einer durchschnittlichen Geschwindigkeit von ${tempo1} km/h. ` +
        `Da sich das Wetter verschlechtert, kann er während der nächsten ${strecke} km nur mit einer durchschnittlichen Geschwindigkeit von ${tempo2} km/h fahren. ` +
        `Um ${uhr(endeH, endeMin)} Uhr muss Herr Huber in B eintreffen, welches ${gesamt} km von A entfernt ist. ` +
        `Mit welcher durchschnittlichen Geschwindigkeit muss Herr Huber das letzte Stück seines Weges zurücklegen?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: tempo3, einheit: "km/h" },
          rechnung:
            `(${gesamt} - ${tempo1} * ${minuten} / 60 - ${strecke}) / ` +
            `((${endeH} * 60 + ${endeMin} - (${startH} * 60 + ${startMin}) - ${minuten} - ${strecke} / ${tempo2} * 60) / 60)`,
        },
      ],
      loesungsweg: [
        `Erster Abschnitt: In 60 min legt Herr Huber ${tempo1} km zurück, in ${stufe1} min ${kmJeStufe1} km, in ${minuten} min ${strecke1} km.`,
        `Zweiter Abschnitt: Für ${tempo2} km benötigt er 60 min, für ${stufe2} km ${minJeStufe2} min, für ${strecke} km ${minuten2} min.`,
        `Diese beiden Abschnitte messen zusammen ${strecke1} km + ${strecke} km = ${strecke12} km, und er benötigt dafür ${minuten} min + ${minuten2} min = ${minuten12} min.`,
        `Von ${uhr(startH, startMin)} Uhr bis ${uhr(endeH, endeMin)} Uhr dauert die ganze Reise ${Math.floor(dauer / 60)} h ${dauer % 60} min. Für den letzten Abschnitt bleiben ${minuten3} min und ${gesamt} km − ${strecke12} km = ${strecke3} km.`,
        `In ${minuten3} min muss er ${strecke3} km zurücklegen, das sind in ${stufe3} min ${kmJeStufe3} km und in 60 min ${tempo3} km.`,
        `Er muss das letzte Stück mit ${tempo3} km/h fahren.`,
      ],
    };
  },
});

// Aufgabe 9 (drei Rechtecke) bleibt ein Einzelstück: Das Bild enthält die Länge 4.5 cm.

/** Vorlagen zu den Mathematikaufgaben der Prüfung 2012. */
export const VORLAGEN_2012: Vorlage[] = [aufgabe1, aufgabe2, aufgabe3, aufgabe4, aufgabe5, aufgabe6, aufgabe8];
