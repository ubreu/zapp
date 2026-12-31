/** Erklärt die Installation auf dem Home-Bildschirm (Spezifikation, Abschnitt 10). */
export function Installationshinweis({ onGelesen }: { onGelesen: () => void }) {
  return (
    <aside className="hinweis">
      <div>
        <p>
          <strong>Lege Zapp auf den Home-Bildschirm.</strong> Tippe in Safari auf das Teilen-Symbol
          und dann auf «Zum Home-Bildschirm».
        </p>
        <p>Öffne Zapp danach immer von dort. Sonst kann Safari deinen Fortschritt löschen.</p>
      </div>
      <button type="button" className="knopf klein" onClick={onGelesen}>
        Verstanden
      </button>
    </aside>
  );
}

/** Läuft die App vom Home-Bildschirm aus? */
export function istInstalliert(): boolean {
  const navigator = window.navigator as Navigator & { standalone?: boolean };
  if (navigator.standalone === true) return true;
  return typeof window.matchMedia === "function" && window.matchMedia("(display-mode: standalone)").matches;
}
