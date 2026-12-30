import { bewerteAnteil, type FormatDef } from "./format";
import { formatiereZahl, gleich, parseZahl } from "./zahlen";

function aufzaehlung(zahlen: number[]): string {
  return [...zahlen]
    .sort((a, b) => a - b)
    .map((zahl) => formatiereZahl(zahl))
    .join(", ");
}

export const zahlenliste: FormatDef<"zahlenliste"> = {
  leer: () => [""],
  vollstaendig: (_item, antwort) => {
    const eintraege = antwort.filter((e) => e.trim() !== "");
    return eintraege.length > 0 && eintraege.every((e) => parseZahl(e) !== null);
  },
  pruefe: (item, antwort) => {
    const genannt: number[] = [];
    for (const eintrag of antwort) {
      if (eintrag.trim() === "") continue;
      const wert = parseZahl(eintrag);
      if (wert === null) return { bewertung: "falsch" };
      if (!genannt.some((g) => gleich(g, wert))) genannt.push(wert);
    }
    const fehlend = item.loesung.filter((l) => !genannt.some((g) => gleich(g, l)));
    const ueberzaehlig = genannt.filter((g) => !item.loesung.some((l) => gleich(g, l)));
    if (fehlend.length === 0 && ueberzaehlig.length === 0) return { bewertung: "richtig" };

    const treffer = item.loesung.length - fehlend.length;
    const fehler = fehlend.length + ueberzaehlig.length;
    const hinweise: string[] = [];
    if (fehlend.length > 0) {
      hinweise.push(`${fehlend.length === 1 ? "Es fehlt" : "Es fehlen"}: ${aufzaehlung(fehlend)}.`);
    }
    if (ueberzaehlig.length > 0) hinweise.push(`Zu viel: ${aufzaehlung(ueberzaehlig)}.`);
    return {
      bewertung: treffer > 0 && treffer >= fehler ? "teilweise" : "falsch",
      hinweis: hinweise.join(" "),
    };
  },
  muster: (item) => item.loesung.map(String),
  loesungstext: (item) => aufzaehlung(item.loesung),
};

export const mehrereZahlen: FormatDef<"mehrere_zahlen"> = {
  leer: (item) => item.felder.map(() => ""),
  vollstaendig: (item, antwort) =>
    item.felder.every((_feld, i) => parseZahl(antwort[i] ?? "") !== null),
  pruefe: (item, antwort) => {
    const falsche = item.felder.filter((_feld, i) => {
      const wert = parseZahl(antwort[i] ?? "");
      const soll = item.loesung[i];
      return wert === null || soll === undefined || !gleich(wert, soll);
    });
    const bewertung = bewerteAnteil(item.felder.length - falsche.length, item.felder.length);
    if (bewertung === "richtig") return { bewertung };
    return { bewertung, hinweis: `Noch nicht richtig: ${falsche.join(", ")}.` };
  },
  muster: (item) => item.loesung.map(String),
  loesungstext: (item) =>
    item.felder.map((feld, i) => `${feld} = ${formatiereZahl(item.loesung[i] ?? NaN)}`).join(", "),
};
