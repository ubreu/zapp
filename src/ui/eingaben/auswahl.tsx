import { useState } from "react";
import { type EingabeProps, Wahl } from "./bausteine";

export function AuswahlEingabe({ item, antwort, onChange, gesperrt }: EingabeProps<"auswahl">) {
  return (
    <div className="wahlreihe">
      {item.optionen.map((option, i) => (
        <Wahl key={i} gewaehlt={antwort === i} gesperrt={gesperrt} onClick={() => onChange(i)}>
          {option}
        </Wahl>
      ))}
    </div>
  );
}

/** Wort antippen, dann Kategorie antippen. Danach springt die Auswahl zum nächsten freien Wort. */
export function ZuordnungEingabe({ item, antwort, onChange, gesperrt }: EingabeProps<"zuordnung">) {
  const [aktiv, setAktiv] = useState(0);

  const ordneZu = (kategorie: string) => {
    const neu = antwort.map((bisher, i) => (i === aktiv ? kategorie : bisher));
    onChange(neu);
    const danach = neu.findIndex((wert, i) => i > aktiv && wert === null);
    const naechstes = danach >= 0 ? danach : neu.indexOf(null);
    if (naechstes >= 0) setAktiv(naechstes);
  };

  // Nach dem Prüfen zeigt jedes Wort, ob es stimmt, und sonst die richtige Kategorie.
  if (gesperrt) {
    return (
      <div className="zuordnung">
        <div className="wahlreihe">
          {item.elemente.map((element, i) => {
            const gewaehlt = antwort[i] ?? null;
            const richtig = item.loesung[i] ?? "";
            const stimmt = gewaehlt === richtig;
            return (
              <span key={i} className={`wahl element ${stimmt ? "stimmt" : "stimmt-nicht"}`}>
                <span>{element}</span>
                <span className="zugeordnet">
                  {stimmt ? (
                    richtig
                  ) : (
                    <>
                      <s>{gewaehlt ?? "?"}</s> {richtig}
                    </>
                  )}
                </span>
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="zuordnung">
      <div className="wahlreihe">
        {item.elemente.map((element, i) => {
          const kategorie = antwort[i] ?? null;
          return (
            <Wahl
              key={i}
              className="element"
              gewaehlt={!gesperrt && i === aktiv}
              gesperrt={gesperrt}
              name={kategorie === null ? element : `${element}: ${kategorie}`}
              onClick={() => setAktiv(i)}
            >
              <span>{element}</span>
              <span className="zugeordnet">{kategorie ?? "?"}</span>
            </Wahl>
          );
        })}
      </div>
      {!gesperrt && (
        <div className="wahlreihe kategorien" role="group" aria-label="Kategorien">
          {item.kategorien.map((kategorie) => (
            <Wahl
              key={kategorie}
              gewaehlt={antwort[aktiv] === kategorie}
              gesperrt={false}
              onClick={() => ordneZu(kategorie)}
            >
              {kategorie}
            </Wahl>
          ))}
        </div>
      )}
    </div>
  );
}
