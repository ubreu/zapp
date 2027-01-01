import { glatt, tausender, zahlwort } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";

/** Wie in den Aufgaben von 2024: «4500», aber «36'000». Der Apostroph kommt erst ab fünf Stellen. */
const zahl = (wert: number) => (Math.abs(wert) >= 10000 ? tausender(wert) : String(glatt(wert)));

/** Aufgabe 1: drei Produkte, von denen sich zwei aufheben, weil beide Faktoren verdoppelt sind. */
const aufgabe1 = vorlage({
  original: "m-2024-01",
  // Die Dezimalzahlen stehen in Zehnteln, damit ohne Rundungsreste gerechnet wird.
  werte: { zehntel: 31, zahl: 2024, faktorZehntel: 42, mal: 1107 },
  ziehe: (z) =>
    z.suche(() => {
      const zehntel = z.ganz(11, 49);
      const basis = z.ganz(1001, 4999);
      const faktorZehntel = z.ganz(21, 69);
      const mal = z.ganz(1001, 1999);
      // Die Hälfte und das Doppelte haben beide genau eine Nachkommastelle.
      if (zehntel % 5 === 0) return null;
      if (basis % 10 === 0 || mal % 10 === 0) return null;
      if (faktorZehntel % 10 === 0 || (faktorZehntel * mal) % 10 === 0) return null;
      // Das mittlere Produkt darf nicht nach einem der beiden anderen aussehen.
      if (faktorZehntel === zehntel || faktorZehntel === 2 * zehntel) return null;
      if (mal === basis || mal === 2 * basis) return null;
      return { zehntel, zahl: basis, faktorZehntel, mal };
    }),
  baue: ({ zehntel, zahl: basis, faktorZehntel, mal }) => {
    const klein = zehntel / 10;
    const gross = (2 * zehntel) / 10;
    const faktor = faktorZehntel / 10;
    const doppelt = 2 * basis;
    const ergebnis = (faktorZehntel * mal) / 10;
    return {
      text:
        `Gib das Ergebnis an:\n\n(${gross} · ${zahl(basis)}) + (${faktor} · ${zahl(mal)}) − (${klein} · ${zahl(doppelt)})\n\n` +
        `Wenn du geschickt rechnest, kannst du den Rechenaufwand stark verringern.`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: ergebnis,
          rechnung: `(${gross} * ${basis}) + (${faktor} * ${mal}) - (${klein} * ${doppelt})`,
        },
      ],
      loesungsweg: [
        `Vergleiche das erste und das dritte Produkt: ${gross} ist das Doppelte von ${klein}, und ${zahl(doppelt)} ist das Doppelte von ${zahl(basis)}.`,
        `Deshalb ist ${gross} · ${zahl(basis)} = ${klein} · 2 · ${zahl(basis)} = ${klein} · ${zahl(doppelt)}. Das erste und das dritte Produkt heben sich gegenseitig auf.`,
        `Es bleibt nur das zweite Produkt zu berechnen: ${faktor} · ${zahl(mal)} = ${zahl(ergebnis)}`,
      ],
    };
  },
});

/** Frankenbetrag aus Rappen: «4», aber «2.50». */
const franken = (rappen: number) => (rappen % 100 === 0 ? String(rappen / 100) : (rappen / 100).toFixed(2));

/** Aufgabe 3: zwei Parkhäuser mit Gratisstunden bzw. Grundpreis, vorwärts und rückwärts gerechnet. */
const aufgabe3 = vorlage({
  original: "m-2024-03",
  // Preise in Rappen.
  werte: { gratis: 3, preisZentrum: 250, grund: 4, preisFluss: 120, stunden: 12, budget: 10 },
  ziehe: (z) =>
    z.suche(() => {
      const gratis = z.ganz(2, 4);
      const preisZentrum = z.ganz(150, 450, 10);
      const grund = z.ganz(3, 6);
      const preisFluss = z.ganz(80, 240, 10);
      const stunden = z.ganz(8, 15);
      const budget = z.ganz(8, 20);
      // Stundenpreise mit Rappen wie im Original, der Grundpreis ein ganzer Betrag.
      if (preisZentrum % 100 === 0 || preisFluss % 100 === 0) return null;
      // Zentrum: zuerst gratis, dann teurer. Am Fluss: erste Stunde teuer, dann günstiger.
      if (preisFluss >= preisZentrum) return null;
      if (grund * 100 < preisFluss + 100) return null;
      if (budget <= grund) return null;
      // Das Geld geht in beiden Parkhäusern genau auf.
      const weitereZentrum = (budget * 100) / preisZentrum;
      const weitereFluss = ((budget - grund) * 100) / preisFluss;
      if (!Number.isInteger(weitereZentrum) || !Number.isInteger(weitereFluss)) return null;
      if (weitereZentrum < 2 || weitereFluss < 2) return null;
      if (gratis + weitereZentrum === 1 + weitereFluss) return null;
      // Die geschätzte Dauer soll nicht dieselbe sein wie eine Lösung von b).
      if (stunden === gratis + weitereZentrum || stunden === 1 + weitereFluss) return null;
      const kostenZentrum = (stunden - gratis) * preisZentrum;
      const kostenFluss = grund * 100 + (stunden - 1) * preisFluss;
      if (kostenZentrum === kostenFluss) return null;
      return { gratis, preisZentrum, grund, preisFluss, stunden, budget };
    }),
  baue: ({ gratis, preisZentrum, grund, preisFluss, stunden, budget }) => {
    const zahlendZentrum = stunden - gratis;
    const zahlendFluss = stunden - 1;
    const kostenZentrum = zahlendZentrum * preisZentrum;
    const weiterFluss = zahlendFluss * preisFluss;
    const kostenFluss = weiterFluss + grund * 100;
    const weitereZentrum = (budget * 100) / preisZentrum;
    const rest = budget - grund;
    const weitereFluss = (rest * 100) / preisFluss;
    const pZ = franken(preisZentrum);
    const pF = franken(preisFluss);
    return {
      text:
        `Oliver und Claudia müssen ihr Auto im Parkhaus lassen. Es stehen ihnen zwei Parkhäuser mit unterschiedlichen Preisen zur Auswahl.\n\n` +
        `• Parkhaus Zentrum: Die ersten ${zahlwort(gratis)} Stunden sind gratis, dann ${pZ} Fr. für jede weitere Stunde.\n` +
        `• Parkhaus am Fluss: ${grund} Fr. für die erste Stunde, dann ${pF} Fr. für jede weitere Stunde.`,
      items: [
        {
          id: "a",
          frage: `Oliver schätzt, dass er ${stunden} Stunden parkieren wird. Wie viel müsste er im Parkhaus Zentrum und wie viel im Parkhaus am Fluss bezahlen?`,
          format: "mehrere_zahlen",
          felder: ["Parkhaus Zentrum (Fr.)", "Parkhaus am Fluss (Fr.)"],
          loesung: [kostenZentrum / 100, kostenFluss / 100],
          rechnung: [`(${stunden} - ${gratis}) * ${pZ}`, `${grund} + (${stunden} - 1) * ${pF}`],
        },
        {
          id: "b",
          frage: `Claudia hat ${budget} Fr. zur Verfügung. Wie lange könnte sie dafür maximal im Parkhaus Zentrum parkieren? Wie lange könnte sie dafür maximal im Parkhaus am Fluss parkieren?`,
          format: "mehrere_zahlen",
          felder: ["Parkhaus Zentrum (h)", "Parkhaus am Fluss (h)"],
          loesung: [gratis + weitereZentrum, 1 + weitereFluss],
          rechnung: [`${gratis} + ${budget} / ${pZ}`, `1 + (${budget} - ${grund}) / ${pF}`],
        },
      ],
      loesungsweg: [
        `a) Überlege für jedes Parkhaus, wie viele Stunden zum Preis «für jede weitere Stunde» zählen. Zentrum: ${stunden} h − ${gratis} h = ${zahlendZentrum} h. Am Fluss: ${stunden} h − 1 h = ${zahlendFluss} h.`,
        `a) Zentrum: ${zahlendZentrum} · ${pZ} Fr. = ${franken(kostenZentrum)} Fr.`,
        `a) Am Fluss: ${zahlendFluss} · ${pF} Fr. = ${franken(weiterFluss)} Fr. Dazu kommen ${grund} Fr. für die erste Stunde: ${franken(weiterFluss)} Fr. + ${grund} Fr. = ${franken(kostenFluss)} Fr.`,
        `b) Zentrum: Mit ${budget} Fr. kann Claudia ${budget} Fr. : ${pZ} Fr. = ${weitereZentrum} weitere Stunden bezahlen.`,
        `b) Dazu kommen die ${zahlwort(gratis)} Gratisstunden: ${weitereZentrum} h + ${gratis} h = ${gratis + weitereZentrum} h im Parkhaus Zentrum.`,
        `b) Am Fluss: Nach der ersten Stunde bleiben ${budget} Fr. − ${grund} Fr. = ${rest} Fr. Das reicht für ${rest} Fr. : ${pF} Fr. = ${weitereFluss} weitere Stunden, also ${weitereFluss} h + 1 h = ${1 + weitereFluss} h.`,
      ],
    };
  },
});

const ORDNUNG = ["ersten", "zweiten", "dritten", "vierten", "fünften"];

/** «ersten, zweiten und dritten» */
function aufzaehlung(woerter: string[]): string {
  return `${woerter.slice(0, -1).join(", ")} und ${woerter[woerter.length - 1]}`;
}

/** Aufgabe 5: zwei Velos fahren einander entgegen, am letzten Tag fährt nur noch eines. */
const aufgabe5 = vorlage({
  original: "m-2024-05",
  werte: { distanz: 870, markus: 22, susanne: 18, tage: 3, stunden: 6 },
  ziehe: (z) =>
    z.suche(() => {
      // Mit nur zwei Tagen bliebe für den letzten Tag eine unmögliche Strecke.
      const tage = z.ganz(3, 4);
      const stunden = z.ganz(4, 7);
      // Der Lösungsweg rechnet mit ganzen Kilometern in 10 Minuten.
      const susanne = z.aus([12, 18, 24]);
      const markus = z.ganz(14, 26);
      const distanz = z.ganz(800, 950, 10);
      if (markus === susanne || Math.abs(markus - susanne) > 6) return null;
      // Tagesetappen, die eine Velotour hergibt (im Original höchstens 132 km).
      if (stunden * Math.max(markus, susanne) > 160) return null;
      const rest = distanz - tage * stunden * (markus + susanne);
      const proZehnMinuten = susanne / 6;
      if (rest <= 0 || rest % proZehnMinuten !== 0) return null;
      // Stunden und Minuten sollen beide vorkommen.
      if (rest % susanne === 0) return null;
      const minuten = (rest / proZehnMinuten) * 10;
      // Eine lange, aber mögliche Tagesetappe (im Original 150 km in 8 h 20 min).
      if (minuten < 120 || minuten > 540 || rest > 180) return null;
      return { distanz, markus, susanne, tage, stunden };
    }),
  baue: ({ distanz, markus, susanne, tage, stunden }) => {
    const wegMarkus = tage * stunden * markus;
    const wegSusanne = tage * stunden * susanne;
    const zusammen = wegMarkus + wegSusanne;
    const rest = distanz - zusammen;
    const proZehnMinuten = susanne / 6;
    const schritte = rest / proZehnMinuten;
    const minuten = schritte * 10;
    const letzter = ORDNUNG[tage];
    return {
      text:
        `Susanne und Markus fahren einander mit dem Fahrrad entgegen. Markus startet in Zürich und Susanne im ${distanz} km entfernten Berlin. ` +
        `Markus fährt mit durchschnittlich ${markus} km/h und Susanne mit durchschnittlich ${susanne} km/h. Sie fahren beide gleichzeitig los.\n\n` +
        `Am ${aufzaehlung(ORDNUNG.slice(0, tage))} Tag fahren beide täglich ${stunden} Stunden. Am ${letzter} Tag ist Markus krank und kann nicht weiterfahren. ` +
        `Wie lange muss Susanne am ${letzter} Tag fahren, bis sie beim kranken Markus ankommt? Gib das Resultat in Stunden und Minuten an.`,
      items: [
        {
          id: "a",
          format: "zwei_einheiten",
          loesung: {
            gross: { wert: Math.floor(minuten / 60), einheit: "h" },
            klein: { wert: minuten % 60, einheit: "min" },
          },
          auchEinzeln: true,
          rechnung: `(${distanz} - ${tage} * ${stunden} * (${markus} + ${susanne})) / ${susanne} * 60`,
        },
      ],
      loesungsweg: [
        `In den ersten ${zahlwort(tage)} Tagen fährt Markus ${tage} · ${stunden} h · ${markus} km/h = ${wegMarkus} km und Susanne ${tage} · ${stunden} h · ${susanne} km/h = ${wegSusanne} km.`,
        `Zusammen legen sie ${wegMarkus} km + ${wegSusanne} km = ${zusammen} km zurück.`,
        `Susanne muss am ${letzter} Tag also noch ${distanz} km − ${zusammen} km = ${rest} km fahren.`,
        `Susanne legt in 1 Stunde ${susanne} km zurück, also in 10 Minuten ${proZehnMinuten} km. Für ${rest} km braucht sie ${schritte} · 10 min = ${minuten} min.`,
        `${minuten} min = ${Math.floor(minuten / 60)} h ${minuten % 60} min`,
      ],
    };
  },
});

/** «800 g», «2 kg 400 g», «96 kg» */
function gewicht(gramm: number): string {
  if (gramm < 1000) return `${gramm} g`;
  const kg = Math.floor(gramm / 1000);
  const g = gramm % 1000;
  return g === 0 ? `${kg} kg` : `${kg} kg ${g} g`;
}

/** «ein Sechstel»: die Bruchteile, die der Lösungsweg von b) beim Namen nennt. */
const TEIL: Record<number, string> = {
  3: "Drittel",
  4: "Viertel",
  5: "Fünftel",
  6: "Sechstel",
  8: "Achtel",
  9: "Neuntel",
  10: "Zehntel",
  12: "Zwölftel",
};

/**
 * Aufgabe 8: In jeder Spalte sind drei Wertepaare proportional, eines nicht. Wie im
 * Original ist es in a) das dritte und in b) das erste; der Lösungsweg argumentiert so.
 */
const aufgabe8 = vorlage({
  original: "m-2024-08",
  werte: {
    // a) Zehnteldeziliter und Gramm der ersten Zeile, die Faktoren von Zeile zu Zeile,
    // der falsche Wert der dritten Zeile in Gramm.
    a: { zehntelDl: 16, gramm: 800, mal: [3, 5, 8] as [number, number, number], falsch: 12500 },
    // b) Sekunden der ersten Zeile, Minuten der übrigen Zeilen, Kilometer pro Minute,
    // der falsche Wert der ersten Zeile in Kilometern.
    b: { sekunden: 40, minuten: [4, 15, 120] as [number, number, number], proMinute: 300, falsch: 120 },
  },
  ziehe: (z) => {
    // Ab dem 3-Fachen: «das 2-Fache» hiesse im Lösungsweg «das Doppelte». Der erste Faktor
    // wird vorweg gezogen, sonst käme fast nur das 4-Fache vor (es lässt mehr Gewichte zu).
    const f1 = z.aus([3, 4]);
    const a = z.suche(() => {
      const zehntelDl = z.ganz(11, 29);
      const gramm = z.ganz(250, 950, 50);
      const mal: [number, number, number] = [f1, z.ganz(3, 6), z.ganz(3, 9)];
      const [, f2, f3] = mal;
      if (f1 === f2 || f2 === f3) return null;
      // Zeilen 1 und 2 in dl mit einer Nachkommastelle, Zeilen 3 und 4 in l mit einer Nachkommastelle.
      const zweite = zehntelDl * f1;
      if (zehntelDl % 10 === 0 || zweite % 10 === 0 || zweite >= 100) return null;
      const dritte = zweite * f2;
      if (dritte % 10 !== 0 || dritte % 100 === 0 || dritte < 100) return null;
      const vierte = dritte * f3;
      if (vierte % 100 === 0 || vierte >= 10000) return null;
      // Gewichte: zuerst Gramm, dann Kilogramm und Gramm, dann ganze Kilogramm.
      const g2 = gramm * f1;
      if (g2 < 1000 || g2 % 1000 === 0) return null;
      const g3 = g2 * f2;
      if (g3 % 1000 !== 0) return null;
      const falsch = g3 + z.aus([-500, -400, -300, -250, -200, 200, 250, 300, 400, 500]);
      if (falsch <= g2) return null;
      return { zehntelDl, gramm, mal, falsch };
    });
    const b = z.suche(() => {
      const sekunden = z.aus([12, 15, 20, 24, 30, 36, 40, 45, 48, 50]);
      const zweite = z.ganz(2, 10);
      const teil = (zweite * 60) / sekunden;
      if (TEIL[teil] === undefined) return null;
      const vierte = zweite * z.aus([10, 15, 20, 25, 30, 40, 50]);
      if (vierte > 240) return null;
      const dritte = z.ganz(zweite + 2, Math.min(vierte - 5, 90));
      const proMinute = z.aus([60, 90, 120, 150, 180, 240, 300, 360, 420, 480, 540, 600]);
      const richtig = (proMinute * sekunden) / 60;
      if (richtig % 10 !== 0 || richtig < 50) return null;
      const falsch = z.ganz(Math.ceil(richtig / 20) * 10, Math.floor((richtig * 1.5) / 10) * 10, 10);
      if (Math.abs(falsch - richtig) < richtig / 10) return null;
      // Der falsche Wert soll nicht zufällig einer der anderen Zeilen gleichen.
      if ([zweite, dritte, vierte].some((minuten) => minuten * proMinute === falsch)) return null;
      const minuten: [number, number, number] = [zweite, dritte, vierte];
      return { sekunden, minuten, proMinute, falsch };
    });
    return { a, b };
  },
  baue: ({ a, b }) => {
    // Spalte a)
    const [f1, f2, f3] = a.mal;
    const dl1 = a.zehntelDl / 10;
    const dl2 = (a.zehntelDl * f1) / 10;
    const dl3 = (a.zehntelDl * f1 * f2) / 10;
    const l3 = (a.zehntelDl * f1 * f2) / 100;
    const l4 = (a.zehntelDl * f1 * f2 * f3) / 100;
    const g1 = a.gramm;
    const g2 = g1 * f1;
    const g3 = g2 * f2;
    const g4 = g3 * f3;
    const zeilenA = [
      `${dl1} dl — ${gewicht(g1)}`,
      `${dl2} dl — ${gewicht(g2)}`,
      `${l3} l — ${gewicht(a.falsch)}`,
      `${l4} l — ${gewicht(g4)}`,
    ];

    // Spalte b)
    const [m2, m3, m4] = b.minuten;
    const km2 = m2 * b.proMinute;
    const km3 = m3 * b.proMinute;
    const km4 = m4 * b.proMinute;
    const teil = (m2 * 60) / b.sekunden;
    const vielfach = m4 / m2;
    const km1 = km2 / teil;
    const zeilenB = [
      `${b.sekunden} s — ${zahl(b.falsch)} km`,
      `${m2} min — ${zahl(km2)} km`,
      `${m3} min — ${zahl(km3)} km`,
      `${m4} min — ${zahl(km4)} km`,
    ];

    return {
      text:
        `Welches Wertepaar ist zu den anderen drei Wertepaaren **nicht** proportional?\n\n` +
        `Verändere anschliessend von diesem Wertepaar den Wert auf der rechten Seite so, dass auch dieses Wertepaar proportional zu den anderen drei Wertepaaren ist.`,
      tabelle: [["a)", "b)"], ...zeilenA.map((zeile, i) => [zeile, zeilenB[i] as string])],
      items: [
        {
          id: "a1",
          frage: "Welches Wertepaar in Spalte a) ist nicht proportional?",
          format: "auswahl",
          optionen: zeilenA,
          loesung: 2,
        },
        {
          id: "a2",
          frage: "Wie muss der Wert auf der rechten Seite dieses Wertepaars in Spalte a) lauten?",
          format: "groesse",
          loesung: { wert: g3 / 1000, einheit: "kg" },
          rechnung: `${l3} * 10 / ${dl1} * ${g1} / 1000`,
        },
        {
          id: "b1",
          frage: "Welches Wertepaar in Spalte b) ist nicht proportional?",
          format: "auswahl",
          optionen: zeilenB,
          loesung: 0,
        },
        {
          id: "b2",
          frage: "Wie muss der Wert auf der rechten Seite dieses Wertepaars in Spalte b) lauten?",
          format: "groesse",
          loesung: { wert: km1, einheit: "km" },
          rechnung: `${km2} * ${b.sekunden} / (${m2} * 60)`,
        },
      ],
      loesungsweg: [
        `a1) Vergleiche die Zeilen miteinander. Von der ersten zur zweiten Zeile, von ${dl1} dl zu ${dl2} dl, ist es das ${f1}-Fache. Das passt: ${f1} · ${gewicht(g1)} = ${zahl(g2)} g = ${gewicht(g2)}.`,
        `a1) Von der zweiten zur dritten Zeile, von ${dl2} dl zu ${l3} l = ${dl3} dl, ist es das ${f2}-Fache. Aber ${f2} · ${gewicht(g2)} ergibt nicht ${gewicht(a.falsch)}. Das dritte Wertepaar ist nicht proportional.`,
        `a2) Weil ${dl3} dl das ${f2}-Fache von ${dl2} dl ist, muss auch der Wert rechts das ${f2}-Fache sein.`,
        `a2) ${f2} · ${gewicht(g2)} = ${gewicht(g3)}`,
        `b1) Von der ersten zur zweiten Zeile, von ${b.sekunden} s zu ${m2} min = ${m2 * 60} s, ist es das ${teil}-Fache. Aber ${teil} · ${zahl(b.falsch)} km = ${zahl(teil * b.falsch)} km und nicht ${zahl(km2)} km. Eines der beiden Paare passt nicht.`,
        `b1) Von der zweiten zur vierten Zeile, von ${m2} min zu ${m4} min, ist es das ${vielfach}-Fache. Das passt: ${vielfach} · ${zahl(km2)} km = ${zahl(km4)} km. Also ist das erste Wertepaar nicht proportional.`,
        `b2) ${b.sekunden} s sind ein ${TEIL[teil]} von ${m2} min. Der Wert rechts muss also ein ${TEIL[teil]} von ${zahl(km2)} km sein.`,
        `b2) ${zahl(km2)} km : ${teil} = ${zahl(km1)} km`,
      ],
    };
  },
});

/**
 * Vorlagen zu den Mathematikaufgaben der Prüfung 2024.
 *
 * Einzelstücke bleiben:
 * - m-2024-04: Das Bild zeigt das Punktmuster und den Zahlenstrahl mit seinen Brüchen und Strichen.
 * - m-2024-06: Alle Masse der beiden Gärten stehen im Bild.
 * - m-2024-09: Die Zahlenmauern stehen im Bild, und b) lebt von der Ziffernbedingung.
 */
export const VORLAGEN_2024: Vorlage[] = [aufgabe1, aufgabe3, aufgabe5, aufgabe8];
