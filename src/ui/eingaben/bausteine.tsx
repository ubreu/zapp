import { type KeyboardEvent, type ReactNode, useState } from "react";
import { type Taste, tippe } from "../../formate/zahlen";
import type { AntwortTypen, Format, ItemVon } from "../../modell/typen";

export type EingabeProps<F extends Format> = {
  item: ItemVon<F>;
  antwort: AntwortTypen[F];
  onChange: (antwort: AntwortTypen[F]) => void;
  /** Nach dem Prüfen: Die Antwort wird nur noch angezeigt. */
  gesperrt: boolean;
};

/**
 * Antippbare Auswahl. Gesperrt wird sie zu reinem Text, damit erledigte Teilaufgaben
 * keine Knöpfe mehr anbieten.
 */
export function Wahl(props: {
  gewaehlt: boolean;
  gesperrt: boolean;
  onClick: () => void;
  name?: string;
  className?: string;
  children: ReactNode;
}) {
  const klasse = `wahl ${props.className ?? ""} ${props.gewaehlt ? "gewaehlt" : ""}`;
  if (props.gesperrt) return <span className={klasse}>{props.children}</span>;
  return (
    <button
      type="button"
      className={klasse}
      aria-pressed={props.gewaehlt}
      aria-label={props.name}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  );
}

const ZIFFERN: Taste[] = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/** Das eigene Zahlenfeld. Es ersetzt die iOS-Tastatur für alle Zahlen. */
export function Zahlenblock(props: { onTaste: (taste: Taste) => void; ganzzahl: boolean }) {
  const taste = (t: Taste, name?: string) => (
    <button
      key={t}
      type="button"
      className="taste"
      aria-label={name}
      onClick={() => props.onTaste(t)}
    >
      {t === "loeschen" ? "⌫" : t}
    </button>
  );
  return (
    <div className="zahlenblock">
      {ZIFFERN.map((ziffer) => taste(ziffer))}
      {props.ganzzahl ? <span /> : taste(".", "Dezimalpunkt")}
      {taste("0")}
      {taste("loeschen", "Löschen")}
    </div>
  );
}

function tasteVon(key: string): Taste | null {
  if (/^[0-9]$/.test(key)) return key as Taste;
  if (key === "." || key === ",") return ".";
  if (key === "Backspace") return "loeschen";
  return null;
}

/**
 * Verwaltet mehrere Zahlfelder, die sich ein Zahlenfeld teilen: Welches Feld ist aktiv,
 * und was bewirkt eine Taste?
 */
export function useZahlfelder(
  werte: string[],
  onChange: (werte: string[]) => void,
  optionen: { ganzzahl?: boolean } = {},
) {
  const ganzzahl = optionen.ganzzahl ?? false;
  const [gewaehlt, setGewaehlt] = useState(0);
  const aktiv = Math.min(gewaehlt, werte.length - 1);
  const onTaste = (taste: Taste) =>
    onChange(werte.map((wert, i) => (i === aktiv ? tippe(wert, taste, { ganzzahl }) : wert)));

  return {
    ganzzahl,
    onTaste,
    feld: (index: number) => ({
      wert: werte[index] ?? "",
      aktiv: index === aktiv,
      onAktivieren: () => setGewaehlt(index),
    }),
  };
}

type Zahlfelder = ReturnType<typeof useZahlfelder>;

/** Ein Feld, das seine Zahl vom Zahlenblock erhält. Ein Knopf, damit iOS keine Tastatur zeigt. */
export function Zahlfeld(props: {
  wert: string;
  aktiv: boolean;
  onAktivieren: () => void;
  name: string;
  gesperrt: boolean;
}) {
  if (props.gesperrt) return <span className="zahlfeld gesperrt">{props.wert || "–"}</span>;
  return (
    <button
      type="button"
      className={`zahlfeld ${props.aktiv ? "aktiv" : ""}`}
      aria-label={props.name}
      aria-current={props.aktiv}
      onClick={props.onAktivieren}
      onFocus={props.onAktivieren}
    >
      {props.wert}
    </button>
  );
}

/** Rahmen für Zahlfelder mit ihrem Zahlenblock. Nimmt auch Ziffern einer Tastatur entgegen. */
export function ZahlBereich(props: { felder: Zahlfelder; gesperrt: boolean; children: ReactNode }) {
  const onKeyDown = (ereignis: KeyboardEvent) => {
    const taste = tasteVon(ereignis.key);
    if (taste === null || props.gesperrt) return;
    ereignis.preventDefault();
    props.felder.onTaste(taste);
  };
  return (
    <div className="zahl-bereich" onKeyDown={onKeyDown}>
      <div className="zahl-felder">{props.children}</div>
      {!props.gesperrt && (
        <Zahlenblock onTaste={props.felder.onTaste} ganzzahl={props.felder.ganzzahl} />
      )}
    </div>
  );
}
