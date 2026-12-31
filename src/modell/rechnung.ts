// Rechnet Ausdrücke wie "(6 + 5/8) * 1000 + 24 * 18.5" exakt mit Brüchen aus.
// Die Validierung prüft damit, ob die erfasste Lösung zu den Zahlen der Aufgabe passt.

/** Gekürzter Bruch mit positivem Nenner. */
export type Bruchzahl = { z: bigint; n: bigint };

function ggT(a: bigint, b: bigint): bigint {
  let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b];
  while (y !== 0n) [x, y] = [y, x % y];
  return x;
}

function bruch(z: bigint, n: bigint): Bruchzahl {
  if (n === 0n) throw new Error("Division durch 0");
  const teiler = ggT(z, n) * (n < 0n ? -1n : 1n);
  return { z: z / teiler, n: n / teiler };
}

function ausDezimal(text: string): Bruchzahl {
  const [ganze = "0", dezimalen = ""] = text.split(".");
  return bruch(BigInt(ganze + dezimalen), 10n ** BigInt(dezimalen.length));
}

export function ausZahl(zahl: number): Bruchzahl {
  const text = String(zahl);
  if (!/^-?\d+(\.\d+)?$/.test(text)) throw new Error(`Keine gewöhnliche Zahl: ${text}`);
  return ausDezimal(text);
}

export function gleicherWert(a: Bruchzahl, b: Bruchzahl): boolean {
  return a.z === b.z && a.n === b.n;
}

/** Ganze Zahl, endliche Dezimalzahl oder sonst gekürzter Bruch. */
export function zeige(wert: Bruchzahl): string {
  if (wert.n === 1n) return String(wert.z);
  for (let stellen = 1; stellen <= 12; stellen += 1) {
    const zehner = 10n ** BigInt(stellen);
    if (zehner % wert.n !== 0n) continue;
    const betrag = String((wert.z < 0n ? -wert.z : wert.z) * (zehner / wert.n));
    const ziffern = betrag.padStart(stellen + 1, "0");
    const vorzeichen = wert.z < 0n ? "-" : "";
    return `${vorzeichen}${ziffern.slice(0, -stellen)}.${ziffern.slice(-stellen)}`;
  }
  return `${wert.z}/${wert.n}`;
}

const ZEICHEN: Record<string, string> = { "·": "*", "×": "*", ":": "/", "÷": "/", "−": "-" };

function zerlege(ausdruck: string): string[] {
  const teile: string[] = [];
  const rest = ausdruck.replace(/[·×:÷−]/g, (zeichen) => ZEICHEN[zeichen] ?? zeichen);
  const muster = /\s*(\d+(?:\.\d+)?|[-+*/()])/y;
  let position = 0;
  while (position < rest.length) {
    muster.lastIndex = position;
    const treffer = muster.exec(rest);
    if (!treffer?.[1]) {
      if (rest.slice(position).trim() === "") break;
      throw new Error(`Unerwartetes Zeichen an Stelle ${position + 1}`);
    }
    teile.push(treffer[1]);
    position = muster.lastIndex;
  }
  return teile;
}

/** Wertet einen Ausdruck mit + − · : und Klammern aus. Wirft bei Fehlern im Ausdruck. */
export function werteAus(ausdruck: string): Bruchzahl {
  const teile = zerlege(ausdruck);
  let stelle = 0;

  const faktor = (): Bruchzahl => {
    const teil = teile[stelle];
    stelle += 1;
    if (teil === undefined) throw new Error("Der Ausdruck ist unvollständig");
    if (teil === "-") {
      const wert = faktor();
      return { z: -wert.z, n: wert.n };
    }
    if (teil === "(") {
      const wert = summe();
      if (teile[stelle] !== ")") throw new Error("Es fehlt eine schliessende Klammer");
      stelle += 1;
      return wert;
    }
    if (/^\d/.test(teil)) return ausDezimal(teil);
    throw new Error(`Unerwartetes Zeichen «${teil}»`);
  };

  const produkt = (): Bruchzahl => {
    let wert = faktor();
    while (teile[stelle] === "*" || teile[stelle] === "/") {
      const mal = teile[stelle] === "*";
      stelle += 1;
      const rechts = faktor();
      wert = mal
        ? bruch(wert.z * rechts.z, wert.n * rechts.n)
        : bruch(wert.z * rechts.n, wert.n * rechts.z);
    }
    return wert;
  };

  const summe = (): Bruchzahl => {
    let wert = produkt();
    while (teile[stelle] === "+" || teile[stelle] === "-") {
      const vorzeichen = teile[stelle] === "+" ? 1n : -1n;
      stelle += 1;
      const rechts = produkt();
      wert = bruch(wert.z * rechts.n + vorzeichen * rechts.z * wert.n, wert.n * rechts.n);
    }
    return wert;
  };

  const ergebnis = summe();
  if (stelle < teile.length) throw new Error(`Unerwartetes Zeichen «${teile[stelle]}»`);
  return ergebnis;
}
