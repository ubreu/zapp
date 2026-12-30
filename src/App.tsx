import { useState } from "react";
import { BEISPIELE } from "./daten";
import type { Aufgabe, Format } from "./modell/typen";
import { AufgabeAnsicht } from "./ui/AufgabeAnsicht";

const FORMAT_NAMEN: Record<Format, string> = {
  zahl: "Zahl",
  groesse: "Grösse",
  zwei_einheiten: "Zwei Einheiten",
  uhrzeit: "Uhrzeit",
  dauer: "Dauer",
  bruch: "Bruch",
  zahlenliste: "Zahlenliste",
  mehrere_zahlen: "Mehrere Zahlen",
  auswahl: "Auswahl",
  zuordnung: "Zuordnung",
  text_liste: "Textliste",
  markieren: "Markieren",
  selbstkontrolle: "Selbstkontrolle",
};

function formate(aufgabe: Aufgabe): string {
  const namen = aufgabe.items.map((item) => FORMAT_NAMEN[item.format]);
  return [...new Set(namen)].join(" + ");
}

/**
 * Etappe 1: Galerie der Antwortformate mit Beispieldaten.
 * In Etappe 3 tritt die Tageseinheit an ihre Stelle.
 */
export function App() {
  const [index, setIndex] = useState(0);
  const [runde, setRunde] = useState(0);
  const aufgabe = BEISPIELE[index];

  const waehle = (neu: number) => {
    setIndex(neu);
    setRunde(0);
  };

  return (
    <div className="app">
      <header className="kopf">
        <h1>Zapp</h1>
        <p className="leise">Antwortformate mit Beispieldaten</p>
      </header>

      <nav className="beispiele" aria-label="Beispiele">
        {BEISPIELE.map((beispiel, i) => (
          <button
            key={beispiel.id}
            type="button"
            aria-current={i === index}
            onClick={() => waehle(i)}
          >
            {beispiel.thema} · {formate(beispiel)}
          </button>
        ))}
      </nav>

      {aufgabe && (
        <main>
          <AufgabeAnsicht key={`${aufgabe.id}-${runde}`} aufgabe={aufgabe} />
          <div className="aktionen">
            <button type="button" className="knopf zweitrangig" onClick={() => setRunde(runde + 1)}>
              Nochmals
            </button>
            {index + 1 < BEISPIELE.length && (
              <button type="button" className="knopf zweitrangig" onClick={() => waehle(index + 1)}>
                Nächstes Beispiel
              </button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
