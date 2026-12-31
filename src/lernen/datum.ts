// Tage sind Texte der Form "2027-01-15" in Ortszeit. So lassen sie sich vergleichen,
// sortieren und als Schlüssel speichern.

/** Der erste Tag des Wegs zur Prüfung (Stand der Spezifikation). */
export const ERSTER_TAG = "2026-12-30";
export const PRUEFUNGSTAG = "2027-03-08";

const MS_PRO_TAG = 24 * 60 * 60 * 1000;

function zwei(zahl: number): string {
  return String(zahl).padStart(2, "0");
}

export function tagVon(zeit: Date): string {
  return `${zeit.getFullYear()}-${zwei(zeit.getMonth() + 1)}-${zwei(zeit.getDate())}`;
}

/** Mitternacht des Tages in UTC. Damit rechnet es sich ohne Sommerzeit. */
function zeitpunkt(tag: string): number {
  const [jahr = 0, monat = 1, tagImMonat = 1] = tag.split("-").map(Number);
  return Date.UTC(jahr, monat - 1, tagImMonat);
}

function tagAus(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

export function plusTage(tag: string, anzahl: number): string {
  return tagAus(zeitpunkt(tag) + anzahl * MS_PRO_TAG);
}

export function tageBis(von: string, bis: string): number {
  return Math.round((zeitpunkt(bis) - zeitpunkt(von)) / MS_PRO_TAG);
}

/** 0 für Montag bis 6 für Sonntag. */
export function wochentag(tag: string): number {
  return (new Date(zeitpunkt(tag)).getUTCDay() + 6) % 7;
}

/** Kalenderwoche nach ISO 8601, z.B. "2027-W01". Die Woche gehört zum Jahr ihres Donnerstags. */
export function kalenderwoche(tag: string): string {
  const donnerstag = plusTage(tag, 3 - wochentag(tag));
  const jahr = donnerstag.slice(0, 4);
  const woche = Math.floor(tageBis(`${jahr}-01-01`, donnerstag) / 7) + 1;
  return `${jahr}-W${zwei(woche)}`;
}

export function datumInWorten(tag: string): string {
  const [jahr = 0, monat = 1, tagImMonat = 1] = tag.split("-").map(Number);
  return new Intl.DateTimeFormat("de-CH", { day: "numeric", month: "long", timeZone: "UTC" }).format(
    Date.UTC(jahr, monat - 1, tagImMonat),
  );
}
