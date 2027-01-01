import { gemischt, ggT, glatt, istGanz, stellen, tausender, zahlwort } from "../hilfen";
import { type Vorlage, vorlage } from "../vorlage";
import type { Zufall } from "../zufall";

const gross = (wort: string) => wort.charAt(0).toUpperCase() + wort.slice(1);

type Gemischt = { ganze: number; zaehler: number; nenner: number };

const alsText = (zahl: Gemischt) => gemischt(zahl.ganze, zahl.zaehler, zahl.nenner);
const alsRechnung = (zahl: Gemischt) => `(${zahl.ganze} + ${zahl.zaehler}/${zahl.nenner})`;
const alsZahl = (zahl: Gemischt) => glatt(zahl.ganze + zahl.zaehler / zahl.nenner);

/** Ein Zähler, mit dem der Bruch echt und gekürzt ist. */
const zaehlerZu = (z: Zufall, nenner: number) =>
  z.suche(() => {
    const wert = z.ganz(1, nenner - 1);
    return ggT(wert, nenner) === 1 ? wert : null;
  });

/** Nenner, mit denen Stunden in ganze Minuten aufgehen (und die nicht zu leicht sind). */
const NENNER_H = [12, 15, 20, 30];
/** Nenner, mit denen Tonnen in ganze Kilogramm aufgehen. */
const NENNER_T = [8, 20, 25, 40, 50];

/** Aufgabe 1: a) Zeit mit Platzhalter, b) Gewicht in t und kg. */
const aufgabe1 = vorlage({
  original: "m-2013-01",
  werte: {
    stunden: 9,
    minuten: 21,
    durch: 17,
    ziel: { ganze: 2, zaehler: 5, nenner: 12 } as Gemischt,
    gewicht: { ganze: 44, zaehler: 13, nenner: 20 } as Gemischt,
    mal: 14,
    tonnen: 3,
    kilo: 56,
  },
  ziehe: (z) => {
    const a = z.suche(() => {
      const durch = z.aus([13, 14, 16, 17, 18, 19]);
      const quotient = z.ganz(21, 49);
      const total = durch * quotient;
      const stunden = Math.floor(total / 60);
      const minuten = total % 60;
      if (minuten < 1 || stunden < 4) return null;
      const nenner = z.aus(NENNER_H);
      const ziel: Gemischt = { ganze: z.ganz(1, 3), zaehler: zaehlerZu(z, nenner), nenner };
      const zielMin = ziel.ganze * 60 + (ziel.zaehler * 60) / ziel.nenner;
      const luecke = zielMin - quotient;
      if (luecke < 30 || luecke === quotient) return null;
      return { stunden, minuten, durch, ziel };
    });
    const b = z.suche(() => {
      const mal = z.ganz(12, 19);
      const tonnen = z.ganz(2, 5);
      // Zweistellig, damit die Null in «3 t 56 kg = 3'056 kg» bleibt.
      const kilo = z.ganz(11, 99);
      if (kilo % 10 === 0) return null;
      const produkt = mal * (tonnen * 1000 + kilo);
      const nenner = z.aus(NENNER_T);
      const gewicht: Gemischt = {
        ganze: Math.floor(produkt / 1000) + z.ganz(1, 4),
        zaehler: zaehlerZu(z, nenner),
        nenner,
      };
      const rest = gewicht.ganze * 1000 + (gewicht.zaehler * 1000) / nenner - produkt;
      // Beide Einheiten sollen im Ergebnis vorkommen.
      if (rest < 1000 || rest >= 4000 || rest % 1000 === 0) return null;
      return { gewicht, mal, tonnen, kilo };
    });
    return { ...a, ...b };
  },
  baue: ({ stunden, minuten, durch, ziel, gewicht, mal, tonnen, kilo }) => {
    const total = stunden * 60 + minuten;
    const bruchMin = (ziel.zaehler * 60) / ziel.nenner;
    const zielMin = ziel.ganze * 60 + bruchMin;
    const quotient = total / durch;
    const luecke = zielMin - quotient;

    const bruchKg = (gewicht.zaehler * 1000) / gewicht.nenner;
    const gewichtKg = gewicht.ganze * 1000 + bruchKg;
    const einzeln = tonnen * 1000 + kilo;
    const produkt = mal * einzeln;
    const rest = gewichtKg - produkt;
    const t = Math.floor(rest / 1000);
    const kg = rest % 1000;
    return {
      text: "Rechne aus.",
      items: [
        {
          id: "a",
          frage: `Gib die Lösung in Minuten an:\n\n(${stunden} h ${minuten} min : ${durch}) + □ = ${alsText(ziel)} h`,
          format: "zahl",
          loesung: luecke,
          einheit: "min",
          rechnung: `${alsRechnung(ziel)} * 60 - (${stunden} * 60 + ${minuten}) / ${durch}`,
        },
        {
          id: "b",
          frage: `Gib die Lösung in t und kg an:\n\n${alsText(gewicht)} t − (${mal} · ${tonnen} t ${kilo} kg)`,
          format: "zwei_einheiten",
          loesung: { gross: { wert: t, einheit: "t" }, klein: { wert: kg, einheit: "kg" } },
          auchEinzeln: true,
          rechnung: `${alsRechnung(gewicht)} * 1000 - ${mal} * (${tonnen} * 1000 + ${kilo})`,
        },
      ],
      loesungsweg: [
        `a) Wandle in Minuten um: ${stunden} h ${minuten} min = ${total} min. {{bruch ${ziel.zaehler} ${ziel.nenner}}} h sind ${bruchMin} min, also ${alsText(ziel)} h = ${zielMin} min.`,
        `a) ${total} min : ${durch} = ${quotient} min`,
        `a) □ = ${zielMin} min − ${quotient} min = ${luecke} min`,
        `b) Wandle in kg um: {{bruch ${gewicht.zaehler} ${gewicht.nenner}}} t sind ${bruchKg} kg, also ${alsText(gewicht)} t = ${tausender(gewichtKg)} kg. ${tonnen} t ${kilo} kg = ${tausender(einzeln)} kg.`,
        `b) ${mal} · ${tausender(einzeln)} kg = ${tausender(produkt)} kg`,
        `b) ${tausender(gewichtKg)} kg − ${tausender(produkt)} kg = ${tausender(rest)} kg = ${t} t ${kg} kg`,
      ],
    };
  },
});

/** Aufgabe 2: gemischte Zahlen und Dezimalzahlen mit Platzhalter. */
const aufgabe2 = vorlage({
  original: "m-2013-02",
  werte: {
    mal: 3,
    links: { ganze: 51, zaehler: 11, nenner: 25 } as Gemischt,
    rechts: { ganze: 691, zaehler: 5, nenner: 8 } as Gemischt,
    dezimal: 436.375,
    durch: 48,
  },
  ziehe: (z) =>
    z.suche(() => {
      // Rechte Seite: Die Summe ist ganz, der Quotient hat eine Nachkommastelle.
      // Gerader Teiler: der Quotient endet auf .5. Teiler mit 5: er endet auf .2, .4, .6 oder .8.
      const durch = z.aus([24, 28, 32, 35, 36, 44, 45, 48, 52, 56, 64]);
      const quotientZehntel = z.ganz(12, 39) * 10 + (durch % 2 === 0 ? 5 : z.aus([2, 4, 6, 8]));
      const quotient = quotientZehntel / 10;
      const summe = (quotientZehntel * durch) / 10;
      if (summe < 500 || summe > 1900) return null;
      const nennerRechts = z.aus([8, 8, 40]);
      const rechts: Gemischt = {
        ganze: z.ganz(150, 950),
        zaehler: zaehlerZu(z, nennerRechts),
        nenner: nennerRechts,
      };
      const dezimal = glatt(summe - alsZahl(rechts));
      if (dezimal < 110 || dezimal > 990 || stellen(dezimal) !== 3) return null;

      // Linke Seite: zwei Nachkommastellen, auch nach dem Malrechnen.
      const mal = z.aus([3, 4, 6, 7, 8]);
      const nennerLinks = z.aus([20, 25, 50]);
      const links: Gemischt = {
        ganze: z.ganz(21, 89),
        zaehler: zaehlerZu(z, nennerLinks),
        nenner: nennerLinks,
      };
      const produkt = glatt(mal * alsZahl(links));
      const luecke = glatt(produkt - quotient);
      if (stellen(alsZahl(links)) !== 2 || stellen(produkt) !== 2 || stellen(luecke) !== 2) return null;
      if (luecke < 20 || produkt > 400) return null;
      return { mal, links, rechts, dezimal, durch };
    }),
  baue: ({ mal, links, rechts, dezimal, durch }) => {
    const rechtsZahl = alsZahl(rechts);
    const summe = glatt(rechtsZahl + dezimal);
    const quotient = glatt(summe / durch);
    const linksZahl = alsZahl(links);
    const produkt = glatt(mal * linksZahl);
    const luecke = glatt(produkt - quotient);
    return {
      text: `Gib die Lösung als Dezimalzahl an:\n\n(${mal} · ${alsText(links)}) − □ = (${alsText(rechts)} + ${dezimal}) : ${durch}`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: luecke,
          rechnung: `${mal} * ${alsRechnung(links)} - (${alsRechnung(rechts)} + ${dezimal}) / ${durch}`,
        },
      ],
      loesungsweg: [
        `Rechne zuerst die rechte Seite aus: ${alsText(rechts)} = ${rechtsZahl}, also ${rechtsZahl} + ${dezimal} = ${tausender(summe)}.`,
        `${tausender(summe)} : ${durch} = ${quotient}`,
        `Linke Seite: ${alsText(links)} = ${linksZahl}, also ${mal} · ${linksZahl} = ${produkt}.`,
        `Jetzt steht da: ${produkt} − □ = ${quotient}`,
        `□ = ${produkt} − ${quotient} = ${luecke}`,
      ],
    };
  },
});

/** Aufgabe 3: Hochzeitsstrauss, Rosen werden bei gleichem Preis durch Lilien ersetzt. */
const aufgabe3 = vorlage({
  original: "m-2013-03",
  werte: { preis: 184, rosenWeg: 3, lilienDazu: 2, lilien: 6, rose: 8 },
  ziehe: (z) =>
    z.suche(() => {
      const rose = z.ganz(4, 10);
      const lilienDazu = z.ganz(2, 4);
      const rosenWeg = z.ganz(lilienDazu + 1, 6);
      if (ggT(rosenWeg, lilienDazu) !== 1) return null;
      const lilie = (rosenWeg * rose) / lilienDazu;
      if (!istGanz(lilie) || lilie > 20) return null;
      // Vor dem Tausch waren schon mindestens zwei Lilien im Strauss.
      const lilien = z.ganz(lilienDazu + 2, 12);
      const rosen = z.ganz(8, 24);
      if (rosen === lilien) return null;
      const preis = lilien * lilie + rosen * rose;
      if (preis < 100 || preis > 320) return null;
      return { preis, rosenWeg, lilienDazu, lilien, rose };
    }),
  baue: ({ preis, rosenWeg, lilienDazu, lilien, rose }) => {
    const tausch = rosenWeg * rose;
    const lilie = tausch / lilienDazu;
    const fuerLilien = lilien * lilie;
    const fuerRosen = preis - fuerLilien;
    const rosen = fuerRosen / rose;
    return {
      text:
        `Ein Hochzeitsstrauss mit Lilien und Rosen ohne Dornen kostet ${preis} Fr. ` +
        `Plötzlich bemerkt der Florist, dass ${zahlwort(rosenWeg)} Rosen dennoch Dornen haben und deshalb durch ${zahlwort(lilienDazu)} Lilien ersetzt werden müssen. ` +
        `Der Strauss enthält jetzt ${zahlwort(lilien)} Lilien. Der Preis des Strausses bleibt gleich. ` +
        `Eine Rose kostet ${rose}.- Fr. Wie viele Rosen enthält der Strauss am Schluss?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: rosen,
          einheit: "Rosen",
          rechnung: `(${preis} - ${lilien} * (${rosenWeg} * ${rose} / ${lilienDazu})) / ${rose}`,
        },
      ],
      loesungsweg: [
        `Der Preis bleibt gleich, also kosten ${zahlwort(lilienDazu)} Lilien gleich viel wie ${zahlwort(rosenWeg)} Rosen: ${rosenWeg} · ${rose} Fr. = ${tausch} Fr.`,
        `Eine Lilie kostet ${tausch} Fr. : ${lilienDazu} = ${lilie} Fr.`,
        `Am Schluss sind es ${zahlwort(lilien)} Lilien: ${lilien} · ${lilie} Fr. = ${fuerLilien} Fr.`,
        `Für die Rosen bleiben ${preis} Fr. − ${fuerLilien} Fr. = ${fuerRosen} Fr.`,
        `${fuerRosen} Fr. : ${rose} Fr. = ${rosen}. Der Strauss enthält am Schluss ${rosen} Rosen.`,
      ],
    };
  },
});

const SO_LANG: Record<number, string> = { 2: "doppelt", 3: "dreimal" };

/** Aufgabe 4: Dreieck, Quadrat und Rechteck mit gleichem Umfang. */
const aufgabe4 = vorlage({
  original: "m-2013-04",
  // `zehntel` ist der Umfang einer Figur in Millimetern.
  werte: { faktor: 2, zehntel: 288 },
  ziehe: (z) =>
    z.suche(() => {
      const faktor = z.aus([2, 2, 3]);
      // Der Umfang geht durch 3, 4 und die Anzahl Breiten auf, je mit einer Nachkommastelle.
      const schritt = faktor === 2 ? 12 : 24;
      const zehntel = z.ganz(13, 60) * schritt;
      if (zehntel % 5 === 0 || zehntel < 150 || zehntel > 600) return null;
      return { faktor, zehntel };
    }),
  baue: ({ faktor, zehntel }) => {
    const breiten = 2 * faktor + 2;
    const umfang = zehntel / 10;
    const alle = glatt(3 * umfang);
    const dreieck = glatt(umfang / 3);
    const quadrat = glatt(umfang / 4);
    const breite = glatt(umfang / breiten);
    const strecke = glatt(dreieck + quadrat + breite);
    return {
      text:
        `Gegeben sind drei Figuren mit jeweils gleichem Umfang: ein gleichseitiges Dreieck, ein Quadrat und ein Rechteck. ` +
        `Beim Rechteck ist die Länge ${SO_LANG[faktor]} so lang wie die Breite. Der Umfang aller Figuren zusammen ist ${alle} cm. ` +
        `Wie lang ist eine Strecke, die aus einer Dreiecksseite, einer Quadratseite und einer Breite des Rechtecks gebildet wird?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: strecke, einheit: "cm" },
          rechnung: `${alle} / 3 / 3 + ${alle} / 3 / 4 + ${alle} / 3 / (${faktor} + 1 + ${faktor} + 1)`,
        },
      ],
      loesungsweg: [
        `Alle drei Figuren haben den gleichen Umfang: ${alle} cm : 3 = ${umfang} cm`,
        `Dreiecksseite: ${umfang} cm : 3 = ${dreieck} cm`,
        `Quadratseite: ${umfang} cm : 4 = ${quadrat} cm`,
        `Rechteck: Die Länge ist so lang wie ${zahlwort(faktor)} Breiten, der Umfang besteht also aus ${breiten} Breiten. Breite: ${umfang} cm : ${breiten} = ${breite} cm`,
        `Strecke: ${dreieck} cm + ${quadrat} cm + ${breite} cm = ${strecke} cm`,
      ],
    };
  },
});

const TEILE: Record<string, number> = { A: 8, B: 4, C: 2 };
const franken = (rappen: number) => (rappen / 100).toFixed(2);

/** Aufgabe 5: Sparschwein, jedes ältere Kind erhält so viel wie alle jüngeren zusammen. */
const aufgabe5 = vorlage({
  original: "m-2013-05",
  // `teil` in Rappen: was ein Zwilling bekommt.
  werte: { teil: 4135, kind: "B" },
  ziehe: (z) =>
    z.suche(() => {
      const teil = z.ganz(2005, 5995, 5);
      if (teil % 100 === 0) return null;
      return { teil, kind: z.aus(["A", "B", "B", "C"]) };
    }),
  baue: ({ teil, kind }) => {
    const teile = TEILE[kind] ?? 4;
    const inhalt = 16 * teil;
    const betrag = teile * teil;
    return {
      text:
        `Eine Familie hat fünf Kinder. A ist das älteste Kind, dann kommt B, dann C und schliesslich kommen die Zwillinge D und E. ` +
        `Diese fünf Kinder schlachten das Sparschweinchen, das ${franken(inhalt)} Fr. enthält. Die beiden Zwillinge bekommen gleich viel Geld. ` +
        `Jedes der Kinder A, B und C erhält jeweils gleich viel Geld wie alle jüngeren Kinder zusammen.\n\nWie viel bekommt ${kind}?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: betrag / 100, einheit: "Fr." },
          rechnung: `${franken(inhalt)} / (8 + 4 + 2 + 1 + 1) * ${teile}`,
        },
      ],
      loesungsweg: [
        `Rechne mit Teilen: D und E erhalten je 1 Teil.`,
        `C erhält so viel wie D und E zusammen: 1 + 1 = 2 Teile.`,
        `B erhält so viel wie C, D und E zusammen: 2 + 1 + 1 = 4 Teile. A erhält so viel wie B, C, D und E zusammen: 4 + 2 + 1 + 1 = 8 Teile.`,
        `Zusammen sind es 8 + 4 + 2 + 1 + 1 = 16 Teile. Ein Teil: ${franken(inhalt)} Fr. : 16 = ${franken(teil)} Fr.`,
        `${kind} bekommt ${teile} · ${franken(teil)} Fr. = ${franken(betrag)} Fr.`,
      ],
    };
  },
});

/** Schüler und Bauern, die gleich viel leisten: teilerfremd, ein Schüler schafft mindestens die Hälfte. */
const LEISTUNG: [schueler: number, bauern: number][] = [
  [3, 2], [4, 3], [5, 3], [5, 4], [6, 5], [7, 4], [7, 5], [7, 6], [8, 5], [8, 7], [9, 5], [9, 7], [9, 8],
];

/** Aufgabe 6: Kirschenernte, Schüler helfen einige Tage mit. */
const aufgabe6 = vorlage({
  original: "m-2013-06",
  werte: { bauern: 15, tage: 20, schueler: 14, hilfe: 9, jeSchueler: 7, jeBauern: 5 },
  ziehe: (z) =>
    z.suche(() => {
      const bauern = z.ganz(13, 30);
      const tage = z.ganz(14, 28);
      const [jeSchueler, jeBauern] = z.aus(LEISTUNG);
      const schueler = jeSchueler * z.ganz(2, 6);
      if (schueler < 13 || schueler > 30 || schueler === bauern) return null;
      const hilfe = z.ganz(3, 12);
      const wieBauern = (schueler / jeSchueler) * jeBauern;
      const rest = bauern * tage - hilfe * (bauern + wieBauern);
      const restTage = rest / bauern;
      if (!istGanz(restTage) || restTage < 2) return null;
      return { bauern, tage, schueler, hilfe, jeSchueler, jeBauern };
    }),
  baue: ({ bauern, tage, schueler, hilfe, jeSchueler, jeBauern }) => {
    const ernte = bauern * tage;
    const wieBauern = (schueler / jeSchueler) * jeBauern;
    const zusammen = bauern + wieBauern;
    const geleistet = hilfe * zusammen;
    const rest = ernte - geleistet;
    const restTage = rest / bauern;
    const dauer = hilfe + restTage;
    return {
      text:
        `Für die Kirschenernte würden ${bauern} Bauern ${tage} Tage benötigen. ` +
        `Da die Bauern eine Regenperiode befürchten, lassen sie sich von ${schueler} Schülern während ${zahlwort(hilfe)} Tagen in den Sommerferien bei der Ernte helfen. ` +
        `${gross(zahlwort(jeSchueler))} Schüler pflücken gleich viele Kirschen wie ${zahlwort(jeBauern)} Bauern in derselben Zeit. ` +
        `Wie viele Tage dauert die gesamte Kirschenernte nun?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: dauer,
          einheit: "Tage",
          rechnung: `${hilfe} + (${bauern} * ${tage} - ${hilfe} * (${bauern} + ${schueler} / ${jeSchueler} * ${jeBauern})) / ${bauern}`,
        },
      ],
      loesungsweg: [
        `Die ganze Ernte: ${bauern} Bauern · ${tage} Tage = ${ernte} Tagesarbeiten eines Bauern.`,
        `${gross(zahlwort(jeSchueler))} Schüler leisten so viel wie ${zahlwort(jeBauern)} Bauern, ${schueler} Schüler also so viel wie ${wieBauern} Bauern.`,
        `An den ${zahlwort(hilfe)} Tagen arbeiten ${bauern} Bauern und ${schueler} Schüler, das ist so viel wie ${zusammen} Bauern: ${hilfe} · ${zusammen} = ${geleistet} Tagesarbeiten.`,
        `Es bleiben ${ernte} − ${geleistet} = ${rest} Tagesarbeiten für die ${bauern} Bauern allein: ${rest} : ${bauern} = ${restTage} Tage.`,
        `Die gesamte Ernte dauert ${hilfe} Tage + ${restTage} Tage = ${dauer} Tage.`,
      ],
    };
  },
});

/** Der Rest der Strecke ist dieser Bruchteil dessen, was das Pferd im Galopp in einer Stunde schafft. */
const BRUCHTEIL: Record<number, string> = {
  5: "ein Fünftel",
  6: "ein Sechstel",
  10: "ein Zehntel",
  12: "ein Zwölftel",
  15: "ein Fünfzehntel",
};

/** Aufgabe 7: Ritt mit Unterbruch, der Rest wird im Galopp aufgeholt. */
const aufgabe7 = vorlage({
  original: "m-2013-07",
  werte: { schrittMin: 18, schritt: 6, trabMin: 8, trab: 15, abwurf: 13, galopp: 25, teil: 10 },
  ziehe: (z) =>
    z.suche(() => {
      // Im Schritt 6 km/h: 0.1 km pro Minute, so bleiben alle Strecken bei einer Nachkommastelle.
      const schritt = 6;
      const trab = z.aus([12, 15]);
      const galopp = z.aus([20, 24, 25, 30]);
      const teil = z.aus([5, 6, 10, 12, 15]);
      const rest = galopp / teil;
      if (stellen(rest) > 1) return null;
      const trabMin = z.ganz(4, 20);
      const trabKm = (trab * trabMin) / 60;
      if (stellen(trabKm) > 1) return null;
      // So viele Minuten Schritt fehlen beim Abwurf noch.
      const fehlt = glatt((rest - trabKm) * 10);
      if (!istGanz(fehlt) || fehlt < 2) return null;
      const abwurf = z.ganz(5, 20);
      const schrittMin = abwurf + fehlt;
      if (schrittMin > 30) return null;
      const unterbruch = fehlt + trabMin - 60 / teil;
      if (unterbruch < 3 || unterbruch > 15) return null;
      // Keine Minutenzahl kommt im Text oder im Lösungsweg doppelt vor.
      if (new Set([schrittMin, trabMin, abwurf, 60 / teil, unterbruch]).size < 5) return null;
      return { schrittMin, schritt, trabMin, trab, abwurf, galopp, teil };
    }),
  baue: ({ schrittMin, schritt, trabMin, trab, abwurf, galopp, teil }) => {
    const schrittKm = glatt((schritt * schrittMin) / 60);
    const trabKm = glatt((trab * trabMin) / 60);
    const geplantKm = glatt(schrittKm + trabKm);
    const geplantMin = schrittMin + trabMin;
    const bisAbwurf = glatt((schritt * abwurf) / 60);
    const rest = glatt(geplantKm - bisAbwurf);
    const galoppMin = 60 / teil;
    const geritten = abwurf + galoppMin;
    const unterbruch = geplantMin - geritten;
    return {
      text:
        `Paula plant mit ihrem Pferd Merlin einen Ritt: Zuerst ${schrittMin} Minuten Schritt (${schritt} km/h) und dann ${trabMin} Minuten Trab (${trab} km/h). ` +
        `Leider wirft der übermütige Merlin Paula nach ${abwurf} Minuten ab. Bis Paula wieder weiterreiten kann, entsteht ein Unterbruch. ` +
        `Um zur geplanten Zeit am Ziel zu sein, reitet Paula den Rest der Strecke im Galopp (${galopp} km/h). Wie lange dauerte der Unterbruch?`,
      items: [
        {
          id: "a",
          format: "groesse",
          loesung: { wert: unterbruch, einheit: "min" },
          rechnung: `${schrittMin} + ${trabMin} - ${abwurf} - (${schrittMin} * ${schritt} / 60 + ${trabMin} * ${trab} / 60 - ${abwurf} * ${schritt} / 60) / ${galopp} * 60`,
        },
      ],
      loesungsweg: [
        `Geplante Strecke: ${schrittMin} min Schritt sind ${schritt} km : 60 · ${schrittMin} = ${schrittKm} km, ${trabMin} min Trab sind ${trab} km : 60 · ${trabMin} = ${trabKm} km. Zusammen ${geplantKm} km in ${schrittMin} min + ${trabMin} min = ${geplantMin} min.`,
        `Bis zum Abwurf nach ${abwurf} min reitet Paula im Schritt: ${schritt} km : 60 · ${abwurf} = ${bisAbwurf} km`,
        `Rest der Strecke: ${geplantKm} km − ${bisAbwurf} km = ${rest} km`,
        `Im Galopp schafft Merlin ${galopp} km in 60 min. ${rest} km sind ${BRUCHTEIL[teil]} davon: 60 min : ${teil} = ${galoppMin} min`,
        `Geritten ist Paula ${abwurf} min + ${galoppMin} min = ${geritten} min. Unterbruch: ${geplantMin} min − ${geritten} min = ${unterbruch} min`,
      ],
    };
  },
});

const NENNERWORT: Record<number, string> = { 5: "Fünftel", 7: "Siebtel", 8: "Achtel", 9: "Neuntel", 10: "Zehntel" };

/** Aufgabe 8: Alpwiese, ein Teil des Futters geht verloren, ein Teil der Schafe geht weg. */
const aufgabe8 = vorlage({
  original: "m-2013-08",
  werte: { schafe: 120, tage: 75, vergangen: 36, nenner: 5, bedeckt: 3, weg: 2 },
  ziehe: (z) =>
    z.suche(() => {
      const nenner = z.aus([5, 5, 7, 8, 9, 10]);
      // Zähler und Rest sind mindestens zwei, damit überall die Mehrzahl stimmt.
      const zaehler = () =>
        z.suche(() => {
          const wert = z.ganz(2, nenner - 2);
          return ggT(wert, nenner) === 1 ? wert : null;
        });
      const bedeckt = zaehler();
      const weg = zaehler();
      if (bedeckt === weg) return null;
      const schafe = z.ganz(6, 30) * 10;
      const tage = z.ganz(50, 120);
      const vergangen = z.ganz(15, tage - 15);
      const uebrig = tage - vergangen;
      const rationen = uebrig * schafe;
      if (schafe % nenner !== 0 || rationen % nenner !== 0) return null;
      const reicht = (uebrig * (nenner - bedeckt)) / (nenner - weg);
      if (!istGanz(reicht) || reicht < 6 || reicht > 60 || reicht === vergangen) return null;
      return { schafe, tage, vergangen, nenner, bedeckt, weg };
    }),
  baue: ({ schafe, tage, vergangen, nenner, bedeckt, weg }) => {
    const wort = NENNERWORT[nenner];
    const uebrig = tage - vergangen;
    const rationen = uebrig * schafe;
    const frei = nenner - bedeckt;
    const rationenFrei = (rationen / nenner) * frei;
    const bleiben = nenner - weg;
    const schafeBleiben = (schafe / nenner) * bleiben;
    const reicht = rationenFrei / schafeBleiben;
    return {
      text:
        `Eine Alpwiese gibt für ${schafe} Schafe während ${tage} Tagen Futter. ` +
        `Nach ${vergangen} Tagen werden wegen eines kurzen aber schweren Unwetters ${zahlwort(bedeckt)} ${wort} der noch nicht abgegrasten Alpwiese mit Geröll bedeckt. ` +
        `Deshalb verlassen ${zahlwort(weg)} ${wort} der Schafe die Alp. Für wie viele Tage haben die auf der Alp verbleibenden Schafe noch Futter?`,
      items: [
        {
          id: "a",
          format: "zahl",
          loesung: reicht,
          einheit: "Tage",
          rechnung: `(${tage} - ${vergangen}) * ${schafe} * (1 - ${bedeckt}/${nenner}) / (${schafe} * (1 - ${weg}/${nenner}))`,
        },
      ],
      loesungsweg: [
        `Nach ${vergangen} Tagen reicht das Futter für ${schafe} Schafe noch ${tage} − ${vergangen} = ${uebrig} Tage. Das sind ${uebrig} · ${schafe} = ${tausender(rationen)} Tagesrationen.`,
        `${gross(zahlwort(bedeckt))} ${wort} davon sind bedeckt, ${zahlwort(frei)} ${wort} bleiben: ${tausender(rationen)} : ${nenner} · ${frei} = ${tausender(rationenFrei)} Tagesrationen.`,
        `${gross(zahlwort(weg))} ${wort} der Schafe gehen weg, ${zahlwort(bleiben)} ${wort} bleiben: ${schafe} : ${nenner} · ${bleiben} = ${schafeBleiben} Schafe.`,
        `${tausender(rationenFrei)} : ${schafeBleiben} = ${reicht}. Die verbleibenden Schafe haben noch für ${reicht} Tage Futter.`,
      ],
    };
  },
});

/** Vorlagen zu den Mathematikaufgaben der Prüfung 2013. */
export const VORLAGEN_2013: Vorlage[] = [
  aufgabe1,
  aufgabe2,
  aufgabe3,
  aufgabe4,
  aufgabe5,
  aufgabe6,
  aufgabe7,
  aufgabe8,
];
