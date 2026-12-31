import { ABZEICHEN } from "../lernen/abzeichen";
import { Medaille } from "./Symbole";

/** Zeigt neu erhaltene Abzeichen, mit der Belohnung der Eltern, falls eine hinterlegt ist. */
export function Einblendung(props: { ids: string[]; belohnungen: Record<string, string> }) {
  const neue = ABZEICHEN.filter((abzeichen) => props.ids.includes(abzeichen.id));
  if (neue.length === 0) return null;
  return (
    <section className="einblendung" aria-label="Neues Abzeichen">
      <h2>Neues Abzeichen</h2>
      <ul>
        {neue.map((abzeichen) => (
          <li key={abzeichen.id}>
            <Medaille zahl={abzeichen.schwelle} erreicht />
            <div>
              <p className="einblendung-name">{abzeichen.name}</p>
              {props.belohnungen[abzeichen.id] && (
                <p>Belohnung: {props.belohnungen[abzeichen.id]}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
