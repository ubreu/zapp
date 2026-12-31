import type { Bewertung, Tagesstand } from "../modell/typen";

/** Bewertung einer Übung aus den Bewertungen ihrer Items. Teilweise zählt halb. */
export function gesamtbewertung(items: Bewertung[]): Bewertung {
  if (items.every((bewertung) => bewertung === "richtig")) return "richtig";
  const punkte = items.reduce(
    (summe, bewertung) => summe + (bewertung === "richtig" ? 1 : bewertung === "teilweise" ? 0.5 : 0),
    0,
  );
  return punkte * 2 >= items.length ? "teilweise" : "falsch";
}

export type Sternbedingung = { text: string; erreicht: boolean };

/** Die drei Sterne eines Tages mit ihren Bedingungen (Spezifikation, Abschnitt 9). */
export function sternBedingungen(tag: Tagesstand): Sternbedingung[] {
  const ergebnisse = tag.plan.map((id) => tag.ergebnis[id]);
  const falsche = ergebnisse.filter((b) => b !== "richtig" && b !== "teilweise").length;
  const mitWiederholung = tag.wiederholungen.length > 0;
  return [
    { text: "Tageseinheit abgeschlossen", erreicht: tag.erledigt },
    {
      text: `Mindestens ${Math.max(tag.plan.length - 1, 1)} von ${tag.plan.length} Aufgaben richtig oder teilweise richtig`,
      erreicht: tag.erledigt && falsche <= 1 && falsche < tag.plan.length,
    },
    mitWiederholung
      ? {
          text: "Eine Wiederholung richtig gelöst",
          erreicht: tag.erledigt && tag.wiederholungen.some((id) => tag.ergebnis[id] === "richtig"),
        }
      : {
          text: `Alle ${tag.plan.length} Aufgaben richtig`,
          erreicht: tag.erledigt && ergebnisse.every((b) => b === "richtig"),
        },
  ];
}

export function sterneFuer(tag: Tagesstand): 0 | 1 | 2 | 3 {
  if (!tag.erledigt) return 0;
  return sternBedingungen(tag).filter((b) => b.erreicht).length as 0 | 1 | 2 | 3;
}
