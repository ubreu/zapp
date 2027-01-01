import { bruch, gemischt, ggT, glatt, istGanz, tausender } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";

/** Wie in den Originalen von 2021: vierstellige Zahlen ohne, grössere mit Apostroph. */
const zahl = (wert: number) => (wert < 10000 ? String(glatt(wert)) : tausender(wert));

/** «4, 8 und 12» */
const aufzaehlung = (teile: readonly (string | number)[]) =>
  teile.length < 2 ? teile.join("") : `${teile.slice(0, -1).join(", ")} und ${teile[teile.length - 1]}`;

const gross = (wort: string) => wort.charAt(0).toUpperCase() + wort.slice(1);

/** Die Vielfachen von `schritt` bis und mit `bis`. */
const reihe = (schritt: number, bis: number) =>
  Array.from({ length: Math.floor(bis / schritt) }, (_, i) => (i + 1) * schritt);

function nachschlagen<T>(liste: Record<number, T>, schluessel: number): T {
  const wert = liste[schluessel];
  if (wert === undefined) throw new Error(`Für ${schluessel} ist nichts hinterlegt.`);
  return wert;
}

/** Faktoren, mit denen sich geschickt rechnen lässt: 125 ist ein Achtel von 1000. */
const GESCHICKT: Record<number, { teil: string; von: number; durch: number }> = {
  125: { teil: "ein Achtel", von: 1000, durch: 8 },
  25: { teil: "ein Viertel", von: 100, durch: 4 },
  250: { teil: "ein Viertel", von: 1000, durch: 4 },
};

/** Aufgabe 1: Rechenmaschine rückwärts, geschickt multiplizieren. */
const aufgabe1 = vorlage({
  original: "m-2021-01",
  werte: { plus: 6.3, durch: 3, minus: 20.1, ausgabe: 102, faktor: 125, dezimalzahl: 6.408 },
  ziehe: (z) => {
    const geschickt = z.suche(() => {
      const faktor = z.aus([125, 125, 25, 250]);
      const { von, durch } = nachschlagen(GESCHICKT, faktor);
      const resultat = z.ganz(251, 1249);
      // Sonst hätte die Dezimalzahl weniger Stellen als im Original.
      if (resultat % 5 === 0) return null;
      return { faktor, dezimalzahl: glatt((resultat * durch) / von) };
    });
    const maschine = z.suche(() => {
      // Kleine Teiler wie im Original, damit das Malrechnen beim Rückwärtsgehen leicht bleibt.
      const durch = z.aus([3, 4, 6]);
      const ausgabe = z.ganz(40, 160);
      const zehntel = z.ganz(1, 9);
      const minus = glatt(z.ganz(8, 40) + zehntel / 10);
      // Die Zehntel nach dem Malrechnen, damit die Eingabe eine ganze Zahl wird.
      const rest = (zehntel * durch) % 10;
      if (rest === 0) return null;
      const plus = glatt(z.ganz(2, 30) + rest / 10);
      const produkt = glatt((ausgabe + minus) * durch);
      const eingabe = glatt(produkt - plus);
      if (!istGanz(eingabe) || eingabe < 100 || produkt >= 1000 || plus === minus) return null;
      return { plus, durch, minus, ausgabe };
    });
    return { ...maschine, ...geschickt };
  },
  baue: ({ plus, durch, minus, ausgabe, faktor, dezimalzahl }) => {
    const zwischen = glatt(ausgabe + minus);
    const produkt = glatt(zwischen * durch);
    const eingabe = glatt(produkt - plus);
    const trick = nachschlagen(GESCHICKT, faktor);
    const ohneKomma = glatt(dezimalzahl * trick.von);
    const resultat = glatt(ohneKomma / trick.durch);
    return {
      text: "Rechne aus.",
      items: [
        {
          id: "a",
          frage:
            `In der Rechenmaschine wird die eingegebene Zahl Schritt für Schritt verarbeitet:\n\n` +
            `Eingabe → + ${plus} → : ${durch} → − ${minus} → Ausgabe\n\n` +
            `Welche Zahl musst du eingeben, damit die Ausgabezahl ${ausgabe} herauskommt?`,
          format: "zahl",
          loesung: eingabe,
          rechnung: `(${ausgabe} + ${minus}) * ${durch} - ${plus}`,
        },
        {
          id: "b",
          frage: `Rechne geschickt. Berechne mit möglichst wenig Rechenaufwand.\n\n${faktor} · ${dezimalzahl}`,
          format: "zahl",
          loesung: resultat,
          rechnung: `${faktor} * ${dezimalzahl}`,
        },
      ],
      loesungsweg: [
        "a) Rechne rückwärts von der Ausgabe zur Eingabe und kehre dabei jede Rechnung um: Aus − wird +, aus : wird ·, aus + wird −.",
        `a) ${ausgabe} + ${minus} = ${zwischen} und ${zwischen} · ${durch} = ${produkt}`,
        `a) ${produkt} − ${plus} = ${eingabe}`,
        `b) ${faktor} ist ${trick.teil} von ${trick.von}. Rechne darum zuerst · ${trick.von} und dann : ${trick.durch}.`,
        `b) ${dezimalzahl} · ${trick.von} = ${ohneKomma}`,
        `b) ${ohneKomma} : ${trick.durch} = ${resultat}`,
      ],
    };
  },
});

const BRUCHTEIL: Record<number, string> = {
  3: "Drittel",
  4: "Viertel",
  5: "Fünftel",
  6: "Sechstel",
  8: "Achtel",
};

/** Anteile zwischen der Hälfte und dem Ganzen: Die halbe Stunde kostet mehr als den halben Preis. */
const ANTEILE = [
  { zaehler: 2, nenner: 3 },
  { zaehler: 3, nenner: 4 },
  { zaehler: 3, nenner: 5 },
  { zaehler: 4, nenner: 5 },
  { zaehler: 5, nenner: 6 },
  { zaehler: 5, nenner: 8 },
];

/** 8.5 wird «8.30 Uhr». */
const uhr = (zeit: number) => `${Math.floor(zeit)}.${zeit % 1 === 0 ? "00" : "30"} Uhr`;

/** Aufgabe 2: Bootsvermietung mit Preistabelle. */
const aufgabe2 = vorlage({
  original: "m-2021-02",
  werte: {
    von: 8.5,
    bis: 19,
    pedalo: { anzahl: 10, halb: 15, stunde: 25 },
    ruderboot: { anzahl: 6, stunde: 30 },
    sup: { anzahl: 15, stunde: 17 },
    kajak: { anzahl: 8, stunde: 13 },
    anteil: { zaehler: 2, nenner: 3 },
  },
  ziehe: (z) =>
    z.suche(() => {
      // Die Öffnungszeit endet immer mit einer halben Stunde, die sich nicht mehr vermieten lässt.
      const von = z.aus([8, 8.5, 9, 9.5, 10]);
      const stunden = z.ganz(8, 11);
      const bis = von + stunden + 0.5;
      if (bis < 17.5 || bis > 20) return null;

      const pedaloStunde = z.ganz(20, 30);
      const pedaloHalb = z.ganz(Math.floor(pedaloStunde / 2) + 2, pedaloStunde - 6);
      const anteil = z.aus(ANTEILE);
      const ruderStunde = z.ganz(24, 40);
      if (ruderStunde % anteil.nenner !== 0) return null;
      // Teil a) soll nicht dieselbe Rechnung sein wie im Original.
      if (anteil.nenner === 3 && ruderStunde === 30) return null;
      const supStunde = z.ganz(14, 20);
      const kajakStunde = z.ganz(10, 16);
      if (new Set([pedaloStunde, ruderStunde, supStunde, kajakStunde]).size < 4) return null;
      if (kajakStunde >= supStunde) return null;

      // Wie im Original soll die Division in b) im Kopf gehen (1040 : 130).
      const tagesertrag = stunden * kajakStunde;
      if (tagesertrag % 10 !== 0 && tagesertrag >= 100) return null;
      // 10 · 10 Fr. wäre dagegen zu leicht.
      if (tagesertrag === 100) return null;

      return {
        von,
        bis,
        pedalo: { anzahl: z.ganz(8, 14), halb: pedaloHalb, stunde: pedaloStunde },
        ruderboot: { anzahl: z.ganz(4, 8), stunde: ruderStunde },
        sup: { anzahl: z.ganz(10, 18), stunde: supStunde },
        kajak: { anzahl: z.ganz(5, 12), stunde: kajakStunde },
        anteil,
      };
    }),
  baue: ({ von, bis, pedalo, ruderboot, sup, kajak, anteil }) => {
    const dauer = bis - von;
    const stunden = Math.floor(dauer);
    const halbe = dauer * 2;
    const teil = ruderboot.stunde / anteil.nenner;
    const ruderHalb = anteil.zaehler * teil;
    const kajakTag = stunden * kajak.stunde;
    const kajakAlle = kajak.anzahl * kajakTag;
    const mitHalben = halbe * pedalo.halb;
    const mitGanzen = stunden * pedalo.stunde;
    const unterschied = mitHalben - mitGanzen;
    const anteilText = bruch(anteil.zaehler, anteil.nenner);
    return {
      text:
        `**Bootsvermietung «Am See»**\n\n` +
        `**Öffnungszeiten:** Mai bis September täglich (Mo bis So) von ${uhr(von)} bis ${uhr(bis)}\n\n` +
        `**Preise:**`,
      tabelle: [
        ["", "Anzahl", "30 min", "1 h"],
        ["Pedalo", String(pedalo.anzahl), `${pedalo.halb} Fr.`, `${pedalo.stunde} Fr.`],
        ["Ruderboot", String(ruderboot.anzahl), "", `${ruderboot.stunde} Fr.`],
        ["SUP", String(sup.anzahl), "✕", `${sup.stunde} Fr.`],
        ["Kajak", "", "✕", `${kajak.stunde} Fr.`],
      ],
      items: [
        {
          id: "a",
          frage: `Wie viel kostet die Miete für eine halbe Stunde Ruderboot, wenn sie ${anteilText} des Stundenpreises für ein Ruderboot beträgt?`,
          format: "groesse",
          loesung: { wert: ruderHalb, einheit: "Fr." },
          rechnung: `${anteil.zaehler}/${anteil.nenner} * ${ruderboot.stunde}`,
        },
        {
          id: "b",
          frage: `Wie viele Kajaks besitzt der Vermieter, wenn er mit allen Kajaks pro Tag maximal ${zahl(kajakAlle)} Fr. verdienen kann?`,
          format: "zahl",
          loesung: kajak.anzahl,
          einheit: "Kajaks",
          rechnung: `${kajakAlle} / (${kajak.stunde} * (${bis} - ${von} - 0.5))`,
        },
        {
          id: "c",
          frage:
            "Ein Pedalo wird während der ganzen Öffnungszeit an einem Sonntag ununterbrochen jedes Mal für 30 Minuten, " +
            "ein anderes Pedalo ununterbrochen jedes Mal für 60 Minuten vermietet. " +
            "Wie gross ist der Unterschied aus den Einnahmen für diese beiden Pedalos?",
          format: "groesse",
          loesung: { wert: unterschied, einheit: "Fr." },
          rechnung: `(${bis} - ${von}) * 2 * ${pedalo.halb} - (${bis} - ${von} - 0.5) * ${pedalo.stunde}`,
        },
      ],
      loesungsweg: [
        `a) Der Stundenpreis für ein Ruderboot steht in der Tabelle: ${ruderboot.stunde} Fr. Ein ${nachschlagen(BRUCHTEIL, anteil.nenner)} davon ist ${ruderboot.stunde} Fr. : ${anteil.nenner} = ${teil} Fr.`,
        `a) ${anteilText} davon sind ${anteil.zaehler} · ${teil} Fr. = ${ruderHalb} Fr.`,
        `b) Ein Kajak kann man nur für ganze Stunden mieten. Von ${uhr(von)} bis ${uhr(bis)} sind es ${stunden} h 30 min, darin haben höchstens ${stunden} ganze Stunden Platz.`,
        `b) Ein Kajak bringt pro Tag höchstens ${stunden} · ${kajak.stunde} Fr. = ${kajakTag} Fr.`,
        `b) ${zahl(kajakAlle)} Fr. : ${kajakTag} Fr. = ${kajak.anzahl} Kajaks`,
        `c) Die Öffnungszeit dauert ${stunden} h 30 min. Das sind ${halbe} halbe Stunden, aber nur ${stunden} ganze Stunden.`,
        `c) Pedalo mit 30 Minuten: ${halbe} · ${pedalo.halb} Fr. = ${mitHalben} Fr.`,
        `c) Pedalo mit 60 Minuten: ${stunden} · ${pedalo.stunde} Fr. = ${mitGanzen} Fr.`,
        `c) Unterschied: ${mitHalben} Fr. − ${mitGanzen} Fr. = ${unterschied} Fr.`,
      ],
    };
  },
});

/** Der Gotthard-Basistunnel ist 57 km lang. Das ist eine Tatsache und bleibt in jeder Variante. */
const TUNNEL_KM = 57;
const TUNNEL_MIN = 19;

/**
 * Aufgabe 3: Zugreise ins Tessin. Teil a) bleibt, wie er ist (Tunnellänge), neu gezogen
 * werden die Zahlen von Teil b). Die Verspätung ist immer eine gemischte Zahl mit ½.
 */
const aufgabe3 = vorlage({
  original: "m-2021-03",
  werte: { umsteigen: 5, verspaetung: 1, tempo: 6 },
  ziehe: (z) =>
    z.suche(() => {
      const umsteigen = z.ganz(4, 8);
      const verspaetung = z.ganz(1, 3);
      // 3 bis 6 km/h, immer eine ganze Zahl von Metern pro Minute.
      const tempo = z.aus([3, 3.6, 4.2, 4.8, 5.4, 6]);
      const rest = umsteigen - verspaetung - 0.5;
      if (rest < 1.5 || rest === verspaetung + 0.5) return null;
      const weg = glatt((rest * tempo * 1000) / 60);
      if (!istGanz(weg) || weg < 100 || weg > 450) return null;
      return { umsteigen, verspaetung, tempo };
    }),
  baue: ({ umsteigen, verspaetung, tempo }) => {
    const proMinute = TUNNEL_KM / TUNNEL_MIN;
    const proStunde = 60 * proMinute;
    const restGanze = umsteigen - verspaetung - 1;
    const rest = restGanze + 0.5;
    const meterProStunde = glatt(tempo * 1000);
    const meterProMinute = glatt(meterProStunde / 60);
    const weg = glatt(rest * meterProMinute);
    return {
      text:
        `Stefan plante in den Sommerferien eine Zugreise ins Tessin. ` +
        `Er freute sich, zum ersten Mal den ${TUNNEL_KM} km langen Gotthard-Basistunnel zu durchfahren. ` +
        `Die Durchfahrt dauerte genau ${TUNNEL_MIN} Minuten.`,
      items: [
        {
          id: "a",
          frage: "Mit welcher Durchschnittsgeschwindigkeit fuhr der Zug im Gotthard-Basistunnel? Gib das Ergebnis in km/h an.",
          format: "zahl",
          loesung: proStunde,
          einheit: "km/h",
          rechnung: `${TUNNEL_KM} / ${TUNNEL_MIN} * 60`,
        },
        {
          id: "b",
          frage:
            `In Bellinzona hatte Stefan gemäss Fahrplan ${umsteigen} min Zeit umzusteigen. ` +
            `Leider hatte der Zug ${gemischt(verspaetung, 1, 2)} min Verspätung. ` +
            `Mit seinem schweren Gepäck konnte Stefan mit ${tempo} km/h gehen. ` +
            `Er erreichte den Anschluss im letzten Moment. Wie weit musste Stefan gehen?`,
          format: "groesse",
          loesung: { wert: weg, einheit: "m" },
          rechnung: `(${umsteigen} - (${verspaetung} + 1/2)) * ${tempo} * 1000 / 60`,
        },
      ],
      loesungsweg: [
        `a) In ${TUNNEL_MIN} Minuten fährt der Zug ${TUNNEL_KM} km. In 1 Minute sind das ${TUNNEL_KM} km : ${TUNNEL_MIN} = ${proMinute} km.`,
        `a) Eine Stunde hat 60 Minuten: 60 · ${proMinute} km = ${proStunde} km. Die Geschwindigkeit ist ${proStunde} km/h.`,
        `b) Wegen der Verspätung bleiben zum Umsteigen nur ${umsteigen} min − ${gemischt(verspaetung, 1, 2)} min = ${gemischt(restGanze, 1, 2)} min.`,
        `b) Mit ${tempo} km/h geht Stefan in 60 Minuten ${meterProStunde} m, in 1 Minute also ${meterProMinute} m.`,
        `b) In ${gemischt(restGanze, 1, 2)} min sind das ${rest} · ${meterProMinute} m = ${weg} m.`,
      ],
    };
  },
});

/** Aufgabe 4: Zahlenfolgen, a) mit wachsendem Faktor, b) mit festem Abstand. */
const aufgabe4 = vorlage({
  original: "m-2021-04",
  werte: { start: 2, faktor: 2, zweite: 30.5, schritt: 4.25 },
  ziehe: (z) =>
    z.suche(() => {
      const faktor = z.aus([2, 2, 2, 3]);
      const start = z.ganz(2, 9);
      // Die letzte Zahl der Folge bleibt vierstellig wie im Original.
      const letzte = start * faktor * (faktor + 1) * (faktor + 2) * (faktor + 3) * (faktor + 4);
      if (letzte >= 10000) return null;

      const schritt = z.ganz(1, 6) + z.aus([0.25, 0.75]);
      const zweite = z.ganz(80, 240) / 4;
      if (zweite - 4 * schritt < 1) return null;
      return { start, faktor, zweite, schritt };
    }),
  baue: ({ start, faktor, zweite, schritt }) => {
    const folge = [start];
    for (let i = 0; i < 5; i++) folge.push((folge[i] as number) * (faktor + i));
    const [, a1, b1, vierte, fuenfte, sechste] = folge as [number, number, number, number, number, number];

    const a2 = glatt(zweite + schritt);
    const dritte = glatt(zweite - schritt);
    const b2 = glatt(dritte - schritt);
    const fuenfte2 = glatt(b2 - schritt);
    const c2 = glatt(fuenfte2 - schritt);
    const unterschied = `(${zweite} - ${dritte})`;
    return {
      text: "Die beiden Zahlenfolgen sind je nach einer Regel aufgebaut.",
      items: [
        {
          id: "a",
          frage: `${start}, A, B, ${vierte}, ${fuenfte}, ${sechste}\n\nNotiere die Zahlen A und B.`,
          format: "mehrere_zahlen",
          felder: ["A", "B"],
          loesung: [a1, b1],
          rechnung: [`${start} * ${faktor}`, `${vierte} / ${faktor + 2}`],
        },
        {
          id: "b",
          frage: `A, ${zweite}, ${dritte}, B, ${fuenfte2}, C\n\nNotiere die Zahlen A, B und C.`,
          format: "mehrere_zahlen",
          felder: ["A", "B", "C"],
          loesung: [a2, b2, c2],
          rechnung: [`${zweite} + ${unterschied}`, `${dritte} - ${unterschied}`, `${fuenfte2} - ${unterschied}`],
        },
      ],
      loesungsweg: [
        `a) Vergleiche die Nachbarn, die du kennst: ${fuenfte} : ${vierte} = ${faktor + 3} und ${sechste} : ${fuenfte} = ${faktor + 4}. ` +
          `Der Faktor wird jedes Mal um 1 grösser: · ${faktor}, · ${faktor + 1}, · ${faktor + 2}, · ${faktor + 3}, · ${faktor + 4}.`,
        `a) A = ${start} · ${faktor} = ${a1} und B = ${a1} · ${faktor + 1} = ${b1}`,
        `a) Probe: ${b1} · ${faktor + 2} = ${vierte}. Also ist A = ${a1} und B = ${b1}.`,
        `b) Berechne den Unterschied der beiden Nachbarn, die du kennst: ${zweite} − ${dritte} = ${schritt}. Die Zahlen werden jedes Mal um ${schritt} kleiner.`,
        `b) A = ${zweite} + ${schritt} = ${a2}`,
        `b) B = ${dritte} − ${schritt} = ${b2}. Probe: ${b2} − ${schritt} = ${fuenfte2}.`,
        `b) C = ${fuenfte2} − ${schritt} = ${c2}`,
      ],
    };
  },
});

const ORDNUNGSZAHL: Record<number, string> = {
  3: "dritten",
  4: "vierten",
  5: "fünften",
  6: "sechsten",
  7: "siebten",
  8: "achten",
  9: "neunten",
  10: "zehnten",
};

/**
 * Abstände in Wochen, mit denen der Lösungsweg von Aufgabe 5 gleich argumentiert wie im
 * Original: Lia kommt immer, wenn Ben kommt (ihr Abstand teilt seinen), Saras Abstand hat
 * mit dem von Ben keinen gemeinsamen Teiler, und Ben kommt am seltensten («nur»).
 */
const ABSTAENDE = (() => {
  const liste: { lia: number; sara: number; ben: number }[] = [];
  for (let ben = 4; ben <= 10; ben++) {
    for (let sara = 3; sara < ben; sara++) {
      for (let lia = 2; lia < ben; lia++) {
        if (ben % lia === 0 && ggT(sara, ben) === 1 && sara * ben <= 30) liste.push({ lia, sara, ben });
      }
    }
  }
  return liste;
})();

/** Aufgabe 5: Oma Tina und ihre Enkel, kleinstes gemeinsames Vielfaches. */
const aufgabe5 = vorlage({
  original: "m-2021-05",
  werte: { lia: 2, sara: 3, ben: 4 },
  ziehe: (z) => z.aus(ABSTAENDE),
  baue: ({ lia, sara, ben }) => {
    const alle = sara * ben;
    const benWochen = reihe(ben, alle);
    const saraWochen = reihe(sara, alle);
    // Ben kommt, aber noch nicht alle drei.
    const ohneSara = benWochen.filter((woche) => woche < alle);
    const dazwischen = reihe(1, alle - 1);
    const frei = dazwischen.filter((woche) => woche % lia !== 0 && woche % sara !== 0 && woche % ben !== 0);
    const [erste, zweite] = ohneSara;
    return {
      text:
        `Oma Tina kocht jeweils dienstags für ihre drei Enkel Lia, Sara und Ben das Mittagessen. ` +
        `Lia kommt alle ${lia} Wochen, Sara jeden ${nachschlagen(ORDNUNGSZAHL, sara)} Dienstag und Ben nur jeden ${nachschlagen(ORDNUNGSZAHL, ben)} Dienstag. ` +
        `Heute sind alle gemeinsam beim Mittagessen.`,
      items: [
        {
          id: "a",
          frage: "In wie vielen Wochen werden das nächste Mal wieder alle drei gemeinsam zum Mittagessen kommen?",
          format: "zahl",
          loesung: alle,
          einheit: "Wochen",
          rechnung: `${sara} * ${ben}`,
        },
        {
          id: "b",
          frage: "Wie oft waren bis dann nur Ben und Lia gemeinsam beim Mittagessen?",
          format: "zahl",
          loesung: ohneSara.length,
          einheit: "mal",
          rechnung: `${alle} / ${ben} - 1`,
        },
        {
          id: "c",
          frage:
            "An wie vielen Dienstagen zwischen dem ersten und dem zweiten gemeinsamen Mittagessen aller drei Enkel bekochte Oma Tina keine Enkel?",
          format: "zahl",
          loesung: frei.length,
          einheit: "Dienstage",
          rechnung: `(${alle} - 1) - (${alle} / ${lia} - 1) - (${alle} / ${sara} - 1) + (${alle} / ${lia * sara} - 1)`,
        },
      ],
      loesungsweg: [
        `a) Gesucht ist die kleinste Zahl, die in der ${lia}er-Reihe, in der ${sara}er-Reihe und in der ${ben}er-Reihe vorkommt.`,
        `a) ${ben}er-Reihe: ${benWochen.join(", ")}. ${gross(aufzaehlung(ohneSara.map((woche) => `die ${woche}`)))} stehen nicht in der ${sara}er-Reihe, ` +
          `die ${alle} steht in allen drei Reihen. In ${alle} Wochen kommen wieder alle drei.`,
        `b) Ben kommt in den Wochen ${aufzaehlung(benWochen)}. ` +
          `Lia kommt ${lia === 2 ? "in jeder geraden Woche" : `in allen Wochen der ${lia}er-Reihe`}, also immer auch dann, wenn Ben kommt.`,
        `b) Sara kommt in den Wochen ${aufzaehlung(saraWochen)}. In den Wochen ${aufzaehlung(ohneSara)} fehlt sie, in Woche ${alle} sind alle drei da.`,
        `b) Nur Ben und Lia sind ${ohneSara.length === 2 ? `in Woche ${erste} und in Woche ${zweite}` : `in den Wochen ${aufzaehlung(ohneSara)}`} da: ${ohneSara.length} mal.`,
        `c) Zwischen den beiden gemeinsamen Essen liegen die Dienstage der Wochen 1 bis ${alle - 1}. Streiche alle Wochen, in denen jemand kommt.`,
        `c) Lia: ${reihe(lia, alle - 1).join(", ")}. Sara: ${reihe(sara, alle - 1).join(", ")}. Ben: ${reihe(ben, alle - 1).join(", ")}.`,
        `c) Übrig bleiben die Wochen ${aufzaehlung(frei)}: An ${frei.length} Dienstagen kommt kein Enkel.`,
      ],
    };
  },
});

/** Aufgabe 6: Honig von Maja und Willi, vom Erlös zurück zur Menge und wieder vor. */
const aufgabe6 = vorlage({
  original: "m-2021-06",
  werte: { voelkerMaja: 20, einnahmenMaja: 24480, preisMaja: 24, voelkerWilli: 15, preisWilli: 22 },
  ziehe: (z) =>
    z.suche(() => {
      // Durch die Zahl von Majas Völkern lässt sich wie im Original bequem teilen.
      const voelkerMaja = z.aus([12, 15, 20, 25, 30, 40]);
      const voelkerWilli = z.ganz(8, 28);
      const preisMaja = z.ganz(16, 28);
      const preisWilli = z.ganz(16, 28);
      // Portionen zu 500 g pro Volk: 18 bis 32 kg Honig im Jahr.
      const portionen = z.ganz(36, 64);
      // Keine runde Zahl, sonst wird das Teilen viel leichter als im Original.
      if (portionen % 10 === 0) return null;
      const einnahmenMaja = voelkerMaja * portionen * preisMaja;
      const einnahmenWilli = voelkerWilli * portionen * preisWilli;
      if (new Set([voelkerMaja, voelkerWilli, preisMaja, preisWilli]).size < 4) return null;
      // Beide Beträge fünfstellig wie im Original.
      if (einnahmenMaja < 10000 || einnahmenWilli < 10000 || einnahmenMaja > 60000) return null;
      return { voelkerMaja, einnahmenMaja, preisMaja, voelkerWilli, preisWilli };
    }),
  baue: ({ voelkerMaja, einnahmenMaja, preisMaja, voelkerWilli, preisWilli }) => {
    const proVolk = einnahmenMaja / voelkerMaja;
    const portionen = proVolk / preisMaja;
    const alle = voelkerWilli * portionen;
    const einnahmenWilli = alle * preisWilli;
    return {
      text:
        `Die Bienenvölker von Maja und Willi liefern jedes Jahr durchschnittlich gleich viel Honig pro Volk. ` +
        `Imkerin Maja verdient mit ihren ${voelkerMaja} Bienenvölkern in einem Jahr ${tausender(einnahmenMaja).replace("'", " ")} Fr. ` +
        `Bei ihr kosten 500 g Honig ${preisMaja} Fr. Imker Willi besitzt ${voelkerWilli} Bienenvölker. ` +
        `Er verlangt für 500 g Honig ${preisWilli} Fr.\n\n` +
        `Wie viel nimmt Willi durch den Verkauf seines Honigs ein?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: einnahmenWilli, einheit: "Fr." },
          rechnung: `${einnahmenMaja} / ${voelkerMaja} / ${preisMaja} * ${voelkerWilli} * ${preisWilli}`,
        },
      ],
      loesungsweg: [
        `Maja nimmt pro Volk ${zahl(einnahmenMaja)} Fr. : ${voelkerMaja} = ${zahl(proVolk)} Fr. ein.`,
        `Bei Maja kosten 500 g Honig ${preisMaja} Fr. Ein Volk liefert also ${zahl(proVolk)} : ${preisMaja} = ${portionen} Portionen zu 500 g.`,
        `Willis Völker liefern gleich viel. Mit ${voelkerWilli} Völkern hat er ${voelkerWilli} · ${portionen} = ${zahl(alle)} Portionen zu 500 g.`,
        `Willi nimmt ${zahl(alle)} · ${preisWilli} Fr. = ${zahl(einnahmenWilli)} Fr. ein.`,
      ],
    };
  },
});

// Aufgabe 7 bleibt ein Einzelstück: Das Bild enthält die Masse (8 cm, 7 cm, 9 cm, 6 cm).

/** Vorlagen zu den Mathematikaufgaben der Prüfung 2021. */
export const VORLAGEN_2021: Vorlage[] = [aufgabe1, aufgabe2, aufgabe3, aufgabe4, aufgabe5, aufgabe6];
