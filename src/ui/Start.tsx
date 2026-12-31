import type { ReactNode } from "react";
import { ABZEICHEN } from "../lernen/abzeichen";
import { PRUEFUNGSTAG, datumInWorten, kalenderwoche, tageBis } from "../lernen/datum";
import type { Serienstand } from "../lernen/serie";
import type { Fortschritt } from "../modell/typen";
import { Sterne } from "./Symbole";
import { Weg } from "./Weg";

/** Jede abgeschlossene Übung zählt, auch eine Wiederholung und das freie Weiterüben. */
export function aufgabenGemacht(fortschritt: Fortschritt): number {
  return Object.values(fortschritt.aufgaben).reduce((summe, stand) => summe + stand.versuche.length, 0);
}

/**
 * Die Zeile über dem Knopf. Sie zählt bewusst nicht die Tage bis zur Prüfung herunter,
 * das macht Druck. Sie zeigt, was schon geschafft ist.
 */
export function zuspruch(heute: string, gemacht: number): string {
  const tage = tageBis(heute, PRUEFUNGSTAG);
  if (tage === 0) return "Heute ist die Prüfung. Viel Erfolg!";
  if (tage < 0) return "Die Prüfung ist vorbei";
  if (gemacht === 0) return "Du schaffst das!";
  return gemacht === 1 ? "Du hast schon 1 Aufgabe gemacht!" : `Du hast schon ${gemacht} Aufgaben gemacht!`;
}

export function serieInWorten(tage: number): string {
  if (tage === 0) return "Noch keine Serie";
  return tage === 1 ? "1 Tag in Folge" : `${tage} Tage in Folge`;
}

/** Der gezackte Knall hinter der Wortmarke. */
const KNALL =
  "M125 4l18 20 26-14 2 28 34-6-12 26 40 6-32 18 22 24-36-2 4 30-30-16-12 18-22-22-26 20-4-30-34 8 16-26-36-10 30-16-24-26 38 4 2-30 28 20z";

/** Startbildschirm: Zuspruch, Tageseinheit, Serie und der Weg zur Prüfung. */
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
  /** Tippen auf die Wortmarke. Die App zählt mit und öffnet so den Prüfmodus. */
  onWortmarke?: () => void;
  /** Einblendung eines neuen Abzeichens und Hinweis zur Installation. */
  meldungen?: ReactNode;
}) {
  const { heute, fortschritt, serie, begonnenBei } = props;
  const erledigt = fortschritt.tage[heute]?.erledigt ?? false;
  const gemacht = aufgabenGemacht(fortschritt);
  const vorDerPruefung = tageBis(heute, PRUEFUNGSTAG) > 0;
  const gesammelt = Object.values(fortschritt.sterne).reduce<number>((summe, sterne) => summe + sterne, 0);
  const jokerGebraucht = serie.jokerWoche === kalenderwoche(heute);
  const erreicht = ABZEICHEN.filter((a) => fortschritt.abzeichen[a.id] !== undefined).length;

  return (
    <div className="seite start">
      <header className="seitenkopf">
        <h1 className="wortmarke" onClick={props.onWortmarke}>
          <svg className="knall" viewBox="0 0 250 112" aria-hidden="true">
            <path d={KNALL} />
          </svg>
          <span className="schriftzug">
            Zapp<span aria-hidden="true">!</span>
          </span>
        </h1>
        <button type="button" className="knopf klein" onClick={props.onSammlung}>
          Abzeichen · {erreicht} von {ABZEICHEN.length}
        </button>
      </header>

      {props.meldungen}

      <div className="start-inhalt">
        <main className="heute">
          <div className="heute-panel">
            <p className="kasten">Heute, {datumInWorten(heute)}</p>
            <p className={gemacht > 0 ? "zuspruch lang" : "zuspruch"}>{zuspruch(heute, gemacht)}</p>
            {vorDerPruefung && gemacht > 0 && !erledigt && <p className="nachsatz">Weiter geht’s</p>}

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
                    : "4 Aufgaben, rund 15 Minuten"}
                </p>
              </div>
            )}
          </div>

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
