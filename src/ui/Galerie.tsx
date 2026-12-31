import { useState } from "react";
import { BEISPIELE, ORIGINALE } from "../daten";
import type { Aufgabe, Format } from "../modell/typen";
import { AufgabeAnsicht } from "./AufgabeAnsicht";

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

const SAMMLUNGEN = [
  { name: "Beispiele", aufgaben: BEISPIELE, titel: (a: Aufgabe) => `${a.thema} · ${formate(a)}` },
  { name: "Originalaufgaben", aufgaben: ORIGINALE, titel: (a: Aufgabe) => `${a.id} · ${a.thema}` },
];

/**
 * Galerie zum Durchsehen: die Antwortformate mit Beispieldaten und die Originalaufgaben.
 * Erreichbar unter #/galerie, bis der Prüfmodus (Etappe 4) sie ablöst.
 */
export function Galerie() {
  const [sammlung, setSammlung] = useState(0);
  const [index, setIndex] = useState(0);
  const [runde, setRunde] = useState(0);
  const { name, aufgaben, titel } = SAMMLUNGEN[sammlung] ?? SAMMLUNGEN[0]!;
  const aufgabe = aufgaben[index];

  const waehle = (neu: number) => {
    setIndex(neu);
    setRunde(0);
  };

  const wechsle = (neu: number) => {
    setSammlung(neu);
    waehle(0);
  };

  return (
    <div className="app">
      <header className="kopf">
        <h1>Zapp: Galerie</h1>
        <div className="wahlreihe" role="group" aria-label="Sammlung">
          {SAMMLUNGEN.map((eintrag, i) => (
            <button
              key={eintrag.name}
              type="button"
              className="wahl"
              aria-pressed={i === sammlung}
              onClick={() => wechsle(i)}
            >
              {eintrag.name}
            </button>
          ))}
        </div>
      </header>

      <nav className="beispiele" aria-label={name}>
        {aufgaben.map((eintrag, i) => (
          <button
            key={eintrag.id}
            type="button"
            aria-current={i === index}
            onClick={() => waehle(i)}
          >
            {titel(eintrag)}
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
            {index + 1 < aufgaben.length && (
              <button type="button" className="knopf zweitrangig" onClick={() => waehle(index + 1)}>
                Nächste Aufgabe
              </button>
            )}
          </div>
        </main>
      )}
    </div>
  );
}
