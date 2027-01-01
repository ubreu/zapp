import type { Aufgabe, Fortschritt } from "../modell/typen";
import { istFaellig } from "./leitner";
import type { Uebung } from "./uebungen";

/** Die vier Stellen einer Tageseinheit (Spezifikation, Abschnitt 5). */
const STELLEN: Uebung["art"][] = ["pruefung", "kurz", "set", "set"];
const MAX_WIEDERHOLUNGEN = 2;

export type Tagesplan = {
  /** IDs der Übungen in der Reihenfolge des Tages. */
  plan: string[];
  /** Welche davon fällige Wiederholungen sind. */
  wiederholungen: string[];
};

/** Streut die IDs gleichmässig, damit bei Gleichstand die Jahrgänge gemischt kommen. */
function streuwert(text: string): number {
  let wert = 2166136261;
  for (let i = 0; i < text.length; i++) {
    wert = Math.imul(wert ^ text.charCodeAt(i), 16777619);
  }
  return wert >>> 0;
}

/**
 * In welcher Runde eine Aufgabe neu drankommt: zuerst die Originale aus den Prüfungen,
 * dann von jeder Vorlage die erste Variante, dann die zweite. So liegen zwischen zwei
 * Fassungen derselben Aufgabe möglichst viele andere. Der Zusatzpool folgt auf die Originale.
 */
export function runde(aufgabe: Aufgabe): number {
  if (aufgabe.quelle.art === "original") return 0;
  const nummer = /-v(\d+)$/.exec(aufgabe.id)?.[1];
  return nummer === undefined ? 1 : Number(nummer);
}

/** Die Übungen, die heute in Frage kommen, in der Reihenfolge ihrer Dringlichkeit. */
function vorrat(uebungen: Uebung[], fortschritt: Fortschritt, heute: string) {
  const stand = (uebung: Uebung) => fortschritt.aufgaben[uebung.id];
  const frei = uebungen.filter(
    (uebung) => !stand(uebung)?.versuche.some((versuch) => versuch.datum === heute),
  );

  const geuebtProThema = new Map<string, number>();
  for (const uebung of uebungen) {
    if (!stand(uebung)) continue;
    const thema = uebung.aufgabe.thema;
    geuebtProThema.set(thema, (geuebtProThema.get(thema) ?? 0) + 1);
  }

  const nachFaelligkeit = (a: Uebung, b: Uebung) =>
    (stand(a)?.faelligAm ?? "").localeCompare(stand(b)?.faelligAm ?? "") ||
    (stand(a)?.fach ?? 0) - (stand(b)?.fach ?? 0) ||
    streuwert(a.id) - streuwert(b.id);

  // Für alle fälligen Aufgaben reicht der Platz im Tag nicht. Darum kommt zuerst, was am
  // wenigsten sitzt: Eine falsch gelöste Aufgabe wartet nicht hinter allen älteren.
  const nachFach = (a: Uebung, b: Uebung) =>
    (stand(a)?.fach ?? 0) - (stand(b)?.fach ?? 0) || nachFaelligkeit(a, b);

  const faellig = frei
    .filter((uebung) => {
      const eigener = stand(uebung);
      return eigener !== undefined && istFaellig(eigener, heute);
    })
    .sort(nachFach);

  const neu = frei
    .filter((uebung) => !stand(uebung))
    .sort(
      (a, b) =>
        runde(a.aufgabe) - runde(b.aufgabe) ||
        a.aufgabe.schwierigkeit - b.aufgabe.schwierigkeit ||
        (geuebtProThema.get(a.aufgabe.thema) ?? 0) - (geuebtProThema.get(b.aufgabe.thema) ?? 0) ||
        streuwert(a.id) - streuwert(b.id),
    );

  const spaeter = frei
    .filter((uebung) => {
      const eigener = stand(uebung);
      return eigener !== undefined && !istFaellig(eigener, heute);
    })
    .sort(nachFaelligkeit);

  return { faellig, neu, spaeter };
}

/**
 * Stellt die Tageseinheit zusammen: höchstens zwei fällige Wiederholungen, zuerst aus dem
 * tiefsten Fach, der Rest neue Aufgaben, zuerst die Originale und dann die Varianten, je in
 * aufsteigender Schwierigkeit. Die Mathe-Aufgaben stammen aus verschiedenen
 * Themen, die Deutsch-Sets aus verschiedenen Typen. Reicht der Pool dafür nicht, werden
 * die Regeln schrittweise gelockert, damit der Tag trotzdem vier Aufgaben hat.
 */
export function planeTag(uebungen: Uebung[], fortschritt: Fortschritt, heute: string): Tagesplan {
  const { faellig, neu, spaeter } = vorrat(uebungen, fortschritt, heute);
  const stellen: (Uebung | undefined)[] = STELLEN.map(() => undefined);

  const verplant = (uebung: Uebung) => stellen.includes(uebung);
  const themaBelegt = (uebung: Uebung) =>
    stellen.some(
      (andere) =>
        andere?.aufgabe.fach === uebung.aufgabe.fach && andere.aufgabe.thema === uebung.aufgabe.thema,
    );

  type Strenge = "art-und-thema" | "art" | "fach";
  const passt = (uebung: Uebung, stelle: number, strenge: Strenge): boolean => {
    if (verplant(uebung)) return false;
    const art = STELLEN[stelle];
    if (strenge === "fach") return (art === "set") === (uebung.art === "set");
    if (uebung.art !== art) return false;
    return strenge === "art" || !themaBelegt(uebung);
  };
  const freieStelle = (uebung: Uebung, strenge: Strenge): number =>
    stellen.findIndex((belegt, stelle) => belegt === undefined && passt(uebung, stelle, strenge));

  let wiederholungen = 0;
  for (const uebung of faellig) {
    if (wiederholungen === MAX_WIEDERHOLUNGEN) break;
    const stelle = freieStelle(uebung, "art-und-thema");
    if (stelle < 0) continue;
    stellen[stelle] = uebung;
    wiederholungen += 1;
  }

  const rest = [...neu, ...faellig, ...spaeter];
  for (const strenge of ["art-und-thema", "art", "fach"] as const) {
    for (let stelle = 0; stelle < stellen.length; stelle++) {
      stellen[stelle] ??= rest.find((uebung) => passt(uebung, stelle, strenge));
    }
  }

  const geplant = stellen.filter((uebung) => uebung !== undefined);
  return {
    plan: geplant.map((uebung) => uebung.id),
    wiederholungen: geplant.filter((uebung) => faellig.includes(uebung)).map((u) => u.id),
  };
}

/** Wechsel der Arten bei "Weiter üben", damit Mathe und Deutsch gemischt kommen. */
const ZUSATZ_FOLGE: Uebung["art"][] = ["set", "kurz", "set", "pruefung"];

/**
 * Eine weitere Aufgabe für "Weiter üben": zuerst fällige Wiederholungen (tiefstes Fach
 * voran), dann neue Aufgaben,
 * dann was als Nächstes fällig wird. `anzahlBisher` zählt die Zusatzaufgaben von heute.
 */
export function waehleZusatz(
  uebungen: Uebung[],
  fortschritt: Fortschritt,
  heute: string,
  anzahlBisher = 0,
): Uebung | null {
  const { faellig, neu, spaeter } = vorrat(uebungen, fortschritt, heute);
  const art = ZUSATZ_FOLGE[anzahlBisher % ZUSATZ_FOLGE.length];
  const vonArt = (liste: Uebung[]) => liste.find((uebung) => uebung.art === art);
  return faellig[0] ?? vonArt(neu) ?? neu[0] ?? vonArt(spaeter) ?? spaeter[0] ?? null;
}
