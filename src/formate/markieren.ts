import type { Markierung } from "../modell/typen";
import type { FormatDef } from "./format";
import { normalisiere } from "./text";

const ANFANG = /^[«"„(]+/;
const ENDE = /[.,;:!?»"“)]+$/;

/** Trennt ein Wort von den Satzzeichen, die im Satz daran hängen. */
export function zerlegeWort(stelle: string): { davor: string; wort: string; danach: string } {
  const davor = ANFANG.exec(stelle)?.[0] ?? "";
  const rest = stelle.slice(davor.length);
  const danach = ENDE.exec(rest)?.[0] ?? "";
  return { davor, wort: rest.slice(0, rest.length - danach.length), danach };
}

function passt(soll: Markierung, korrektur: string, modus: "wort" | "luecke"): boolean {
  const bereinigt = (text: string) =>
    modus === "wort" ? zerlegeWort(normalisiere(text)).wort : normalisiere(text);
  const eingabe = bereinigt(korrektur);
  return [soll.korrektur, ...(soll.akzeptiert ?? [])].some((k) => bereinigt(k) === eingabe);
}

export const markieren: FormatDef<"markieren"> = {
  leer: () => [],
  vollstaendig: (_item, antwort) => antwort.every((a) => a.korrektur.trim() !== ""),
  pruefe: (item, antwort) => {
    const soll = item.loesung;
    if (soll.length === 0) {
      return antwort.length === 0
        ? { bewertung: "richtig" }
        : { bewertung: "falsch", hinweis: "Hier war nichts zu korrigieren." };
    }

    let treffer = 0;
    let nurStelle = 0;
    for (const markierung of soll) {
      const gegeben = antwort.find((a) => a.stelle === markierung.stelle);
      if (!gegeben) continue;
      if (passt(markierung, gegeben.korrektur, item.modus)) treffer += 1;
      else nurStelle += 1;
    }
    const ueberzaehlig = antwort.filter((a) => !soll.some((m) => m.stelle === a.stelle)).length;
    if (treffer === soll.length && ueberzaehlig === 0) return { bewertung: "richtig" };

    const hinweise: string[] = [];
    if (soll.length > 1) hinweise.push(`${treffer} von ${soll.length} Stellen richtig.`);
    if (nurStelle === 1) {
      hinweise.push("Eine Stelle hast du gefunden, die Korrektur stimmt aber noch nicht.");
    } else if (nurStelle > 1) {
      hinweise.push(`${nurStelle} Stellen hast du gefunden, die Korrektur stimmt aber noch nicht.`);
    }
    if (ueberzaehlig === 1) {
      hinweise.push("Du hast 1 Stelle markiert, die schon richtig war.");
    } else if (ueberzaehlig > 1) {
      hinweise.push(`Du hast ${ueberzaehlig} Stellen markiert, die schon richtig waren.`);
    }

    const punkte = treffer - ueberzaehlig;
    return {
      bewertung: punkte > 0 && punkte * 2 >= soll.length ? "teilweise" : "falsch",
      ...(hinweise.length > 0 ? { hinweis: hinweise.join(" ") } : {}),
    };
  },
  muster: (item) => item.loesung.map(({ stelle, korrektur }) => ({ stelle, korrektur })),
  loesungstext: (item) =>
    item.stellen
      .map((stelle, i) => {
        const soll = item.loesung.find((m) => m.stelle === i);
        if (!soll) return stelle;
        if (item.modus === "luecke") return `${stelle}**${soll.korrektur}**`;
        const { davor, danach } = zerlegeWort(stelle);
        return `${davor}**${soll.korrektur}**${danach}`;
      })
      .join(" "),
};
