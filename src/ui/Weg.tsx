import { ERSTER_TAG, PRUEFUNGSTAG, datumInWorten, plusTage, tageBis, wochentag } from "../lernen/datum";
import { Fahne, Sterne } from "./Symbole";

const WOCHENTAGE = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];
const MONATE = ["Jan.", "Feb.", "März", "Apr.", "Mai", "Juni", "Juli", "Aug.", "Sept.", "Okt.", "Nov.", "Dez."];

const TAGE = Array.from({ length: tageBis(ERSTER_TAG, PRUEFUNGSTAG) }, (_, i) =>
  plusTage(ERSTER_TAG, i),
);

/** "14", am Monatsersten und im ersten Feld mit Monat: "1. Feb." */
function kurz(tag: string, mitMonat: boolean): string {
  const tagImMonat = Number(tag.slice(8));
  if (!mitMonat && tagImMonat !== 1) return String(tagImMonat);
  return `${tagImMonat}. ${MONATE[Number(tag.slice(5, 7)) - 1]}`;
}

/**
 * Der Weg zur Prüfung als Kalender: eine Zeile pro Woche, ein Feld pro Tag. Erledigte Tage
 * zeigen ihre Sterne, verpasste bleiben leer.
 */
export function Weg(props: {
  heute: string;
  sterne: Record<string, number>;
  /** Verpasste Tage, die ein Joker überbrückt hat. */
  ueberbrueckt: string[];
}) {
  const { heute, sterne, ueberbrueckt } = props;
  return (
    <div className="weg">
      <div className="weg-wochentage" aria-hidden="true">
        {WOCHENTAGE.map((name) => (
          <span key={name}>{name}</span>
        ))}
      </div>
      <ol className="weg-felder" aria-label="Dein Weg zur Prüfung">
        {TAGE.map((tag, i) => {
          const anzahl = sterne[tag];
          const joker = ueberbrueckt.includes(tag);
          const istHeute = tag === heute;
          const zusatz =
            anzahl !== undefined
              ? `: ${anzahl} ${anzahl === 1 ? "Stern" : "Sterne"}`
              : joker
                ? ": Joker"
                : "";
          const art = anzahl !== undefined ? "erledigt" : joker ? "joker" : tag < heute ? "vorbei" : "";
          return (
            <li
              key={tag}
              className={`feld ${art} ${istHeute ? "heute" : ""}`}
              style={i === 0 ? { gridColumnStart: wochentag(tag) + 1 } : undefined}
              aria-label={`${datumInWorten(tag)}${istHeute ? ", heute" : ""}${zusatz}`}
              aria-current={istHeute ? "date" : undefined}
            >
              <span className="feld-tag" aria-hidden="true">
                {kurz(tag, i === 0)}
              </span>
              {anzahl !== undefined && <Sterne anzahl={anzahl} stumm />}
              {joker && (
                <span className="feld-joker" aria-hidden="true">
                  Joker
                </span>
              )}
            </li>
          );
        })}
        <li className="feld ziel" aria-label={`${datumInWorten(PRUEFUNGSTAG)}: Prüfung`}>
          <Fahne />
          <span className="feld-tag" aria-hidden="true">
            Prüfung
          </span>
        </li>
      </ol>
    </div>
  );
}
