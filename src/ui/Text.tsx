import { Fragment, type ReactNode } from "react";
import { type Segment, zerlegeText } from "../text/zerlegen";

function zeigeSegment(segment: Segment, schluessel: number): ReactNode {
  switch (segment.art) {
    case "text":
      return <Fragment key={schluessel}>{segment.text}</Fragment>;
    case "fett":
      return <strong key={schluessel}>{segment.text}</strong>;
    case "umbruch":
      return <br key={schluessel} />;
    case "bruch": {
      const bruch = `${segment.zaehler}/${segment.nenner}`;
      const name = segment.ganze === undefined ? bruch : `${segment.ganze} ${bruch}`;
      return (
        <span key={schluessel} className="bruch" role="img" aria-label={name}>
          {segment.ganze !== undefined && <span className="bruch-ganze">{segment.ganze}</span>}
          <span className="bruch-teile">
            <span className="bruch-zaehler">{segment.zaehler}</span>
            <span className="bruch-nenner">{segment.nenner}</span>
          </span>
        </span>
      );
    }
  }
}

/**
 * Zeigt einen Aufgabentext mit Absätzen, fetter Schrift und Brüchen.
 * `einzeilig` setzt alles in eine Zeile, z.B. für eine Lösung oder einen Schritt im Lösungsweg.
 */
export function Text({ text, einzeilig = false }: { text: string; einzeilig?: boolean }) {
  const absaetze = zerlegeText(text);
  if (einzeilig) {
    return (
      <span className="text-einzeilig">
        {absaetze.map((absatz, i) => (
          <Fragment key={i}>
            {i > 0 && " "}
            {absatz.map(zeigeSegment)}
          </Fragment>
        ))}
      </span>
    );
  }
  return (
    <>
      {absaetze.map((absatz, i) => (
        <p key={i}>{absatz.map(zeigeSegment)}</p>
      ))}
    </>
  );
}
