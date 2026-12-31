import type { ReactNode } from "react";
import type { Uebung } from "../lernen/uebungen";
import { FAECHER } from "../modell/themen";

/**
 * Rahmen um eine Aufgabe: füllt den Bildschirm, damit die Aufgabe ohne Scrollen der Seite
 * Platz hat. Oben der Weg zurück, der Fortschritt und das Fach.
 */
export function Einheit(props: {
  uebung: Uebung;
  /** Beschriftung des Knopfs zurück zum Start. */
  zurueck: string;
  onZurueck: () => void;
  /** Stelle in der Tageseinheit. Fehlt bei "Weiter üben". */
  fortschritt?: { stelle: number; anzahl: number };
  wiederholung: boolean;
  meldung?: ReactNode;
  children: ReactNode;
}) {
  const { fortschritt } = props;
  return (
    <div className="lektion">
      <header className="lektion-kopf">
        <button type="button" className="knopf klein" onClick={props.onZurueck}>
          {props.zurueck}
        </button>

        {fortschritt ? (
          <ol
            className="punkte"
            aria-label={`Aufgabe ${fortschritt.stelle + 1} von ${fortschritt.anzahl}`}
          >
            {Array.from({ length: fortschritt.anzahl }, (_, i) => (
              <li
                key={i}
                className={
                  i < fortschritt.stelle ? "erledigt" : i === fortschritt.stelle ? "aktuell" : ""
                }
              />
            ))}
          </ol>
        ) : (
          <p className="lektion-titel">Weiter üben</p>
        )}

        <p className="lektion-fach">
          {props.wiederholung && <span className="etikett">Wiederholung</span>}
          <span>{FAECHER[props.uebung.aufgabe.fach]}</span>
        </p>
      </header>
      {props.meldung}
      {props.children}
    </div>
  );
}
