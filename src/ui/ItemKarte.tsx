import { type FormEvent, useState } from "react";
import { type Antwort, istVollstaendig, leereAntwort, loesungstext, pruefe } from "../formate";
import type { Bewertung, Item, Pruefergebnis } from "../modell/typen";
import { Text } from "./Text";
import { Eingabe } from "./eingaben";

const TITEL: Record<Bewertung, string> = {
  richtig: "Richtig",
  teilweise: "Teilweise richtig",
  falsch: "Noch nicht richtig",
};

const SELBST: [Bewertung, string][] = [
  ["richtig", "Richtig"],
  ["teilweise", "Teilweise"],
  ["falsch", "Falsch"],
];

/**
 * Ein Item mit Eingabe, Prüfen und Rückmeldung. Kann die App nicht entscheiden,
 * zeigt sie die Musterlösung und das Kind bewertet selbst.
 */
export function ItemKarte(props: {
  item: Item;
  /** Bezeichnung der Teilaufgabe, z.B. "a)". */
  marke?: string;
  /** Nur das aktive Item nimmt Eingaben an. Spätere Teilaufgaben zeigen erst ihre Frage. */
  aktiv: boolean;
  onErgebnis: (bewertung: Bewertung) => void;
}) {
  const { item, marke, aktiv, onErgebnis } = props;
  const [antwort, setAntwort] = useState<Antwort>(() => leereAntwort(item));
  const [ergebnis, setErgebnis] = useState<Pruefergebnis | null>(null);
  const [bewertung, setBewertung] = useState<Bewertung | null>(null);

  const schliesseAb = (neu: Bewertung) => {
    setBewertung(neu);
    onErgebnis(neu);
  };

  const absenden = (ereignis: FormEvent) => {
    ereignis.preventDefault();
    if (ergebnis !== null || !istVollstaendig(item, antwort)) return;
    const neu = pruefe(item, antwort);
    setErgebnis(neu);
    if (neu.bewertung !== "offen") schliesseAb(neu.bewertung);
  };

  const kopf = (item.frage || marke) && (
    <p className="frage">
      {marke && <span className="marke">{marke}</span>}
      {item.frage && <Text text={item.frage} einzeilig />}
    </p>
  );

  if (!aktiv && ergebnis === null) return <div className="item wartet">{kopf}</div>;

  const loesung = (
    <p className="loesung">
      <span className="leise">Lösung: </span>
      <Text text={loesungstext(item)} einzeilig />
    </p>
  );

  return (
    <form className="item" onSubmit={absenden}>
      {kopf}
      <Eingabe item={item} antwort={antwort} onChange={setAntwort} gesperrt={ergebnis !== null} />

      {ergebnis === null && (
        <button type="submit" className="knopf" disabled={!istVollstaendig(item, antwort)}>
          {item.format === "selbstkontrolle" ? "Lösung zeigen" : "Prüfen"}
        </button>
      )}

      {ergebnis !== null && bewertung === null && (
        <div className="rueckmeldung offen" role="status">
          <p className="titel">Vergleiche mit der Musterlösung</p>
          {loesung}
          <p className="leise">Wie war deine Antwort?</p>
          <div className="wahlreihe">
            {SELBST.map(([wert, name]) => (
              <button key={wert} type="button" className="wahl" onClick={() => schliesseAb(wert)}>
                {name}
              </button>
            ))}
          </div>
        </div>
      )}

      {ergebnis !== null && bewertung !== null && (
        <div className={`rueckmeldung ${bewertung}`} role="status">
          <p className="titel">{TITEL[bewertung]}</p>
          {ergebnis.hinweis && <p>{ergebnis.hinweis}</p>}
          {(bewertung !== "richtig" || ergebnis.bewertung === "offen") && loesung}
        </div>
      )}
    </form>
  );
}
