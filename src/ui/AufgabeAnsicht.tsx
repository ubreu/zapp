import { useState } from "react";
import type { Antwort } from "../formate";
import type { Aufgabe, Bewertung } from "../modell/typen";
import { Aufgabentext, vergebeneAntworten } from "./Aufgabentext";
import { ItemKarte } from "./ItemKarte";
import { Text } from "./Text";

/**
 * Eine Aufgabe mit Text, Tabelle, Bild und ihren Items. Die Items werden der Reihe nach
 * gelöst. Sind alle beantwortet, erscheint der Lösungsweg.
 */
export function AufgabeAnsicht(props: {
  aufgabe: Aufgabe;
  onAbschluss?: (ergebnisse: Record<string, Bewertung>) => void;
}) {
  const { aufgabe, onAbschluss } = props;
  const [ergebnisse, setErgebnisse] = useState<Record<string, Bewertung>>({});
  const [antworten, setAntworten] = useState<Record<string, Antwort>>({});
  const erledigt = Object.keys(ergebnisse).length;

  const melde = (itemId: string, bewertung: Bewertung, antwort: Antwort) => {
    const neu = { ...ergebnisse, [itemId]: bewertung };
    setErgebnisse(neu);
    setAntworten({ ...antworten, [itemId]: antwort });
    if (Object.keys(neu).length === aufgabe.items.length) onAbschluss?.(neu);
  };

  return (
    <article className="aufgabe">
      <section className="aufgabe-text">
        <Aufgabentext aufgabe={aufgabe} />
      </section>

      <section className="aufgabe-items">
        {aufgabe.items.map((item, i) => (
          <ItemKarte
            key={item.id}
            item={item}
            marke={aufgabe.items.length > 1 ? `${item.id})` : undefined}
            aktiv={i === erledigt}
            vergeben={vergebeneAntworten(aufgabe, item, antworten)}
            onErgebnis={(bewertung, antwort) => melde(item.id, bewertung, antwort)}
          />
        ))}

        {erledigt === aufgabe.items.length && aufgabe.loesungsweg.length > 0 && (
          <section className="loesungsweg">
            <h2>Lösungsweg</h2>
            <ol>
              {aufgabe.loesungsweg.map((schritt, i) => (
                <li key={i}>
                  <Text text={schritt} einzeilig />
                </li>
              ))}
            </ol>
          </section>
        )}
      </section>
    </article>
  );
}
