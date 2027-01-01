import { type ReactNode, useState } from "react";
import { loesungstext } from "../formate";
import { ABZEICHEN } from "../lernen/abzeichen";
import {
  type Pruefstand,
  alsDatei,
  bereinige,
  istFrei,
  ladePruefstand,
  setzeNotiz,
  setzeStatus,
  speicherePruefstand,
  verbinde,
} from "../lernen/pruefstand";
import { ladeFortschritt, speichereFortschritt } from "../lernen/speicher";
import { FAECHER, themaName } from "../modell/themen";
import type { Aufgabe, Fach, FalscheAntwort, Format, Item } from "../modell/typen";
import { AufgabeAnsicht } from "./AufgabeAnsicht";
import { Aufgabentext } from "./Aufgabentext";
import { Text } from "./Text";

type Ablage = Pick<Storage, "getItem" | "setItem">;

const FORMAT_NAMEN: Record<Format, string> = {
  zahl: "Zahl",
  groesse: "Grösse",
  zwei_einheiten: "Zwei Einheiten",
  uhrzeit: "Uhrzeit",
  dauer: "Dauer",
  bruch: "Bruch",
  zahlenliste: "Zahlenliste",
  mehrere_zahlen: "Mehrere Zahlen",
  auswahl: "Auswahl",
  zuordnung: "Zuordnung",
  text_liste: "Textliste",
  markieren: "Markieren",
  selbstkontrolle: "Selbstkontrolle",
};

const STATUS_FILTER = ["Alle", "Freigegeben", "Gesperrt", "Mit Notiz"] as const;
type StatusFilter = (typeof STATUS_FILTER)[number];
const QUELLEN: [Aufgabe["quelle"]["art"], string][] = [
  ["original", "Prüfungen"],
  ["variante", "Varianten"],
  ["generiert", "Zusatzpool"],
];

function quelle(aufgabe: Aufgabe): string {
  const { art, jahr, nummer } = aufgabe.quelle;
  if (art === "generiert") return "Generiert";
  const herkunft = jahr === undefined ? "" : ` ${jahr}${nummer === undefined ? "" : `, Aufgabe ${nummer}`}`;
  return art === "original" ? `Prüfung${herkunft}` : `Variante${herkunft === "" ? "" : ` zu${herkunft}`}`;
}

/** Speichert die Datei im Browser. Auf dem iPad öffnet Safari dafür das Teilen-Menü. */
function ladeHerunter(inhalt: string) {
  const adresse = URL.createObjectURL(new Blob([inhalt], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = adresse;
  link.download = "freigaben.json";
  link.click();
  URL.revokeObjectURL(adresse);
}

function Angabe({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Antworten({ name, antworten }: { name: string; antworten: string[] | undefined }) {
  if (!antworten || antworten.length === 0) return null;
  return (
    <Angabe name={name}>
      <ul className="pruef-antworten">
        {antworten.map((antwort, i) => (
          <li key={i}>{antwort}</li>
        ))}
      </ul>
    </Angabe>
  );
}

const mitHinweis = (liste: FalscheAntwort[] | undefined) =>
  liste?.map(({ antwort, hinweis }) => `${antwort}: ${hinweis}`);

/** Was nur ein Format hat: Listen aus dem Korrekturschema, Optionen, Nachrechnung. */
function Formatangaben({ item }: { item: Item }) {
  const rechnung = "rechnung" in item ? item.rechnung : undefined;
  return (
    <>
      {item.format === "text_liste" && (
        <>
          <Antworten name="Akzeptiert" antworten={item.akzeptiert} />
          <Antworten name="Toleriert" antworten={item.toleriert} />
          <Antworten name="Teilweise" antworten={mitHinweis(item.teilweise)} />
          <Antworten name="Falsch" antworten={mitHinweis(item.falsch)} />
          {item.grossKlein === "ignorieren" && <Angabe name="Schreibung">gross oder klein ist egal</Angabe>}
          {item.gruppe !== undefined && <Angabe name="Gruppe">{item.gruppe}</Angabe>}
        </>
      )}
      {item.format === "auswahl" && <Antworten name="Optionen" antworten={item.optionen} />}
      {item.format === "zuordnung" && <Antworten name="Kategorien" antworten={item.kategorien} />}
      {item.format === "markieren" && (
        <>
          <Antworten name="Zur Wahl" antworten={item.korrekturen} />
          <Antworten
            name="Auch richtig"
            antworten={item.loesung.flatMap((m) =>
              (m.akzeptiert ?? []).map((antwort) => `${item.stellen[m.stelle] ?? ""} → ${antwort}`),
            )}
          />
        </>
      )}
      {item.format === "zwei_einheiten" && item.auchEinzeln && (
        <Angabe name="Auch richtig">in einer einzigen Einheit</Angabe>
      )}
      {rechnung !== undefined && (
        <Angabe name="Rechnung">
          <code>{typeof rechnung === "string" ? rechnung : rechnung.join(" ; ")}</code>
        </Angabe>
      )}
    </>
  );
}

function ItemAngaben({ item, marke }: { item: Item; marke: string | undefined }) {
  return (
    <section className="pruef-item">
      <h3>
        {marke && <span className="pruef-marke">{marke}</span>}
        {item.frage ? <Text text={item.frage} einzeilig /> : "Antwort"}
      </h3>
      <dl className="pruef-angaben">
        <Angabe name="Format">{FORMAT_NAMEN[item.format]}</Angabe>
        <Angabe name="Lösung">
          <Text text={item.format === "text_liste" ? item.loesung : loesungstext(item)} einzeilig />
        </Angabe>
        <Formatangaben item={item} />
      </dl>
    </section>
  );
}

/** Alles zu einer Aufgabe: Text, Lösungen, Lösungsweg, Freigabe und Notiz. */
function Einzelheiten(props: {
  aufgabe: Aufgabe;
  frei: boolean;
  notiz: string;
  onStatus: (status: "frei" | "gesperrt") => void;
  onNotiz: (notiz: string) => void;
}) {
  const { aufgabe, frei } = props;
  const [probe, setProbe] = useState(0);
  const notizId = `notiz-${aufgabe.id}`;

  return (
    <div className="pruef-einzelheiten">
      <div className="pruef-inhalt">
        <section className="aufgabe-text">
          <Aufgabentext aufgabe={aufgabe} />
        </section>

        {aufgabe.items.map((item) => (
          <ItemAngaben key={item.id} item={item} marke={aufgabe.items.length > 1 ? `${item.id})` : undefined} />
        ))}

        {aufgabe.loesungsweg.length > 0 && (
          <section className="pruef-item">
            <h3>Lösungsweg</h3>
            <ol className="pruef-weg">
              {aufgabe.loesungsweg.map((schritt, i) => (
                <li key={i}>
                  <Text text={schritt} einzeilig />
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <div className="pruef-entscheid">
        <div className="wahlreihe" role="group" aria-label="Freigabe">
          <button type="button" className="wahl" aria-pressed={frei} onClick={() => props.onStatus("frei")}>
            Freigeben
          </button>
          <button type="button" className="wahl" aria-pressed={!frei} onClick={() => props.onStatus("gesperrt")}>
            Sperren
          </button>
        </div>
        <label htmlFor={notizId}>Notiz</label>
        <textarea
          id={notizId}
          className="textfeld pruef-notiz"
          rows={3}
          value={props.notiz}
          onChange={(ereignis) => props.onNotiz(ereignis.target.value)}
        />
        <button type="button" className="knopf klein" onClick={() => setProbe(probe + 1)}>
          {probe === 0 ? "Ausprobieren" : "Nochmals"}
        </button>
      </div>

      {probe > 0 && (
        <div className="pruef-probe">
          <AufgabeAnsicht key={probe} aufgabe={aufgabe} />
        </div>
      )}
    </div>
  );
}

/**
 * Prüfmodus für Eltern unter #/pruefen: alle Aufgaben mit Lösung, akzeptierten Antworten und
 * Quelle. Pro Aufgabe freigeben, sperren, Notiz. Der Stand lässt sich als Datei exportieren
 * und ersetzt dann `src/daten/freigaben.json` im Repository.
 */
export function Pruefmodus(props: {
  /** Der Pool, wie er in den Daten steht. */
  aufgaben: Aufgabe[];
  /** Der Prüfstand aus dem Repository. */
  freigaben: Pruefstand;
  ablage: Ablage;
  /** Vorgabe: Die Datei wird heruntergeladen. */
  onExport?: (inhalt: string) => void;
}) {
  const { aufgaben, freigaben, ablage } = props;
  const [lokal, setLokal] = useState(() => ladePruefstand(ablage));
  const [belohnungen, setBelohnungen] = useState(() => ladeFortschritt(ablage).elternBelohnungen);
  const [speicherFehler, setSpeicherFehler] = useState(false);
  const [fach, setFach] = useState<Fach | null>(null);
  const [status, setStatus] = useState<StatusFilter>("Alle");
  const [art, setArt] = useState<Aufgabe["quelle"]["art"] | null>(null);
  const [offen, setOffen] = useState<string | null>(null);

  const stand = verbinde(freigaben, lokal);
  const frei = (aufgabe: Aufgabe) => istFrei(aufgabe, stand);
  const notiz = (aufgabe: Aufgabe) => stand.aufgaben[aufgabe.id]?.notiz ?? "";
  const freigegeben = aufgaben.filter(frei).length;

  const aendere = (neu: Pruefstand) => {
    setLokal(neu);
    setSpeicherFehler(!speicherePruefstand(ablage, neu));
  };

  const belohne = (id: string, text: string) => {
    // Der Fortschritt wird frisch gelesen, damit hier nichts Älteres zurückgeschrieben wird.
    const fortschritt = ladeFortschritt(ablage);
    const { [id]: _bisher, ...uebrige } = fortschritt.elternBelohnungen;
    const neu = text.trim() === "" ? uebrige : { ...uebrige, [id]: text };
    setBelohnungen(neu);
    setSpeicherFehler(!speichereFortschritt(ablage, { ...fortschritt, elternBelohnungen: neu }));
  };

  const sichtbar = aufgaben.filter((aufgabe) => {
    if (fach !== null && aufgabe.fach !== fach) return false;
    if (art !== null && aufgabe.quelle.art !== art) return false;
    if (status === "Freigegeben") return frei(aufgabe);
    if (status === "Gesperrt") return !frei(aufgabe);
    if (status === "Mit Notiz") return notiz(aufgabe) !== "";
    return true;
  });

  return (
    <div className="seite pruefmodus">
      <header className="seitenkopf">
        <h1>Prüfmodus</h1>
        <a className="knopf klein" href="#/">
          Zur App
        </a>
      </header>

      {speicherFehler && (
        <p className="warnung" role="alert">
          Die Änderung konnte auf diesem Gerät nicht gespeichert werden.
        </p>
      )}

      <section className="pruef-leiste" aria-label="Übersicht">
        <p className="pruef-zahlen">
          {aufgaben.length} Aufgaben · {freigegeben} freigegeben · {aufgaben.length - freigegeben} gesperrt
        </p>
        <div className="wahlreihe" role="group" aria-label="Fach">
          <button type="button" className="wahl" aria-pressed={fach === null} onClick={() => setFach(null)}>
            Alle
          </button>
          {(Object.keys(FAECHER) as Fach[]).map((eintrag) => (
            <button
              key={eintrag}
              type="button"
              className="wahl"
              aria-pressed={fach === eintrag}
              onClick={() => setFach(eintrag)}
            >
              {FAECHER[eintrag]}
            </button>
          ))}
        </div>
        <div className="wahlreihe" role="group" aria-label="Quelle">
          <button type="button" className="wahl" aria-pressed={art === null} onClick={() => setArt(null)}>
            Alle
          </button>
          {QUELLEN.map(([eintrag, name]) => (
            <button
              key={eintrag}
              type="button"
              className="wahl"
              aria-pressed={art === eintrag}
              onClick={() => setArt(eintrag)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="wahlreihe" role="group" aria-label="Status">
          {STATUS_FILTER.map((eintrag) => (
            <button
              key={eintrag}
              type="button"
              className="wahl"
              aria-pressed={status === eintrag}
              onClick={() => setStatus(eintrag)}
            >
              {eintrag}
            </button>
          ))}
        </div>
      </section>

      <main>
        {sichtbar.length === 0 && <p className="pruef-leer">Keine Aufgabe passt zu dieser Auswahl.</p>}
        <ul className="pruef-liste" aria-label="Aufgaben">
          {sichtbar.map((aufgabe) => {
            const istOffen = offen === aufgabe.id;
            return (
              <li key={aufgabe.id} className={frei(aufgabe) ? "" : "gesperrt"}>
                <button
                  type="button"
                  className="pruef-kopf"
                  aria-expanded={istOffen}
                  onClick={() => setOffen(istOffen ? null : aufgabe.id)}
                >
                  {/* Die Leerzeichen trennen die Teile im Namen des Knopfs für Screenreader. */}
                  <span className="pruef-id">{aufgabe.id}</span>{" "}
                  <span className="pruef-thema">
                    {aufgabe.thema} {themaName(aufgabe.thema)}
                  </span>{" "}
                  <span className="pruef-quelle">{quelle(aufgabe)}</span>{" "}
                  <span className="pruef-marken">
                    {notiz(aufgabe) !== "" && <span className="pruef-status">Notiz</span>}{" "}
                    <span className={frei(aufgabe) ? "pruef-status frei" : "pruef-status gesperrt"}>
                      {frei(aufgabe) ? "Freigegeben" : "Gesperrt"}
                    </span>
                  </span>
                </button>
                {istOffen && (
                  <Einzelheiten
                    aufgabe={aufgabe}
                    frei={frei(aufgabe)}
                    notiz={notiz(aufgabe)}
                    onStatus={(neu) => aendere(setzeStatus(lokal, freigaben, aufgabe.id, neu))}
                    onNotiz={(neu) => aendere(setzeNotiz(lokal, freigaben, aufgabe.id, neu))}
                  />
                )}
              </li>
            );
          })}
        </ul>
      </main>

      <section className="pruef-kasten" aria-labelledby="pruef-export">
        <h2 id="pruef-export">Freigaben ins Repository übernehmen</h2>
        <p>
          Freigaben, Sperren und Notizen gelten zuerst nur auf diesem Gerät. Die exportierte Datei
          ersetzt <code>src/daten/freigaben.json</code> im Repository, danach gelten sie überall.
        </p>
        <button
          type="button"
          className="knopf klein"
          onClick={() => (props.onExport ?? ladeHerunter)(alsDatei(bereinige(stand, aufgaben)))}
        >
          Freigaben exportieren
        </button>
      </section>

      <section className="pruef-kasten" aria-labelledby="pruef-belohnungen">
        <h2 id="pruef-belohnungen">Belohnungen</h2>
        <p>
          Der Text erscheint beim Abzeichen in der Sammlung und beim Erreichen, zum Beispiel «Glace
          nach Wahl». Er gilt nur auf diesem Gerät.
        </p>
        <ul className="pruef-belohnungen">
          {ABZEICHEN.map((abzeichen) => (
            <li key={abzeichen.id}>
              <label htmlFor={`belohnung-${abzeichen.id}`}>{abzeichen.name}</label>
              <input
                id={`belohnung-${abzeichen.id}`}
                className="textfeld"
                type="text"
                autoComplete="off"
                value={belohnungen[abzeichen.id] ?? ""}
                onChange={(ereignis) => belohne(abzeichen.id, ereignis.target.value)}
              />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
