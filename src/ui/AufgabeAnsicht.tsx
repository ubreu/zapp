import { useState } from "react";
import type { Antwort } from "../formate";
import type { Aufgabe, Bewertung, Item } from "../modell/typen";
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
  const [kopfzeile, ...zeilen] = aufgabe.tabelle ?? [];

  const melde = (itemId: string, bewertung: Bewertung, antwort: Antwort) => {
    const neu = { ...ergebnisse, [itemId]: bewertung };
    setErgebnisse(neu);
    setAntworten({ ...antworten, [itemId]: antwort });
    if (Object.keys(neu).length === aufgabe.items.length) onAbschluss?.(neu);
  };

  /** Was in der Gruppe des Items schon geantwortet wurde. Dasselbe Wort zählt nur einmal. */
  const vergeben = (item: Item): string[] => {
    if (item.format !== "text_liste" || item.gruppe === undefined) return [];
    return aufgabe.items.flatMap((anderes) => {
      const antwort = antworten[anderes.id];
      const gleicheGruppe = anderes.format === "text_liste" && anderes.gruppe === item.gruppe;
      return gleicheGruppe && typeof antwort === "string" ? [antwort] : [];
    });
  };

  return (
    <article className="aufgabe">
      <section className="aufgabe-text">
        {aufgabe.stamm && <Text text={aufgabe.stamm} />}
        <Text text={aufgabe.text} />
        {aufgabe.bild && (
          <img src={import.meta.env.BASE_URL + aufgabe.bild} alt="Abbildung zur Aufgabe" />
        )}
        {kopfzeile && (
          <table>
            <thead>
              <tr>
                {kopfzeile.map((zelle, i) => (
                  <th key={i}>
                    <Text text={zelle} einzeilig />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {zeilen.map((zeile, i) => (
                <tr key={i}>
                  {zeile.map((zelle, j) => (
                    <td key={j}>
                      <Text text={zelle} einzeilig />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="aufgabe-items">
        {aufgabe.items.map((item, i) => (
          <ItemKarte
            key={item.id}
            item={item}
            marke={aufgabe.items.length > 1 ? `${item.id})` : undefined}
            aktiv={i === erledigt}
            vergeben={vergeben(item)}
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
