import type { ReactNode } from "react";
import { sternBedingungen } from "../lernen/sterne";
import type { Uebung } from "../lernen/uebungen";
import { FAECHER, themaName } from "../modell/themen";
import type { Bewertung, Selbsturteil, Tagesstand } from "../modell/typen";
import { serieInWorten } from "./Start";
import { Haken, Sterne } from "./Symbole";

const BEWERTUNG: Record<Bewertung, string> = {
  richtig: "Richtig",
  teilweise: "Teilweise richtig",
  falsch: "Noch nicht richtig",
};

const WEG: Record<Selbsturteil, string> = { ja: "Ja", teilweise: "Teilweise", nein: "Nein" };

/** Zusammenfassung nach der Tageseinheit: Sterne, Serie und die Aufgaben des Tages. */
export function Abschluss(props: {
  tag: Tagesstand;
  sterne: number;
  serie: number;
  uebungen: Uebung[];
  einblendung?: ReactNode;
  onFertig: () => void;
  /** Fehlt, wenn es keine weitere Aufgabe gibt. */
  onWeiterUeben?: () => void;
}) {
  const { tag } = props;
  const geplant = tag.plan.flatMap((id) => props.uebungen.find((uebung) => uebung.id === id) ?? []);

  return (
    <div className="seite abschluss">
      <div className="abschluss-inhalt">
        <main className="abschluss-sterne">
          <h1>Geschafft für heute</h1>
          <Sterne anzahl={props.sterne} gross />
          <ul className="bedingungen">
            {sternBedingungen(tag).map((bedingung) => (
              <li key={bedingung.text} className={bedingung.erreicht ? "" : "leise"}>
                <Haken gesetzt={bedingung.erreicht} />
                <span>{bedingung.text}</span>
              </li>
            ))}
          </ul>
          <p>
            Serie: <strong>{serieInWorten(props.serie)}</strong>
          </p>
          {props.einblendung}
          <div className="aktionen">
            <button type="button" className="knopf" onClick={props.onFertig}>
              Fertig
            </button>
            {props.onWeiterUeben && (
              <button type="button" className="knopf zweitrangig" onClick={props.onWeiterUeben}>
                Weiter üben
              </button>
            )}
          </div>
        </main>

        <section className="rueckblick">
          <h2 id="rueckblick-titel">Deine Aufgaben</h2>
          <ol aria-labelledby="rueckblick-titel">
            {geplant.map((uebung) => {
              const bewertung = tag.ergebnis[uebung.id] ?? "falsch";
              const weg = tag.weg[uebung.id];
              return (
                <li key={uebung.id}>
                  <div>
                    <p>
                      {FAECHER[uebung.aufgabe.fach]} · {themaName(uebung.aufgabe.thema)}
                    </p>
                    {weg && <p className="leise">Lösungsweg nachvollziehbar: {WEG[weg]}</p>}
                  </div>
                  <span className={`urteil ${bewertung}`}>{BEWERTUNG[bewertung]}</span>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </div>
  );
}
