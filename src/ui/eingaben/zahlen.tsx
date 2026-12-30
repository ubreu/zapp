import { einheitenZurAuswahl } from "../../formate/einheiten";
import { parseZahl } from "../../formate/zahlen";
import { type EingabeProps, Wahl, ZahlBereich, Zahlfeld, useZahlfelder } from "./bausteine";

export function ZahlEingabe({ item, antwort, onChange, gesperrt }: EingabeProps<"zahl">) {
  const felder = useZahlfelder([antwort], ([wert = ""]) => onChange(wert));
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <Zahlfeld {...felder.feld(0)} name="Antwort" gesperrt={gesperrt} />
      {item.einheit && <span className="einheit">{item.einheit}</span>}
    </ZahlBereich>
  );
}

export function GroesseEingabe({ item, antwort, onChange, gesperrt }: EingabeProps<"groesse">) {
  const felder = useZahlfelder([antwort.wert], ([wert = ""]) => onChange({ ...antwort, wert }));
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <Zahlfeld {...felder.feld(0)} name="Antwort" gesperrt={gesperrt} />
      <span className="wahlreihe eng" role="group" aria-label="Einheit">
        {einheitenZurAuswahl(item.loesung.einheit).map((einheit) => (
          <Wahl
            key={einheit}
            gewaehlt={antwort.einheit === einheit}
            gesperrt={gesperrt}
            onClick={() => onChange({ ...antwort, einheit })}
          >
            {einheit}
          </Wahl>
        ))}
      </span>
    </ZahlBereich>
  );
}

export function ZweiEinheitenEingabe(props: EingabeProps<"zwei_einheiten">) {
  const { item, antwort, onChange, gesperrt } = props;
  const { gross, klein } = item.loesung;
  const felder = useZahlfelder([antwort.gross, antwort.klein], ([g = "", k = ""]) =>
    onChange({ gross: g, klein: k }),
  );
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <Zahlfeld {...felder.feld(0)} name={gross.einheit} gesperrt={gesperrt} />
      <span className="einheit">{gross.einheit}</span>
      <Zahlfeld {...felder.feld(1)} name={klein.einheit} gesperrt={gesperrt} />
      <span className="einheit">{klein.einheit}</span>
    </ZahlBereich>
  );
}

export function UhrzeitEingabe({ antwort, onChange, gesperrt }: EingabeProps<"uhrzeit">) {
  const felder = useZahlfelder(
    [antwort.h, antwort.min],
    ([h = "", min = ""]) => onChange({ h, min }),
    { ganzzahl: true },
  );
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <Zahlfeld {...felder.feld(0)} name="Stunden" gesperrt={gesperrt} />
      <span className="einheit">:</span>
      <Zahlfeld {...felder.feld(1)} name="Minuten" gesperrt={gesperrt} />
      <span className="einheit">Uhr</span>
    </ZahlBereich>
  );
}

export function DauerEingabe({ antwort, onChange, gesperrt }: EingabeProps<"dauer">) {
  const felder = useZahlfelder(
    [antwort.h, antwort.min],
    ([h = "", min = ""]) => onChange({ h, min }),
    { ganzzahl: true },
  );
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <Zahlfeld {...felder.feld(0)} name="Stunden" gesperrt={gesperrt} />
      <span className="einheit">h</span>
      <Zahlfeld {...felder.feld(1)} name="Minuten" gesperrt={gesperrt} />
      <span className="einheit">min</span>
    </ZahlBereich>
  );
}

export function BruchEingabe({ antwort, onChange, gesperrt }: EingabeProps<"bruch">) {
  const felder = useZahlfelder(
    [antwort.zaehler, antwort.nenner],
    ([zaehler = "", nenner = ""]) => onChange({ zaehler, nenner }),
    { ganzzahl: true },
  );
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <span className="bruch-eingabe">
        <Zahlfeld {...felder.feld(0)} name="Zähler" gesperrt={gesperrt} />
        <span className="bruchstrich" />
        <Zahlfeld {...felder.feld(1)} name="Nenner" gesperrt={gesperrt} />
      </span>
    </ZahlBereich>
  );
}

/** Der letzte Eintrag der Antwort ist die Zahl, die gerade getippt wird. */
export function ZahlenlisteEingabe({ antwort, onChange, gesperrt }: EingabeProps<"zahlenliste">) {
  const fertige = antwort.slice(0, -1);
  const entwurf = antwort.at(-1) ?? "";
  const felder = useZahlfelder([entwurf], ([wert = ""]) => onChange([...fertige, wert]));
  const genannte = gesperrt ? antwort.filter((eintrag) => eintrag !== "") : fertige;

  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      <span className="zahlenliste">
        {genannte.map((eintrag, i) => (
          <span key={i} className="listenzahl">
            {eintrag}
            {!gesperrt && (
              <button
                type="button"
                className="entfernen"
                aria-label={`${eintrag} entfernen`}
                onClick={() => onChange(antwort.filter((_eintrag, j) => j !== i))}
              >
                ×
              </button>
            )}
          </span>
        ))}
        {gesperrt && genannte.length === 0 && <span className="zahlfeld gesperrt">–</span>}
      </span>
      {!gesperrt && (
        <>
          <Zahlfeld {...felder.feld(0)} name="Zahl" gesperrt={false} />
          <button
            type="button"
            className="knopf klein"
            disabled={parseZahl(entwurf) === null}
            onClick={() => onChange([...antwort, ""])}
          >
            Hinzufügen
          </button>
        </>
      )}
    </ZahlBereich>
  );
}

export function MehrereZahlenEingabe(props: EingabeProps<"mehrere_zahlen">) {
  const { item, antwort, onChange, gesperrt } = props;
  const felder = useZahlfelder(antwort, onChange);
  return (
    <ZahlBereich felder={felder} gesperrt={gesperrt}>
      {item.felder.map((feld, i) => (
        <span key={feld} className="benanntes-feld">
          <span className="einheit">{feld} =</span>
          <Zahlfeld {...felder.feld(i)} name={feld} gesperrt={gesperrt} />
        </span>
      ))}
    </ZahlBereich>
  );
}
