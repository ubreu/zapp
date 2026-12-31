import { ABZEICHEN } from "../lernen/abzeichen";
import { datumInWorten } from "../lernen/datum";
import { Medaille } from "./Symbole";

/** Die Sammlung der Abzeichen. Noch nicht erreichte sind grau und nennen ihre Bedingung. */
export function Sammlung(props: {
  /** Abzeichen-ID und Datum des Erhalts. */
  abzeichen: Record<string, string>;
  belohnungen: Record<string, string>;
  onZurueck: () => void;
}) {
  return (
    <div className="seite sammlung">
      <header className="seitenkopf">
        <h1>Abzeichen</h1>
        <button type="button" className="knopf klein" onClick={props.onZurueck}>
          Zurück
        </button>
      </header>

      <main>
        <h2 id="sammlung-serie">Serie</h2>
        <ul className="regal" aria-labelledby="sammlung-serie">
          {ABZEICHEN.map((abzeichen) => {
            const erhalten = props.abzeichen[abzeichen.id];
            const belohnung = props.belohnungen[abzeichen.id];
            return (
              <li key={abzeichen.id} className={erhalten ? "erreicht" : ""}>
                <Medaille zahl={abzeichen.schwelle} erreicht={erhalten !== undefined} />
                <p className="regal-name">{abzeichen.name}</p>
                <p className="leise">
                  {erhalten ? `Erhalten am ${datumInWorten(erhalten)}` : abzeichen.bedingung}
                </p>
                {belohnung && <p className="regal-belohnung">Belohnung: {belohnung}</p>}
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}
