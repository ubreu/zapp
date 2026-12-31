import { useState } from "react";
import type { Antwort } from "../formate";
import { gesamtbewertung } from "../lernen/sterne";
import { tippFuer } from "../lernen/tipp";
import type { Uebung } from "../lernen/uebungen";
import type { Bewertung, LaufendeUebung, Selbsturteil } from "../modell/typen";
import { Aufgabentext, vergebeneAntworten } from "./Aufgabentext";
import { ItemKarte } from "./ItemKarte";
import { Text } from "./Text";

const URTEIL: Record<Bewertung, string> = {
  richtig: "Richtig gelöst",
  teilweise: "Teilweise richtig",
  falsch: "Noch nicht richtig",
};

const WEG_FRAGE = "Könnte jemand anderes deinen Weg auf dem Papier nachvollziehen?";
const WEG_ANTWORTEN: [Selbsturteil, string][] = [
  ["ja", "Ja"],
  ["teilweise", "Teilweise"],
  ["nein", "Nein"],
];

/**
 * Eine Aufgabe der Tageseinheit in Schritten: ein Item pro Bildschirm, damit nichts
 * gescrollt werden muss, und zum Schluss das Ergebnis mit dem Lösungsweg.
 */
export function Uebungsansicht(props: {
  uebung: Uebung;
  /** Stand einer unterbrochenen Aufgabe. Gilt nur, wenn er zu dieser Übung gehört. */
  start?: LaufendeUebung;
  /** Beschriftung des Knopfs nach dem Lösungsweg. */
  weiter: string;
  onItem?: (itemId: string, bewertung: Bewertung, antwort: Antwort) => void;
  onFertig: (ergebnisse: Record<string, Bewertung>, weg?: Selbsturteil) => void;
}) {
  const { uebung, weiter, onItem, onFertig } = props;
  const { aufgabe } = uebung;
  const start = props.start?.uebung === uebung.id ? props.start : undefined;

  const [ergebnisse, setErgebnisse] = useState<Record<string, Bewertung>>(start?.ergebnisse ?? {});
  const [antworten, setAntworten] = useState<Record<string, Antwort>>(start?.antworten ?? {});
  const [stelle, setStelle] = useState(() => Object.keys(start?.ergebnisse ?? {}).length);
  const [weg, setWeg] = useState<Selbsturteil | null>(null);
  /** ID des Items, dessen Tipp aufgedeckt ist. */
  const [aufgedeckt, setAufgedeckt] = useState<string | null>(null);

  const item = aufgabe.items[stelle];
  const anzahl = aufgabe.items.length;
  // An der Prüfung zählt in Mathematik nur ein Resultat mit verständlichem Lösungsweg.
  const aufPapier = aufgabe.fach === "mathe" && aufgabe.umfang === "pruefung";
  // Der Tipp hilft beim Einstieg. Nach der Antwort zeigt die Rückmeldung die Lösung.
  const tipp = item && ergebnisse[item.id] === undefined ? tippFuer(aufgabe, item.id) : null;
  const tippOffen = tipp !== null && aufgedeckt === item?.id;

  const melde = (itemId: string, bewertung: Bewertung, antwort: Antwort) => {
    setErgebnisse({ ...ergebnisse, [itemId]: bewertung });
    setAntworten({ ...antworten, [itemId]: antwort });
    onItem?.(itemId, bewertung, antwort);
  };

  return (
    <article className={`uebung ${item ? "" : "am-ende"} ${tippOffen ? "mit-tipp" : ""}`}>
      <section className="aufgabe-text uebung-text">
        <Aufgabentext aufgabe={aufgabe} />
      </section>

      <section className="uebung-arbeit">
        {item ? (
          <>
            {anzahl > 1 && (
              <p className="zaehler leise">
                Frage {stelle + 1} von {anzahl}
              </p>
            )}
            {/* Der geöffnete Tipp tritt an die Stelle der Hinweiszeile, damit «Prüfen» sichtbar bleibt. */}
            {tipp !== null && tippOffen ? (
              <p className="tipp" role="note">
                <strong>Tipp:</strong> <Text text={tipp} einzeilig />
              </p>
            ) : (
              (aufPapier || tipp !== null) && (
                <div className="hilfe">
                  {aufPapier && <p className="papier">Löse auf Papier und schreibe deinen Weg auf.</p>}
                  {tipp !== null && (
                    <button type="button" className="knopf klein blau" onClick={() => setAufgedeckt(item.id)}>
                      Tipp
                    </button>
                  )}
                </div>
              )
            )}
            <ItemKarte
              key={item.id}
              item={item}
              aktiv
              vergeben={vergebeneAntworten(aufgabe, item, antworten)}
              onErgebnis={(bewertung, antwort) => melde(item.id, bewertung, antwort)}
            />
            {ergebnisse[item.id] !== undefined && (
              <button type="button" className="knopf" autoFocus onClick={() => setStelle(stelle + 1)}>
                Weiter
              </button>
            )}
          </>
        ) : (
          <Auswertung uebung={uebung} ergebnisse={ergebnisse} />
        )}
      </section>

      {!item && (
        <footer className="uebung-fuss">
          {aufPapier && (
            <div className="wegfrage" role="group" aria-labelledby="wegfrage">
              <p id="wegfrage">{WEG_FRAGE}</p>
              <div className="wahlreihe">
                {WEG_ANTWORTEN.map(([wert, name]) => (
                  <button
                    key={wert}
                    type="button"
                    className={`wahl ${weg === wert ? "gewaehlt" : ""}`}
                    aria-pressed={weg === wert}
                    onClick={() => setWeg(wert)}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <button
            type="button"
            className="knopf"
            disabled={aufPapier && weg === null}
            onClick={() => onFertig(ergebnisse, aufPapier ? (weg ?? undefined) : undefined)}
          >
            {weiter}
          </button>
        </footer>
      )}
    </article>
  );
}

/** Ergebnis der Aufgabe mit dem Lösungsweg. */
function Auswertung(props: { uebung: Uebung; ergebnisse: Record<string, Bewertung> }) {
  const { aufgabe } = props.uebung;
  const einzeln = Object.values(props.ergebnisse);
  const bewertung = gesamtbewertung(einzeln);
  const richtige = einzeln.filter((b) => b === "richtig").length;
  const urteil =
    einzeln.length === 1
      ? URTEIL[bewertung]
      : bewertung === "richtig"
        ? "Alles richtig"
        : `${richtige} von ${einzeln.length} richtig`;

  return (
    <div className="auswertung">
      <p className={`urteil ${bewertung}`} role="status">
        {urteil}
      </p>

      {aufgabe.loesungsweg.length > 0 && (
        <section className="loesungsweg">
          <h2>{aufgabe.fach === "mathe" ? "Lösungsweg" : "Erklärung"}</h2>
          <ol>
            {aufgabe.loesungsweg.map((schritt, i) => (
              <li key={i}>
                <Text text={schritt} einzeilig />
              </li>
            ))}
          </ol>
        </section>
      )}

      {bewertung !== "richtig" && <p>Diese Aufgabe kommt in ein paar Tagen wieder.</p>}
    </div>
  );
}
