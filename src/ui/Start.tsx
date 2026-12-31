import type { ReactNode } from "react";
import { ABZEICHEN } from "../lernen/abzeichen";
import { PRUEFUNGSTAG, kalenderwoche, tageBis } from "../lernen/datum";
import type { Serienstand } from "../lernen/serie";
import type { Fortschritt } from "../modell/typen";
import { Sterne } from "./Symbole";
import { Weg } from "./Weg";

export function countdown(heute: string): string {
  const tage = tageBis(heute, PRUEFUNGSTAG);
  if (tage > 1) return `Noch ${tage} Tage bis zur Prüfung`;
  if (tage === 1) return "Noch 1 Tag bis zur Prüfung";
  if (tage === 0) return "Heute ist die Prüfung. Viel Erfolg!";
  return "Die Prüfung ist vorbei";
}

export function serieInWorten(tage: number): string {
  if (tage === 0) return "Noch keine Serie";
  return tage === 1 ? "1 Tag in Folge" : `${tage} Tage in Folge`;
}

/** Startbildschirm: Countdown, Tageseinheit, Serie und der Weg zur Prüfung. */
export function Start(props: {
  heute: string;
  fortschritt: Fortschritt;
  serie: Serienstand;
  /** Stelle im Plan, an der eine begonnene Einheit weitergeht. */
  begonnenBei?: { stelle: number; anzahl: number };
  onUeben: () => void;
  /** Fehlt, wenn es keine weitere Aufgabe gibt. */
  onWeiterUeben?: () => void;
  onSammlung: () => void;
  /** Einblendung eines neuen Abzeichens und Hinweis zur Installation. */
  meldungen?: ReactNode;
}) {
  const { heute, fortschritt, serie, begonnenBei } = props;
  const erledigt = fortschritt.tage[heute]?.erledigt ?? false;
  const gesammelt = Object.values(fortschritt.sterne).reduce<number>((summe, sterne) => summe + sterne, 0);
  const jokerGebraucht = serie.jokerWoche === kalenderwoche(heute);
  const erreicht = ABZEICHEN.filter((a) => fortschritt.abzeichen[a.id] !== undefined).length;

  return (
    <div className="seite start">
      <header className="seitenkopf">
        <h1 className="wortmarke">Zapp</h1>
        <button type="button" className="knopf klein" onClick={props.onSammlung}>
          Abzeichen · {erreicht} von {ABZEICHEN.length}
        </button>
      </header>

      {props.meldungen}

      <div className="start-inhalt">
        <main className="heute">
          <p className="countdown">{countdown(heute)}</p>

          {erledigt ? (
            <div className="heute-aktion">
              <h2>Für heute geschafft</h2>
              <Sterne anzahl={fortschritt.sterne[heute] ?? 0} gross />
              {props.onWeiterUeben && (
                <>
                  <button type="button" className="knopf zweitrangig" onClick={props.onWeiterUeben}>
                    Weiter üben
                  </button>
                  <p className="leise">Zählt nicht für die Serie.</p>
                </>
              )}
            </div>
          ) : (
            <div className="heute-aktion">
              <button type="button" className="knopf gross" onClick={props.onUeben}>
                Heute üben
              </button>
              <p className="leise">
                {begonnenBei
                  ? `Aufgabe ${begonnenBei.stelle + 1} von ${begonnenBei.anzahl} wartet`
                  : "5 Aufgaben, rund 15 Minuten"}
              </p>
            </div>
          )}

          <ul className="stand">
            <li>
              <span className="stand-wert">{serieInWorten(serie.aktuell)}</span>
              <span className="leise">
                Joker dieser Woche: {jokerGebraucht ? "gebraucht" : "bereit"}
              </span>
            </li>
            <li>
              <span className="stand-wert">
                {gesammelt === 1 ? "1 Stern gesammelt" : `${gesammelt} Sterne gesammelt`}
              </span>
            </li>
          </ul>
        </main>

        <section className="weg-bereich">
          <h2>Dein Weg zur Prüfung</h2>
          <Weg heute={heute} sterne={fortschritt.sterne} ueberbrueckt={serie.ueberbrueckt} />
        </section>
      </div>
    </div>
  );
}
