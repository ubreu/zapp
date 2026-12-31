// Eigene Symbole als SVG, alle im selben Raster von 24 Einheiten.

const STERN = "M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9z";

function Stern({ voll, index }: { voll: boolean; index: number }) {
  return (
    <svg
      className={`stern ${voll ? "voll" : "leer"}`}
      style={{ "--i": index } as React.CSSProperties}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d={STERN} />
    </svg>
  );
}

/** Die Sterne eines Tages. `stumm`: Die Beschriftung steht schon am umgebenden Element. */
export function Sterne(props: { anzahl: number; gross?: boolean; stumm?: boolean }) {
  const name = props.stumm ? undefined : `${props.anzahl} von 3 Sternen`;
  return (
    <span
      className={`sterne ${props.gross ? "gross" : ""}`}
      role={props.stumm ? undefined : "img"}
      aria-label={name}
      aria-hidden={props.stumm}
    >
      {[0, 1, 2].map((i) => (
        <Stern key={i} voll={i < props.anzahl} index={i} />
      ))}
    </span>
  );
}

export function Haken({ gesetzt }: { gesetzt: boolean }) {
  return (
    <svg className={`haken ${gesetzt ? "gesetzt" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      {gesetzt && <path d="M7 12.5l3.4 3.4L17 9" />}
    </svg>
  );
}

export function Fahne() {
  return (
    <svg className="fahne" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 21V3.5" />
      <path d="M6 4.5h11l-2.6 3.8L17 12H6z" />
    </svg>
  );
}

/** Abzeichen der Serie mit der Zahl der Tage. */
export function Medaille({ zahl, erreicht }: { zahl: number; erreicht: boolean }) {
  return (
    <svg className={`medaille ${erreicht ? "erreicht" : ""}`} viewBox="0 0 64 72" aria-hidden="true">
      <path className="band" d="M20 2h24l-5 22H25z" />
      <circle className="scheibe" cx="32" cy="44" r="25" />
      <circle className="ring" cx="32" cy="44" r="19.5" />
      <text className="zahl" x="32" y="45" textAnchor="middle" dominantBaseline="central">
        {zahl}
      </text>
    </svg>
  );
}
