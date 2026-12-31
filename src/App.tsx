import { useEffect, useMemo, useRef, useState } from "react";
import { FREIGABEN, ORIGINALE } from "./daten";
import { waehleZusatz } from "./lernen/auswahl";
import { tagVon } from "./lernen/datum";
import { type Pruefstand, ladePruefstand, verbinde, wendeAn } from "./lernen/pruefstand";
import { berechneSerie } from "./lernen/serie";
import { ladeFortschritt, speichereFortschritt } from "./lernen/speicher";
import {
  abzeichenGezeigt,
  aktuelleUebung,
  beginneTag,
  merkeItem,
  schliesseUebung,
  zusatzHeute,
} from "./lernen/tag";
import { type Uebung, bildeUebungen } from "./lernen/uebungen";
import type { Aufgabe, Fortschritt } from "./modell/typen";
import { Abschluss } from "./ui/Abschluss";
import { Einblendung } from "./ui/Einblendung";
import { Einheit } from "./ui/Einheit";
import { Installationshinweis, istInstalliert } from "./ui/Installationshinweis";
import { Pruefmodus } from "./ui/Pruefmodus";
import { Sammlung } from "./ui/Sammlung";
import { Start } from "./ui/Start";
import { Uebungsansicht } from "./ui/Uebungsansicht";

type Ablage = Pick<Storage, "getItem" | "setItem">;
type Ansicht = "start" | "einheit" | "sammlung";

const SCHLUESSEL_HINWEIS = "zapp-hinweis-installation";

/** `localStorage`, oder ein Speicher nur für diese Sitzung, wenn der Browser ihn sperrt. */
function standardAblage(): Ablage {
  try {
    return window.localStorage;
  } catch {
    const daten = new Map<string, string>();
    return {
      getItem: (schluessel) => daten.get(schluessel) ?? null,
      setItem: (schluessel, wert) => void daten.set(schluessel, wert),
    };
  }
}

function lies(ablage: Ablage, schluessel: string): string | null {
  try {
    return ablage.getItem(schluessel);
  } catch {
    return null;
  }
}

function useHash(): string {
  const [hash, setHash] = useState(() => window.location.hash);
  useEffect(() => {
    const aktualisiere = () => setHash(window.location.hash);
    window.addEventListener("hashchange", aktualisiere);
    return () => window.removeEventListener("hashchange", aktualisiere);
  }, []);
  return hash;
}

/** Der heutige Tag. Wird neu bestimmt, sobald die App wieder sichtbar wird. */
function useHeute(jetzt: () => Date): string {
  const [heute, setHeute] = useState(() => tagVon(jetzt()));
  useEffect(() => {
    const aktualisiere = () => setHeute(tagVon(jetzt()));
    document.addEventListener("visibilitychange", aktualisiere);
    return () => document.removeEventListener("visibilitychange", aktualisiere);
  }, [jetzt]);
  return heute;
}

const UHR = () => new Date();

/** Der Prüfmodus für Eltern. In der installierten App führt nur die Wortmarke dorthin. */
const PRUEFMODUS = "#/pruefen";
const TIPPS_BIS_PRUEFMODUS = 5;
const TIPP_FRIST_MS = 3000;

type AppProps = {
  /** Der Aufgabenpool. Vorgabe: die Originalaufgaben. */
  aufgaben?: Aufgabe[];
  /** Freigaben und Sperren aus dem Repository. Vorgabe: `daten/freigaben.json`. */
  freigaben?: Pruefstand;
  ablage?: Ablage;
  jetzt?: () => Date;
  /** Läuft die App vom Home-Bildschirm aus? Vorgabe: wird erkannt. */
  installiert?: boolean;
};

export function App(props: AppProps) {
  const hash = useHash();
  const [ablage] = useState(() => props.ablage ?? standardAblage());
  const aufgaben = props.aufgaben ?? ORIGINALE;
  const freigaben = props.freigaben ?? FREIGABEN;
  if (hash === PRUEFMODUS) {
    return <Pruefmodus aufgaben={aufgaben} freigaben={freigaben} ablage={ablage} />;
  }
  return <Lernen {...props} aufgaben={aufgaben} freigaben={freigaben} ablage={ablage} />;
}

function Lernen(props: AppProps & { aufgaben: Aufgabe[]; freigaben: Pruefstand; ablage: Ablage }) {
  const { aufgaben, freigaben, ablage } = props;
  const jetzt = props.jetzt ?? UHR;
  // Geübt wird nur, was freigegeben ist. Der Stand auf dem Gerät geht dem Repository vor.
  const uebungen = useMemo(
    () => bildeUebungen(wendeAn(aufgaben, verbinde(freigaben, ladePruefstand(ablage)))),
    [aufgaben, freigaben, ablage],
  );
  const heute = useHeute(jetzt);
  const tipps = useRef<number[]>([]);

  /** Fünfmal kurz nacheinander auf die Wortmarke getippt: weiter zum Prüfmodus. */
  const zaehleTipp = () => {
    const nun = Date.now();
    tipps.current = [...tipps.current.filter((zeit) => nun - zeit < TIPP_FRIST_MS), nun];
    if (tipps.current.length < TIPPS_BIS_PRUEFMODUS) return;
    tipps.current = [];
    window.location.hash = PRUEFMODUS;
  };

  const [fortschritt, setFortschritt] = useState(() => ladeFortschritt(ablage));
  const aktuell = useRef(fortschritt);
  const [speicherFehler, setSpeicherFehler] = useState(false);
  const [ansicht, setAnsicht] = useState<Ansicht>("start");
  const [zusatz, setZusatz] = useState<Uebung | null>(null);
  // Neue Abzeichen gelten als gezeigt, sobald sie auf dem Bildschirm stehen.
  const [einblendung, setEinblendung] = useState(() => fortschritt.abzeichenNeu);
  const [hinweisGelesen, setHinweisGelesen] = useState(
    () => lies(ablage, SCHLUESSEL_HINWEIS) !== null,
  );
  const installiert = props.installiert ?? istInstalliert();

  /** Setzt den neuen Fortschritt und schreibt ihn sofort in den Speicher. */
  const aendere = (uebergang: (bisher: Fortschritt) => Fortschritt): Fortschritt => {
    const neu = uebergang(aktuell.current);
    if (neu === aktuell.current) return neu;
    aktuell.current = neu;
    setFortschritt(neu);
    setSpeicherFehler(!speichereFortschritt(ablage, neu));
    return neu;
  };

  useEffect(() => {
    aendere(abzeichenGezeigt);
    // Nur beim Start: Was oben in `einblendung` steht, ist damit gezeigt.
  }, []);

  const gehe = (ziel: Ansicht) => {
    setEinblendung([]);
    setZusatz(null);
    setAnsicht(ziel);
  };

  const naechsterZusatz = (stand: Fortschritt) =>
    waehleZusatz(uebungen, stand, heute, zusatzHeute(stand, heute));

  const uebeWeiter = () => {
    const naechste = naechsterZusatz(aktuell.current);
    gehe(naechste ? "einheit" : "start");
    setZusatz(naechste);
  };

  const tag = fortschritt.tage[heute];
  const laufende = aktuelleUebung(fortschritt, uebungen, heute);
  const serie = berechneSerie(fortschritt.tage, heute);
  const meldung = speicherFehler && (
    <p className="warnung" role="alert">
      Dein Fortschritt konnte nicht gespeichert werden. Schliesse die App nicht und sag es deinen
      Eltern.
    </p>
  );
  const abzeichen = (
    <Einblendung ids={einblendung} belohnungen={fortschritt.elternBelohnungen} />
  );

  if (ansicht === "sammlung") {
    return (
      <Sammlung
        abzeichen={fortschritt.abzeichen}
        belohnungen={fortschritt.elternBelohnungen}
        onZurueck={() => gehe("start")}
      />
    );
  }

  if (ansicht === "einheit" && zusatz) {
    return (
      <Einheit
        uebung={zusatz}
        zurueck="Fertig"
        onZurueck={() => gehe("start")}
        wiederholung={fortschritt.aufgaben[zusatz.id] !== undefined}
        meldung={meldung}
      >
        <Uebungsansicht
          key={zusatz.id}
          uebung={zusatz}
          weiter="Nächste Aufgabe"
          onFertig={(ergebnisse, weg) => {
            const neu = aendere((bisher) => schliesseUebung(bisher, heute, zusatz.id, ergebnisse, weg));
            const naechste = naechsterZusatz(neu);
            if (naechste) setZusatz(naechste);
            else gehe("start");
          }}
        />
      </Einheit>
    );
  }

  if (ansicht === "einheit" && tag && laufende) {
    const { uebung, stelle } = laufende;
    return (
      <Einheit
        uebung={uebung}
        zurueck="Pause"
        onZurueck={() => gehe("start")}
        fortschritt={{ stelle, anzahl: tag.plan.length }}
        wiederholung={tag.wiederholungen.includes(uebung.id)}
        meldung={meldung}
      >
        <Uebungsansicht
          key={uebung.id}
          uebung={uebung}
          start={tag.laufend}
          weiter={stelle + 1 === tag.plan.length ? "Zum Abschluss" : "Nächste Aufgabe"}
          onItem={(itemId, bewertung, antwort) =>
            aendere((bisher) => merkeItem(bisher, heute, uebung.id, itemId, bewertung, antwort))
          }
          onFertig={(ergebnisse, weg) => {
            const neu = aendere((bisher) => schliesseUebung(bisher, heute, uebung.id, ergebnisse, weg));
            if (neu.abzeichenNeu.length > 0) {
              setEinblendung(neu.abzeichenNeu);
              aendere(abzeichenGezeigt);
            }
          }}
        />
      </Einheit>
    );
  }

  if (ansicht === "einheit" && tag?.erledigt) {
    return (
      <>
        {meldung}
        <Abschluss
          tag={tag}
          sterne={fortschritt.sterne[heute] ?? 0}
          serie={serie.aktuell}
          uebungen={uebungen}
          einblendung={abzeichen}
          onFertig={() => gehe("start")}
          onWeiterUeben={naechsterZusatz(fortschritt) ? uebeWeiter : undefined}
        />
      </>
    );
  }

  return (
    <Start
      heute={heute}
      fortschritt={fortschritt}
      serie={serie}
      begonnenBei={tag && laufende ? { stelle: laufende.stelle, anzahl: tag.plan.length } : undefined}
      onUeben={() => {
        aendere((bisher) => beginneTag(bisher, uebungen, heute));
        gehe("einheit");
      }}
      onWeiterUeben={tag?.erledigt && naechsterZusatz(fortschritt) ? uebeWeiter : undefined}
      onSammlung={() => gehe("sammlung")}
      onWortmarke={zaehleTipp}
      meldungen={
        <>
          {meldung}
          {abzeichen}
          {!installiert && !hinweisGelesen && (
            <Installationshinweis
              onGelesen={() => {
                setHinweisGelesen(true);
                try {
                  ablage.setItem(SCHLUESSEL_HINWEIS, "gelesen");
                } catch {
                  // Dann erscheint der Hinweis beim nächsten Start nochmals.
                }
              }}
            />
          )}
        </>
      }
    />
  );
}
