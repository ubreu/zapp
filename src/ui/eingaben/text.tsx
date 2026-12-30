import { Fragment } from "react";
import { zerlegeWort } from "../../formate/markieren";
import { type EingabeProps, Wahl } from "./bausteine";

/** Textfeld für die iOS-Tastatur, ohne Autokorrektur und automatische Grossschreibung. */
function Textfeld(props: { wert: string; name: string; onChange: (wert: string) => void }) {
  return (
    <input
      type="text"
      className="textfeld"
      aria-label={props.name}
      value={props.wert}
      onChange={(ereignis) => props.onChange(ereignis.target.value)}
      autoCorrect="off"
      autoCapitalize="none"
      autoComplete="off"
      spellCheck={false}
      enterKeyHint="done"
    />
  );
}

export function TextListeEingabe({ antwort, onChange, gesperrt }: EingabeProps<"text_liste">) {
  if (gesperrt) return <span className="textfeld gesperrt">{antwort}</span>;
  return <Textfeld wert={antwort} name="Antwort" onChange={onChange} />;
}

export function SelbstkontrolleEingabe({ gesperrt }: EingabeProps<"selbstkontrolle">) {
  if (gesperrt) return null;
  return <p className="leise">Löse die Aufgabe auf Papier. Decke danach die Lösung auf.</p>;
}

const KOMMA = [","];

export function MarkierenEingabe({ item, antwort, onChange, gesperrt }: EingabeProps<"markieren">) {
  const markierung = (stelle: number) => antwort.find((a) => a.stelle === stelle);
  const ohne = (stelle: number) => antwort.filter((a) => a.stelle !== stelle);
  const setze = (stelle: number, korrektur: string) =>
    onChange([...ohne(stelle), { stelle, korrektur }].sort((a, b) => a.stelle - b.stelle));

  if (item.modus === "luecke") {
    const zeichen = item.korrekturen ?? KOMMA;
    // Antippen wechselt durch die möglichen Zeichen und danach zurück zu "nichts".
    const wechsle = (stelle: number) => {
      const bisher = markierung(stelle);
      const naechstes = zeichen[bisher ? zeichen.indexOf(bisher.korrektur) + 1 : 0];
      if (naechstes === undefined) onChange(ohne(stelle));
      else setze(stelle, naechstes);
    };
    return (
      <p className="satz">
        {item.stellen.map((stelle, i) => {
          const gesetzt = markierung(i)?.korrektur;
          return (
            <Fragment key={i}>
              <span className="wort">{stelle}</span>
              {gesperrt ? (
                gesetzt && <span className="luecke gesetzt">{gesetzt}</span>
              ) : (
                <button
                  type="button"
                  className={`luecke ${gesetzt ? "gesetzt" : ""}`}
                  aria-label={`Lücke nach «${zerlegeWort(stelle).wort}»`}
                  onClick={() => wechsle(i)}
                >
                  {gesetzt}
                </button>
              )}{" "}
            </Fragment>
          );
        })}
      </p>
    );
  }

  const umschalten = (stelle: number) => {
    if (markierung(stelle)) onChange(ohne(stelle));
    else setze(stelle, item.korrekturen?.length === 1 ? (item.korrekturen[0] ?? "") : "");
  };
  return (
    <div className="markieren">
      <p className="satz">
        {item.stellen.map((stelle, i) => (
          <Fragment key={i}>
            <Wahl
              className="wort"
              gewaehlt={markierung(i) !== undefined}
              gesperrt={gesperrt}
              onClick={() => umschalten(i)}
            >
              {stelle}
            </Wahl>{" "}
          </Fragment>
        ))}
      </p>
      {antwort.map(({ stelle, korrektur }) => {
        const wort = zerlegeWort(item.stellen[stelle] ?? "").wort;
        return (
          <div key={stelle} className="korrektur">
            <span>«{wort}» richtig:</span>
            {gesperrt ? (
              <span className="textfeld gesperrt">{korrektur}</span>
            ) : item.korrekturen ? (
              <span className="wahlreihe eng">
                {item.korrekturen.map((vorschlag) => (
                  <Wahl
                    key={vorschlag}
                    gewaehlt={korrektur === vorschlag}
                    gesperrt={false}
                    onClick={() => setze(stelle, vorschlag)}
                  >
                    {vorschlag}
                  </Wahl>
                ))}
              </span>
            ) : (
              <Textfeld
                wert={korrektur}
                name={`Korrektur für «${wort}»`}
                onChange={(wert) => setze(stelle, wert)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
