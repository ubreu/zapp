import type { Antwort } from "../formate";
import type { Aufgabe, Item } from "../modell/typen";
import { Text } from "./Text";

/** Stamm, Text, Abbildung und Tabelle einer Aufgabe. */
export function Aufgabentext({ aufgabe }: { aufgabe: Aufgabe }) {
  const [kopfzeile, ...zeilen] = aufgabe.tabelle ?? [];
  return (
    <>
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
    </>
  );
}

/** Was in der Gruppe des Items schon geantwortet wurde. Dasselbe Wort zählt nur einmal. */
export function vergebeneAntworten(
  aufgabe: Aufgabe,
  item: Item,
  antworten: Record<string, Antwort>,
): string[] {
  if (item.format !== "text_liste" || item.gruppe === undefined) return [];
  return aufgabe.items.flatMap((anderes) => {
    const antwort = antworten[anderes.id];
    const gleicheGruppe = anderes.format === "text_liste" && anderes.gruppe === item.gruppe;
    return gleicheGruppe && typeof antwort === "string" ? [antwort] : [];
  });
}
